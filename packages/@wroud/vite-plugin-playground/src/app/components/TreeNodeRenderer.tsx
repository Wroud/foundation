import { forwardRef, useContext, memo } from "react";
import {
  TreeContext,
  TreeDataContext,
  TreeNodeControl,
  TreeNodeExpand,
  TreeNodeName,
  TreeNodeIcon,
  type NodeControlProps,
} from "@wroud/react-tree";
import { PlaygroundRoutes } from "@wroud/playground";
import { useNode, useNavigation } from "@wroud/playground-react/views";

const ROW =
  "twp:flex twp:items-center twp:gap-1.5 twp:rounded-md twp:px-2 twp:text-sm twp:transition-colors";
const ROW_ACTIVE =
  "twp:bg-emerald-500/10 twp:font-medium twp:text-emerald-700 twp:dark:bg-emerald-400/10 twp:dark:text-emerald-400";
const ROW_IDLE =
  "twp:text-zinc-600 twp:hover:bg-zinc-900/5 twp:hover:text-zinc-900 twp:dark:text-zinc-400 twp:dark:hover:bg-white/5 twp:dark:hover:text-white";
const ROW_GROUP =
  "twp:font-medium twp:text-zinc-900 twp:hover:bg-zinc-900/5 twp:dark:text-white twp:dark:hover:bg-white/5";

export const TreeNodeRenderer = memo(
  forwardRef<HTMLDivElement, NodeControlProps>(function TreeNodeRenderer(
    { nodeId },
    ref,
  ) {
    const navigation = useNavigation();
    const data = useContext(TreeDataContext)!;
    const active = useContext(TreeContext)!.isSelected(nodeId);
    const node = data.getNode(nodeId);

    const registryNode = useNode(nodeId);
    const isDescribe = registryNode?.type === "describe";
    const isDoc = registryNode?.type === "doc";
    return (
      <TreeNodeControl
        ref={ref}
        className={`${ROW} ${isDescribe ? ROW_GROUP : active ? ROW_ACTIVE : ROW_IDLE}`}
      >
        <TreeNodeExpand
          leaf={node.leaf}
          className="twp:text-zinc-400 twp:dark:text-zinc-500"
          expandedComponent={<i className="codicon codicon-chevron-down" />}
          collapsedComponent={<i className="codicon codicon-chevron-right" />}
        />
        {!isDescribe && (
          <TreeNodeIcon className="twp:flex twp:size-4 twp:shrink-0 twp:items-center twp:justify-center twp:opacity-70">
            <i
              className={
                !isDoc ? "codicon codicon-symbol-file" : "codicon codicon-book"
              }
            />
          </TreeNodeIcon>
        )}
        <TreeNodeName title={node.tooltip ?? node.name}>
          {isDescribe ? (
            <span className="twp:truncate">{node.name}</span>
          ) : (
            <a
              className="twp:block twp:min-w-0 twp:flex-auto twp:truncate twp:rounded-sm twp:focus-visible:outline-2 twp:focus-visible:outline-emerald-500"
              aria-current={active ? "page" : undefined}
              href={
                navigation.router.matcher?.stateToUrl({
                  id: PlaygroundRoutes.story,
                  params: {
                    story: nodeId.slice(1).split("/"),
                  },
                }) ?? "#"
              }
            >
              {node.name}
            </a>
          )}
        </TreeNodeName>
      </TreeNodeControl>
    );
  }),
);
