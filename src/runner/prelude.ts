import type { Exercise, JsonValue, ShapedValue } from '@/domain';

function shapedValues(exercise: Exercise, shape: ShapedValue['shape']): readonly ShapedValue[] {
  return [...exercise.visibleTests, ...exercise.hiddenTests]
    .flatMap((test) => [...test.args, test.expected])
    .filter((shaped) => shaped.shape === shape);
}

function usesLinkedList(exercise: Exercise): boolean {
  const generator = exercise.complexityTest?.generator;
  return (
    shapedValues(exercise, 'linked-list').length > 0 || generator?.kind === 'linked-list-range'
  );
}

function usesBinaryTree(exercise: Exercise): boolean {
  const generator = exercise.complexityTest?.generator;
  return (
    shapedValues(exercise, 'binary-tree').length > 0 || generator?.kind === 'binary-tree-range'
  );
}

function holdsStrings(value: JsonValue): boolean {
  return JSON.stringify(value).includes('"');
}

function valueType(exercise: Exercise, shape: ShapedValue['shape']): 'number' | 'string' {
  return shapedValues(exercise, shape).some((shaped) => holdsStrings(shaped.value))
    ? 'string'
    : 'number';
}

function listNodeSource(type: string): string {
  return [
    'class ListNode {',
    `  val: ${type};`,
    '  next: ListNode | null;',
    `  constructor(val: ${type}, next: ListNode | null = null) {`,
    '    this.val = val;',
    '    this.next = next;',
    '  }',
    '}',
    '',
  ].join('\n');
}

function treeNodeSource(type: string): string {
  return [
    'class TreeNode {',
    `  value: ${type};`,
    '  left: TreeNode | null;',
    '  right: TreeNode | null;',
    `  constructor(value: ${type}, left: TreeNode | null = null, right: TreeNode | null = null) {`,
    '    this.value = value;',
    '    this.left = left;',
    '    this.right = right;',
    '  }',
    '}',
    '',
  ].join('\n');
}

export function preludeFor(exercise: Exercise): string {
  return [
    usesLinkedList(exercise) ? listNodeSource(valueType(exercise, 'linked-list')) : '',
    usesBinaryTree(exercise) ? treeNodeSource(valueType(exercise, 'binary-tree')) : '',
  ].join('');
}
