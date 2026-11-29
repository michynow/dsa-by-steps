import type { ElementId, Structure, TreeNode } from '@/domain';
import type { ElementBox, LinkLine } from './layout';
import type { MarkerMap } from './markers';
import { CELL_HEIGHT, CELL_WIDTH, MARKER_HEIGHT, TREE_LEVEL_GAP, TREE_SLOT_GAP } from './metrics';

type Tree = Extract<Structure, { kind: 'tree' }>;

interface Placement {
  readonly id: ElementId;
  readonly depth: number;
  readonly slot: number;
}

interface Edge {
  readonly parent: ElementId;
  readonly child: ElementId;
}

interface Subtree {
  readonly slot: number;
  readonly next: number;
  readonly placements: readonly Placement[];
  readonly edges: readonly Edge[];
}

interface Span {
  readonly slots: readonly number[];
  readonly next: number;
  readonly placements: readonly Placement[];
  readonly edges: readonly Edge[];
}

export interface ArrangedTree {
  readonly width: number;
  readonly height: number;
  readonly elements: readonly ElementBox[];
  readonly links: readonly LinkLine[];
}

type NodeIndex = ReadonlyMap<ElementId, TreeNode>;

const SLOT_PITCH = CELL_WIDTH + TREE_SLOT_GAP;

function leafAt(id: ElementId, depth: number, cursor: number): Subtree {
  return { slot: cursor, next: cursor + 1, placements: [{ id, depth, slot: cursor }], edges: [] };
}

function extendSpan(nodes: NodeIndex, parent: TreeNode, depth: number) {
  return (span: Span, child: ElementId | null): Span => {
    if (child === null) return { ...span, slots: [...span.slots, span.next], next: span.next + 1 };
    const sub = placeNode(nodes, child, depth + 1, span.next);
    return {
      slots: [...span.slots, sub.slot],
      next: sub.next,
      placements: [...span.placements, ...sub.placements],
      edges: [...span.edges, { parent: parent.id, child }, ...sub.edges],
    };
  };
}

function placeNode(nodes: NodeIndex, id: ElementId, depth: number, cursor: number): Subtree {
  const node = nodes.get(id);
  if (node === undefined || depth > nodes.size) {
    return { slot: cursor, next: cursor, placements: [], edges: [] };
  }
  if (node.children.every((child) => child === null)) return leafAt(id, depth, cursor);
  const start: Span = { slots: [], next: cursor, placements: [], edges: [] };
  const span = node.children.reduce(extendSpan(nodes, node, depth), start);
  const slot = ((span.slots[0] ?? cursor) + (span.slots[span.slots.length - 1] ?? cursor)) / 2;
  return {
    slot,
    next: span.next,
    placements: [{ id, depth, slot }, ...span.placements],
    edges: span.edges,
  };
}

function treeRoots(tree: Tree): readonly ElementId[] {
  const parented = new Set(tree.nodes.flatMap((node) => node.children));
  const others = tree.nodes
    .map((node) => node.id)
    .filter((id) => id !== tree.root && !parented.has(id));
  return [...(tree.root === null ? [] : [tree.root]), ...others];
}

function placeForest(tree: Tree): Subtree {
  const nodes: NodeIndex = new Map(tree.nodes.map((node) => [node.id, node]));
  return treeRoots(tree).reduce<Subtree>(
    (forest, id) => {
      const sub = placeNode(nodes, id, 0, forest.next);
      return {
        slot: forest.slot,
        next: sub.next,
        placements: [...forest.placements, ...sub.placements],
        edges: [...forest.edges, ...sub.edges],
      };
    },
    { slot: 0, next: 0, placements: [], edges: [] },
  );
}

function boxesOf(tree: Tree, placements: readonly Placement[], room: number, y: number, x: number) {
  const values = new Map(tree.nodes.map((node) => [node.id, node.value]));
  const pitch = room + CELL_HEIGHT + TREE_LEVEL_GAP;
  return placements.map((placement): ElementBox => ({
    ref: { structureId: tree.id, elementId: placement.id },
    x: x + placement.slot * SLOT_PITCH,
    y: y + room + placement.depth * pitch,
    width: CELL_WIDTH,
    height: CELL_HEIGHT,
    label: String(values.get(placement.id) ?? ''),
  }));
}

function linksOf(
  edges: readonly Edge[],
  elements: readonly ElementBox[],
  markers: MarkerMap,
): readonly LinkLine[] {
  const byId = new Map(elements.map((box) => [box.ref.elementId, box]));
  return edges.flatMap((edge) => {
    const from = byId.get(edge.parent);
    const to = byId.get(edge.child);
    if (from === undefined || to === undefined) return [];
    const stack = (markers.get(edge.child) ?? []).length;
    return [
      {
        from: from.ref,
        to: to.ref,
        points: [
          { x: from.x + from.width / 2, y: from.y + from.height },
          { x: to.x + to.width / 2, y: to.y - stack * MARKER_HEIGHT },
        ],
      },
    ];
  });
}

export function arrangeTree(
  tree: Tree,
  room: number,
  y: number,
  x: number,
  markers: MarkerMap,
): ArrangedTree {
  const forest = placeForest(tree);
  const elements = boxesOf(tree, forest.placements, room, y, x);
  const levels = Math.max(0, ...forest.placements.map((placement) => placement.depth + 1));
  return {
    width: forest.next === 0 ? CELL_WIDTH : forest.next * SLOT_PITCH - TREE_SLOT_GAP,
    height:
      levels === 0 ? CELL_HEIGHT : levels * (room + CELL_HEIGHT) + (levels - 1) * TREE_LEVEL_GAP,
    elements,
    links: linksOf(forest.edges, elements, markers),
  };
}
