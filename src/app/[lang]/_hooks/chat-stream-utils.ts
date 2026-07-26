export type PersistedChatSessionRef = {
  id: string;
  threadId: string;
};

type PersistedChatMessage = {
  role: "assistant" | "user";
  content: string;
};

export function buildPersistedChatMessageBody(
  sessionId: string,
  runId: string,
  message: PersistedChatMessage,
) {
  return { sessionId, runId, message };
}

export async function ensurePersistedChatSession(
  current: PersistedChatSessionRef | null,
  createSession: () => Promise<PersistedChatSessionRef>,
): Promise<PersistedChatSessionRef> {
  return current ?? createSession();
}

export function extractSseFrames(buffer: string): {
  frames: string[];
  remainder: string;
} {
  const normalized = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const parts = normalized.split("\n\n");
  return {
    frames: parts.slice(0, -1),
    remainder: parts.at(-1) ?? "",
  };
}

export function extractSseData(rawEvent: string): string {
  return rawEvent
    .split(/\r?\n/)
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");
}
