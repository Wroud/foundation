import { describe, it, expect, expectTypeOf } from "vitest";
import { createAppConfig } from "./AppInstance.js";

interface Session {
  user: string;
}

describe("createAppConfig client state", () => {
  it("applies client state to the started app", async () => {
    const app = createAppConfig(() => null, {
      onAppStart: () => ({ base: "/", user: undefined as string | undefined }),
      onClientState: async (started, state: Session | undefined) => {
        await Promise.resolve();
        started.user = state?.user;
      },
    });

    const started = await app.start({});
    await app.applyClientState(started, { user: "ada" });
    expect(started.user).toBe("ada");

    await app.applyClientState(started, undefined);
    expect(started.user).toBeUndefined();
  });

  it("does nothing without the hook", async () => {
    const app = createAppConfig(() => null);
    const started = await app.start({});

    await expect(
      app.applyClientState(started, { user: "ada" }),
    ).resolves.toBeUndefined();
  });

  it("takes the state type as the second type argument", () => {
    createAppConfig<{ base: string }, Session>(() => null, {
      onClientState: (_app, state) => {
        expectTypeOf(state).toEqualTypeOf<Session | undefined>();
      },
    });
  });

  it("leaves state unknown when the hook does not declare it", () => {
    createAppConfig(() => null, {
      onClientState: (_app, state) => {
        expectTypeOf(state).toBeUnknown();
      },
    });
  });
});
