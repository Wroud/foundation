import { HomeLink } from "./components/HomeLink.js";
import { StoriesNavigation } from "./components/StoriesNavigation.js";
interface Props {
  activeNodeId: string | null;
  ref: React.Ref<HTMLDivElement>;
}

export function Navigation({ activeNodeId, ref }: Props) {
  return (
    <div
      ref={ref}
      className="twp:hidden twp:min-w-0 twp:basis-72 twp:flex-col twp:border-r twp:border-zinc-900/10 twp:lg:flex twp:dark:border-white/10"
    >
      <div className="twp:flex twp:h-14 twp:shrink-0 twp:items-center twp:px-6">
        <HomeLink />
      </div>
      <StoriesNavigation activeNodeId={activeNodeId} />
    </div>
  );
}
