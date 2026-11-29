import { isJsonValue } from '@/domain';
import type { JsonValue, Primitive, Scene, TreeNode } from '@/domain';

function primitiveOf(value: JsonValue): Primitive {
  if (value === null || typeof value !== 'object') return value;
  return JSON.stringify(value);
}

function itemsOf(value: JsonValue): readonly JsonValue[] {
  return Array.isArray(value) ? value.filter(isJsonValue) : [];
}

function nodeIdOf(index: number): string {
  return `n${String(index)}`;
}

function treeNodes(items: readonly JsonValue[]): readonly TreeNode[] {
  const present = (index: number): boolean => items[index] !== undefined && items[index] !== null;
  const nodes: TreeNode[] = [];
  const slots: number[] = present(0) ? [0] : [];
  let next = 1;
  for (const slot of slots) {
    const childSlots = [next, next + 1];
    slots.push(...childSlots.filter(present));
    nodes.push({
      id: nodeIdOf(slot),
      value: primitiveOf(items[slot] ?? null),
      children: childSlots.map((index) => (present(index) ? nodeIdOf(index) : null)),
    });
    next += 2;
  }
  return nodes;
}

export function treeScene(value: JsonValue): Scene {
  const nodes = treeNodes(itemsOf(value));
  return {
    structures: [{ kind: 'tree', id: 'tree', nodes, root: nodes[0]?.id ?? null }],
    pointers: [],
    highlights: [],
  };
}

export function listScene(value: JsonValue): Scene {
  const items = itemsOf(value);
  const nodes = items.map((item, index) => ({
    id: nodeIdOf(index),
    value: primitiveOf(item),
    next: index + 1 < items.length ? nodeIdOf(index + 1) : null,
  }));
  return {
    structures: [{ kind: 'linked-list', id: 'list', nodes, head: nodes[0]?.id ?? null }],
    pointers: [],
    highlights: [],
  };
}
