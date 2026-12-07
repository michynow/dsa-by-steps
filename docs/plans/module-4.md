# Plan: Module 4, Trees (eighth factory run)

Module slug `trees`. Course order: Binary trees, Binary search trees, Balanced trees, Heaps and priority queues, Tries. Every Lesson package follows the rules in `docs/plans/module-1.md`, `module-2.md` and `module-3.md` (Overview Step first, never end a Step with `clear-highlights`, code in backticks in EN and PL alike, exactly five Visible Tests, Complexity Test passes every argument, naive solution ≥150 ms against the 50 ms floor), plus:

- Every Lesson draws its trees with the `tree` Structure from WP-38, never with arrays or lists posing as trees.
- At least 6 Checks per Lesson. Predict Checks that pick a node on the Stage suit trees well (next node visited, where an insert lands, which node a rotation lifts).

## Wave 0

- **WP-38 Tree Structure.** A `tree` Structure kind in Scenes:
  - `TreeNode { id, value, children: readonly (ElementId | null)[] }`; structure `{ kind: 'tree', id, nodes, root: ElementId | null }`. A binary tree uses two child slots, `[left, right]`, with `null` for a missing child; a trie uses as many slots as it needs.
  - Step Events: `add-tree-node` (`structureId`, `node`), `remove-tree-node` (`target`; its children become parentless), `set-child` (`structureId`, `parent`, `slot`, `child: ElementId | null`), `set-root` (`structureId`, `root`). A node has at most one parent: `set-child` with a child that already has a parent moves it, and a child that was the root leaves the root empty. A `set-child` that would make a cycle fails with `cycle`; a negative or non-integer `slot` fails with `index-out-of-range`. `set-value`, `swap` (swaps the values of two nodes), pointers and highlights work on tree nodes.
  - `create` validates a tree: unique ids, every child and the root exist, one parent per node, no cycle.
  - Renderer: nodes in rows by depth with parent-to-child edges; a missing child still takes its slot, so a lone right child leans right; leaves get consecutive horizontal slots and a parent centres over its first and last child slot. Parentless nodes other than the root draw as further trees to the right. Every new visible label goes in the typed label maps and both Locales, and `describe-scene` describes a tree for assistive technology (root first, then each node with its children).

## Wave 1

- **WP-39 Binary tree values in Exercises.** A `binary-tree` `ValueShape` encoded as a level-order array with `null` gaps (`[2, 1, 3, null, 4]`). The runner prelude provides a `TreeNode` class (`val`, `left`, `right`, matching `ListNode`) and converts both ways. A `binary-tree-range` generator (a balanced BST over `0..size-1`) serves Complexity Tests. `ValueView` draws tree values with the `tree` Structure, and example calls print the level-order array.
- **WP-40 Heaps and priority queues** (`heaps-and-priority-queues`). Story: an emergency room triage queue. Teach the heap as a tree stored in an array (draw both), sift up on insert, sift down on extract, and heapify in O(n). Exercise over plain arrays, e.g. the k most urgent patients in O(n log k).
- **WP-41 Tries** (`tries`). Story: a search box suggesting completions. Teach a trie over characters (one node per character, a done tone for end-of-word), insert, prefix lookup, and the memory cost. Exercise over strings, e.g. count the words that start with each query prefix.

## Wave 2 (after WP-39)

- **WP-42 Binary trees** (`binary-trees`). Story: a family tree or a tournament bracket. Teach shape, depth, height, and pre-, in-, post- and level-order traversal. Exercise on `binary-tree` input, e.g. the level-order rows of a tree.
- **WP-43 Binary search trees** (`binary-search-trees`). Story: a library shelving books by call number. Teach search, insert, delete (including the two-children case with the successor) and the degenerate shape from sorted inserts. Exercise: validate a BST or find the k-th smallest.
- **WP-44 Balanced trees** (`balanced-trees`). Story: the same library after sorted donations made the shelf a list. Teach height, balance factor and the four AVL rotation cases. Exercise on `binary-tree` input, e.g. check whether a tree is height-balanced in O(n).
