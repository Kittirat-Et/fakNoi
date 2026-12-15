import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  events: [] as string[],
  releaseIo: undefined as (() => void) | undefined,
}));

vi.mock("next/cache", () => ({
  io: () => {
    state.events.push("io");
    return new Promise<void>((resolve) => {
      state.releaseIo = resolve;
    });
  },
}));

vi.mock("next/headers", () => ({
  cookies: async () => {
    state.events.push("cookies");
    return { getAll: () => [], set: vi.fn() };
  },
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: () => {
    state.events.push("supabase");
    return {};
  },
}));

import { createClient } from "../../src/lib/supabase/server";

describe("server Supabase client", () => {
  beforeEach(() => {
    state.events.length = 0;
    state.releaseIo = undefined;
  });

  it("waits for request-time IO before loading the session", async () => {
    const client = createClient();
    await Promise.resolve();

    expect(state.events).toEqual(["io"]);

    state.releaseIo?.();
    await client;

    expect(state.events).toEqual(["io", "cookies", "supabase"]);
  });
});
