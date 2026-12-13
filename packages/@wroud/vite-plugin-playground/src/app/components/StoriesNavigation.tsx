import { useDeferredValue, useState } from "react";
import { StoriesTree } from "./StoriesTree.js";

interface Props {
  activeNodeId: string | null;
}

export function StoriesNavigation({ activeNodeId }: Props) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  return (
    <div className="twp:flex twp:min-h-0 twp:flex-auto twp:flex-col">
      <div className="twp:shrink-0 twp:px-4 twp:pb-3">
        <label className="twp:flex twp:h-8 twp:items-center twp:gap-2 twp:rounded-md twp:bg-white twp:px-2 twp:text-zinc-500 twp:ring-1 twp:ring-zinc-900/10 twp:transition twp:focus-within:ring-2 twp:focus-within:ring-emerald-500 twp:hover:ring-zinc-900/20 twp:dark:bg-white/5 twp:dark:text-zinc-400 twp:dark:ring-white/10 twp:dark:focus-within:ring-emerald-400 twp:dark:hover:ring-white/20">
          <svg
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className="twp:size-4 twp:shrink-0 twp:stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12.01 12a4.25 4.25 0 1 0-6.02-6 4.25 4.25 0 0 0 6.02 6Zm0 0 3.24 3.25"
            />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search stories"
            aria-label="Search stories"
            autoComplete="off"
            spellCheck={false}
            className="twp:h-full twp:min-w-0 twp:flex-auto twp:bg-transparent twp:text-sm twp:text-zinc-900 twp:outline-none twp:placeholder:text-zinc-500 twp:dark:text-white twp:dark:placeholder:text-zinc-400"
          />
        </label>
      </div>
      <nav
        aria-label="Stories"
        className="twp:min-h-0 twp:flex-1 twp:px-2 twp:pb-4"
      >
        <StoriesTree activeNodeId={activeNodeId} query={deferredQuery} />
      </nav>
    </div>
  );
}
