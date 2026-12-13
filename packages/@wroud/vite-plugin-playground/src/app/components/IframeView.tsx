import { useState, useRef, useEffect } from "react";
import { PlaygroundRoutes } from "@wroud/playground";
import { useNavigation, useNode } from "@wroud/playground-react/views";
import { Loader } from "./Loader.js";
interface IIframeViewProps {
  nodeId: string | null;
  preview?: boolean;
  iframeRef?: React.RefObject<HTMLIFrameElement | null>;
}

export function IframeView({
  nodeId,
  preview = false,
  iframeRef: externalRef,
}: IIframeViewProps) {
  const navigation = useNavigation();
  const node = useNode(nodeId);
  const ownRef = useRef<HTMLIFrameElement>(null);
  const iframeRef = externalRef ?? ownRef;
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  const url =
    node === null || nodeId === null
      ? null
      : (navigation.router.matcher?.stateToUrl({
          id: preview ? PlaygroundRoutes.preview : PlaygroundRoutes.isolated,
          params: { story: nodeId.slice(1).split("/") },
        }) ?? null);
  const loading = loadedUrl !== url;

  useEffect(() => {
    const doc = iframeRef.current?.contentDocument;
    if (doc?.readyState === "complete" && doc.URL !== "about:blank") {
      setLoadedUrl(url);
    }
  }, [url]);

  if (url === null) {
    return (
      <div>
        <h1>404</h1>
        <p>Node not found</p>
      </div>
    );
  }
  return (
    <div className="twp:relative twp:h-full twp:w-full" aria-busy={loading}>
      <iframe
        key={url}
        ref={iframeRef}
        src={url}
        onLoad={() => setLoadedUrl(url)}
        title={nodeId ?? undefined}
        className="twp:block twp:h-full twp:w-full twp:border-0"
      />
      <div
        role="status"
        aria-label={loading ? "Loading story" : undefined}
        className={
          "twp:pointer-events-none twp:absolute twp:inset-0 twp:flex twp:items-center twp:justify-center twp:bg-white/60 twp:transition-opacity twp:dark:bg-zinc-900/60 " +
          (loading
            ? "twp:opacity-100 twp:delay-300 twp:duration-200 twp:starting:opacity-0"
            : "twp:opacity-0 twp:duration-150")
        }
      >
        {loading && <Loader />}
      </div>
    </div>
  );
}
