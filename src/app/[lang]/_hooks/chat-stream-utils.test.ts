import { describe, expect, test } from "bun:test";

import {
  buildPersistedChatMessageBody,
  ensurePersistedChatSession,
  extractSseData,
  extractSseFrames,
} from "./chat-stream-utils";

describe("chat stream utilities", () => {
  test("creates a persisted session before the first chat message", async () => {
    let createCalls = 0;
    const session = await ensurePersistedChatSession(null, async () => {
      createCalls += 1;
      return { id: "session-1", threadId: "thread-1" };
    });

    expect(createCalls).toBe(1);
    expect(session).toEqual({ id: "session-1", threadId: "thread-1" });
  });

  test("reuses an existing persisted session", async () => {
    let createCalls = 0;
    const session = await ensurePersistedChatSession(
      { id: "session-1", threadId: "thread-1" },
      async () => {
        createCalls += 1;
        return { id: "session-2", threadId: "thread-2" };
      },
    );

    expect(createCalls).toBe(0);
    expect(session.id).toBe("session-1");
  });

  test("builds only the persisted streaming contract", () => {
    const body = buildPersistedChatMessageBody("session-1", "run-1", {
      role: "user",
      content: "Tell me about your work",
    });

    expect(body).toEqual({
      sessionId: "session-1",
      runId: "run-1",
      message: { role: "user", content: "Tell me about your work" },
    });
    expect("messages" in body).toBe(false);
    expect("threadId" in body).toBe(false);
  });

  test("parses LF and CRLF SSE frame boundaries", () => {
    expect(extractSseFrames('data: {"delta":"a"}\n\ndata: {"delta":"b"}\n\n')).toEqual({
      frames: ['data: {"delta":"a"}', 'data: {"delta":"b"}'],
      remainder: "",
    });
    expect(extractSseFrames('data: {"delta":"a"}\r\n\r\ndata: partial')).toEqual({
      frames: ['data: {"delta":"a"}'],
      remainder: "data: partial",
    });
  });

  test("joins multi-line SSE data fields", () => {
    expect(extractSseData("event: message\r\ndata: first\r\ndata: second")).toBe(
      "first\nsecond",
    );
  });
});
