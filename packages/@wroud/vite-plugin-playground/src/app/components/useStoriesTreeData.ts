import type { INode, INodeState, ITreeData } from "@wroud/react-tree";
import Fuse from "fuse.js";
import {
  useCallback,
  useMemo,
  useRef,
  useSyncExternalStore,
  useState,
} from "react";
import {
  fetchDescribeById,
  fetchDocById,
  fetchStoryById,
  getRegistryChildren,
  getRegistryNode,
} from "@wroud/playground-react/registry";
import { useStoriesListener } from "@wroud/playground-react/views";

const ROOT_ID = "/";

function getTreeNode(id: string): INode {
  const node = getRegistryNode(id);
  if (!node) return { name: id };

  switch (node.type) {
    case "story": {
      const story = fetchStoryById(id);
      return {
        name: story?.name ?? id,
        tooltip: story?.options.description ?? undefined,
        leaf: true,
      };
    }
    case "doc":
      return { name: fetchDocById(id)?.name ?? id, leaf: true };
    case "describe":
      return { name: fetchDescribeById(id)?.name ?? id, leaf: false };
    default:
      return { name: id, leaf: false };
  }
}

function getTypePriority(type: string) {
  switch (type) {
    case "doc":
      return 1;
    case "story":
      return 2;
    case "describe":
      return 3;
    default:
      return 4;
  }
}

function getSortedChildren(id: string) {
  return getRegistryChildren(id)
    .sort((a, b) =>
      a.type === b.type
        ? a.id.localeCompare(b.id)
        : getTypePriority(a.type) - getTypePriority(b.type),
    )
    .map((node) => node.id);
}

interface SearchEntry {
  id: string;
  name: string;
  path: string;
}

function indexRegistry() {
  const children = new Map<string, string[]>();
  const entries: SearchEntry[] = [];
  const visit = (id: string, parentPath: string) => {
    const node = getTreeNode(id);
    const path = id === ROOT_ID ? "" : `${parentPath} ${node.name}`.trim();
    if (node.leaf) {
      entries.push({ id, name: node.name, path });
      return;
    }
    const ids = getSortedChildren(id);
    children.set(id, ids);
    ids.forEach((child) => visit(child, path));
  };
  visit(ROOT_ID, "");
  const fuse = new Fuse(entries, {
    keys: [{ name: "name", weight: 2 }, "path"],
    threshold: 0.3,
    ignoreLocation: true,
    useExtendedSearch: true,
  });
  return { children, fuse };
}

function filterChildren(children: Map<string, string[]>, matches: Set<string>) {
  const filtered = new Map<string, string[]>();
  const visit = (id: string): boolean => {
    const ids = children.get(id);
    if (!ids) {
      return matches.has(id);
    }
    const visible = ids.filter(visit);
    filtered.set(id, visible);
    return visible.length > 0;
  };
  visit(ROOT_ID);
  return filtered;
}

export function useStoriesTreeData(
  query: string,
  activeNodeId: string | null,
): ITreeData {
  const syncRef = useRef({});
  const [stateMap, setStateMap] = useState(() => new Map<string, INodeState>());

  const addListener = useStoriesListener(() => {
    syncRef.current = {};
    setStateMap(new Map());
  });
  const getCallback = useCallback(() => {
    return syncRef.current;
  }, []);

  const dataSync = useSyncExternalStore(addListener, getCallback, getCallback);
  const registry = useMemo(indexRegistry, [dataSync]);
  const search = query.trim();
  const searching = search !== "";
  const childrenIndex = useMemo(
    () =>
      searching
        ? filterChildren(
            registry.children,
            new Set(registry.fuse.search(search).map(({ item }) => item.id)),
          )
        : registry.children,
    [registry, search],
  );

  return useMemo(
    () => ({
      rootId: ROOT_ID,

      getNode: getTreeNode,

      getParent(id) {
        return getRegistryNode(id)?.parent ?? null;
      },

      getChildren(id) {
        return childrenIndex.get(id) ?? [];
      },

      getState(id) {
        return {
          expanded: searching || (stateMap.get(id)?.expanded ?? true),
          selected: id === activeNodeId,
        };
      },

      updateState(id, state) {
        if (searching) {
          return;
        }
        setStateMap((states) =>
          new Map(states).set(id, {
            expanded: true,
            selected: false,
            ...states.get(id),
            ...state,
          }),
        );
      },

      updateStateAll(state) {
        setStateMap((states) => {
          const next = new Map(states);
          next.forEach((current, id) => next.set(id, { ...current, ...state }));
          return next;
        });
      },
    }),
    [childrenIndex, stateMap, searching, activeNodeId],
  );
}
