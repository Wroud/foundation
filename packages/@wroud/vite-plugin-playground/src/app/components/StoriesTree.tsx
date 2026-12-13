import { Link } from "@wroud/vite-plugin-ssg/react/components";
import { Tree, useTree } from "@wroud/react-tree";
import { useCreateReactiveValue } from "@wroud/react-reactive-value";
import { useStoriesTreeData } from "./useStoriesTreeData.js";
import { TreeNodeRenderer } from "./TreeNodeRenderer.js";
import { fetchStoryById, fetchDocById } from "@wroud/playground-react/registry";
import { useMemo } from "react";
import treeStyles from "@wroud/react-tree/styles.css?url";
import { PlaygroundRoutes } from "@wroud/playground";
import { useNavigation } from "@wroud/playground-react/views";

interface Props {
  activeNodeId: string | null;
  query: string;
}

export function StoriesTree({ activeNodeId: activeStoryId, query }: Props) {
  const nodeHeight = useCreateReactiveValue(() => 30, null, []);
  const navigation = useNavigation();
  const treeData = useStoriesTreeData(query, activeStoryId);

  const handleClick = (nodeId: string, event?: React.MouseEvent) => {
    // Handle navigation for story nodes
    const node = treeData.getNode(nodeId);
    if (node.leaf) {
      const story = fetchStoryById(nodeId);
      const doc = fetchDocById(nodeId);
      if (story || doc) {
        // Allow opening in new tab with cmd/ctrl+click
        if (event && (event.metaKey || event.ctrlKey)) {
          return;
        }

        // Prevent default link behavior for normal clicks
        if (event) {
          event.preventDefault();
        }

        navigation.navigate({
          id: PlaygroundRoutes.story,
          params: { story: nodeId.slice(1).split("/") },
        });
      }
    } else {
      tree.expandNode(nodeId, !tree.isExpanded(nodeId), true);
    }
  };

  const tree = useTree({
    data: treeData,
    onClick: handleClick,
  });

  useMemo(() => {
    if (activeStoryId !== null) {
      const parentId = treeData.getParent?.(activeStoryId) ?? null;

      if (parentId !== null) {
        tree.expandNode(parentId, true, true);
      }
    }
  }, [activeStoryId]);

  if (treeData.getChildren(treeData.rootId).length === 0) {
    return query.trim() === "" ? null : (
      <p className="twp:px-2 twp:py-6 twp:text-center twp:text-sm twp:text-zinc-500 twp:dark:text-zinc-400">
        No stories match “{query.trim()}”
      </p>
    );
  }

  return (
    <>
      <Link rel="stylesheet" href={treeStyles} />
      <Tree
        tree={tree}
        nodeHeight={nodeHeight}
        controlRenderer={TreeNodeRenderer}
      />
    </>
  );
}
