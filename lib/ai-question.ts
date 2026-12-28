import "server-only";

import { getTenantContext, type TenantContext } from "@/lib/get-tenant-context";
import { portalClient } from "@/lib/portal-client";
import { resolvePointers, type AnswerPointer, type PointerLookups } from "@/lib/answer-pointers";
import type { AIEvent, Segment } from "@boldvideo/bold-js";

export type Message = {
  role: "user" | "assistant";
  content: string;
};

export type ActionData = {
  type: string;
  label: string;
};

interface StreamState {
  accumulatedAnswer: string;
  sources: Segment[];
  conversationId?: string;
  pointers?: AnswerPointer[];
}

/** A failed chat request, with Bold's `code` and `message` from the body. */
export class BoldChatError extends Error {
  constructor(readonly status: number, readonly code?: string, message?: string) {
    super(message || `Bold chat request failed (${status})`);
  }
}

function toCitations(sources: Segment[]) {
  return sources.map((s) => ({
    video_id: s.videoId,
    title: s.title,
    timestamp: s.timestamp,
    text: s.text,
  }));
}

function formatSSE(event: AIEvent, state: StreamState): string | null {
  switch (event.type) {
    case "message_start":
      // The backend assigns the conversation id up front. Remember it so the
      // terminal event can hand it back to the client for the next turn.
      if (event.conversationId) state.conversationId = event.conversationId;
      return null;

    case "progress":
      // The client renders these as the "working on it" affordance.
      return JSON.stringify({ type: "tool_call", name: event.stage, message: event.message });

    case "text_delta":
      state.accumulatedAnswer += event.delta;
      return JSON.stringify({ type: "chunk", content: event.delta });

    case "sources":
      state.sources = event.sources;
      return null;

    case "message_complete": {
      if (event.conversationId) state.conversationId = event.conversationId;
      const { messageId } = event as typeof event & { messageId?: string };
      return JSON.stringify({
        type: "complete",
        messageId: typeof messageId === "string" && messageId.trim() ? messageId : undefined,
        interactionId: event.interactionId,
        success: true,
        answer: {
          text: event.content || state.accumulatedAnswer,
          citations: toCitations(event.citations || state.sources),
        },
        pointers: state.pointers,
      });
    }

    case "error":
      return JSON.stringify({
        type: "error",
        content: event.message || "Stream error",
        code: event.code,
        retryable: event.retryable,
      });

    default:
      return null;
  }
}

/**
 * Terminal event. The client keys off `done` to persist the conversation id,
 * which is what makes the *next* message a follow-up rather than a new chat.
 */
function formatDone(state: StreamState): string {
  return JSON.stringify({
    type: "done",
    conversation_id: state.conversationId ?? null,
    citations: toCitations(state.sources),
  });
}

function asyncIterableToStream(
  iterable: AsyncIterable<AIEvent>,
  client: TenantContext["client"]
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const state: StreamState = {
    accumulatedAnswer: "",
    sources: [],
  };
  let pointers: Promise<AnswerPointer[]> | undefined;
  const lookups: PointerLookups = new Map();

  const iterator = iterable[Symbol.asyncIterator]();

  return new ReadableStream({
    async pull(controller) {
      try {
        // Read until there is something to send: a pull that enqueues nothing
        // is not called again, which would stall the stream on events that
        // produce no output (message_start, sources, pointers).
        while (true) {
          const { done, value } = await iterator.next();

          if (done) {
            controller.enqueue(encoder.encode(`data: ${formatDone(state)}\n\n`));
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
            controller.close();
            return;
          }

          // Pointers arrive as their own event before message_complete (and may
          // repeat on it). Look the videos up early; send them on `complete`.
          const rawPointers = (value as { pointers?: unknown }).pointers;
          if (rawPointers) pointers = resolvePointers(client, rawPointers, lookups);
          if (value.type === "message_complete") state.pointers = await pointers;
          const sseData = formatSSE(value, state);
          if (sseData) {
            controller.enqueue(encoder.encode(`data: ${sseData}\n\n`));
            return;
          }
        }
      } catch (error) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: "error",
              content: error instanceof Error ? error.message : "Stream error",
            })}\n\n`
          )
        );
        controller.close();
      }
    },
  });
}

const camelize = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(camelize)
    : value !== null && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value).map(([key, v]) => [
            key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase()),
            camelize(v),
          ])
        )
      : value;

/**
 * Bold's chat events, read like bold-js's `ai.chat` (same URL, headers and
 * body; camelized events; stops at message_complete or error).
 *
 * The SDK isn't used here because bold-js 2.5 drops the body of a failed
 * request, and with it Bold's reason for refusing to chat about a video
 * (403 `video_not_answerable`). This reads that reason from the raw response.
 */
async function openChat(
  context: TenantContext,
  path: string,
  body: Record<string, unknown>
): Promise<AsyncIterable<AIEvent>> {
  const base = context.baseURL.endsWith("/") ? context.baseURL : `${context.baseURL}/`;
  const response = await fetch(new URL(path, base), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      Authorization: context.tenantToken,
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new BoldChatError(response.status, error?.code, error?.message);
  }
  if (!response.body) throw new Error("Bold chat response has no body");
  const reader = response.body.getReader();

  return (async function* () {
    const decoder = new TextDecoder();
    let buffer = "";
    try {
      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = done ? "" : blocks.pop() || "";
        for (const block of blocks) {
          const data = block.split(/\r?\n/).find((line) => line.trim().startsWith("data:"));
          let event: AIEvent;
          try {
            event = camelize(JSON.parse(data?.trim().slice(5) ?? "")) as AIEvent;
          } catch {
            continue; // blank, [DONE] or malformed
          }
          yield event;
          if (event.type === "message_complete" || event.type === "error") return;
        }
        if (done) return;
      }
    } finally {
      await reader.cancel().catch(() => {});
    }
  })();
}

/**
 * Streams AI responses from Bold's chat API
 * Uses pull-based streaming for immediate event forwarding
 *
 * NOTE: this module is deliberately NOT a "use server" module. Errors thrown
 * from a Server Action bypass the caller's try/catch and surface as a bodyless
 * 500, which the chat UI can only report as a generic failure.
 */
export async function streamAIQuestion(
  videoId: string,
  _tenant: string,
  question: string,
  conversationId?: string,
  actionData?: ActionData
) {
  const context = await getTenantContext();
  if (!context) {
    throw new Error("Tenant not found");
  }

  // Suggested-action chips carry their own prompt text in `value`; the label is
  // what the user saw, so send it along for context.
  const prompt = actionData?.label
    ? `${question}\n\n(user picked: ${actionData.label})`
    : question;

  const basePath = videoId ? `ai/videos/${videoId}/chat` : "ai/chat";
  const stream = await openChat(
    context,
    conversationId ? `${basePath}/${conversationId}` : basePath,
    { prompt, channel: portalClient.channel, client_name: portalClient.clientName }
  );

  const responseStream = asyncIterableToStream(stream, context.client);

  return new Response(responseStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
