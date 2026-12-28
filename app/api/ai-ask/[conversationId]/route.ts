import { getTenantContext } from "@/lib/get-tenant-context";
import { resolvePointers, type PointerLookups } from "@/lib/answer-pointers";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ conversationId: string }> }
) {
  const { conversationId } = await params;

  const context = await getTenantContext();
  if (!context) {
    return Response.json(
      { error: "Tenant not found" },
      { status: 404 }
    );
  }

  try {
    const conversation = await context.client.ai.getConversation(conversationId);
    // Stored assistant messages keep Bold's pointers; give them stills and
    // slugs like a live answer, looking each video up once.
    const lookups: PointerLookups = new Map();
    const messages = await Promise.all(
      (conversation.messages ?? []).map(async (message) => {
        const raw = (message as { pointers?: unknown }).pointers;
        return raw ? { ...message, pointers: await resolvePointers(context.client, raw, lookups) } : message;
      })
    );
    return Response.json({ ...conversation, messages });
  } catch (error) {
    console.error("[AI Ask] Failed to fetch conversation:", error);
    
    // SDK throws "AI request failed: {status} {statusText}" for HTTP errors
    if (error instanceof Error) {
      const statusMatch = error.message.match(/AI request failed: (\d+)/);
      if (statusMatch) {
        const status = parseInt(statusMatch[1], 10);
        if (status === 404) {
          return Response.json(
            { error: "Conversation not found" },
            { status: 404 }
          );
        }
      }
    }
    
    return Response.json(
      { error: "Failed to fetch conversation" },
      { status: 500 }
    );
  }
}
