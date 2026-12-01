import { createAppConfig } from "@wroud/vite-plugin-ssg/app";
import type { IndexComponentProps } from "@wroud/vite-plugin-ssg";
import { useAppContext } from "@wroud/vite-plugin-ssg/react/components";
import { ssrCounts } from "./ssr-counts.js";

interface ClientState {
  user: string;
}

interface App {
  base: string;
  href?: string | null;
  nonce?: string;
  id?: string | string[];
  user?: string;
}

function Index({ context }: IndexComponentProps) {
  const { user } = useAppContext<App>();
  return (
    <>
      <p data-testid="client-nonce">{context.cspNonce}</p>
      {user && <p data-testid="client-user">{user}</p>}
    </>
  );
}

export default createAppConfig(Index, {
  onAppStart: (context): App => {
    ssrCounts.ssrStarts++;
    return {
      base: context.base ?? "/",
      href: context.href,
      nonce: context.cspNonce,
      id: context.headers?.["x-id"],
    };
  },
  onClientState: async (app, state: ClientState | undefined) => {
    await Promise.resolve();
    if (state?.user === "boom") {
      throw new Error("client state failed");
    }
    app.user = state?.user;
  },
  onAppStop: () => {
    ssrCounts.ssrStops++;
  },
  onResponse: (app) => ({
    headers: {
      "x-ssr-href": app.href ?? "",
      "x-ssr-nonce": app.nonce ?? "",
      "x-ssr-id": String(app.id ?? ""),
      "x-ssr-user": app.user ?? "",
    },
  }),
});
