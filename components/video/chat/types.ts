import type { VoiceCaptionSegment } from "@boldvideo/bold-js";
import type { AnswerInteraction } from "@/lib/source-engagement";
import type { AnswerPointer } from "@/lib/answer-pointers";

export type SuggestedAction = {
  id: string;
  label: string;
  value: string;
};

export type ToolCall = {
  name: string;  // e.g., "web_search"
};

export type Message = {
  interaction?: AnswerInteraction;
  interactionId?: string | null;
  id?: string;
  messageId?: string;
  voiceSegments?: readonly VoiceCaptionSegment[];
  role: "user" | "assistant";
  content: string;
  suggested_actions?: SuggestedAction[];
  suggested_actions_prompt?: string;
  selected_action?: string;
  tool_call?: ToolCall;
  pointers?: AnswerPointer[];
};
