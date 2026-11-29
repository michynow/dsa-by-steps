# Plan: Module 3, Sorting (seventh factory run)

Module slug `sorting`, registered empty in `src/content/registry.ts`. Course order: Elementary sorts, Merge sort, Quick sort, Counting and radix sort. Every package follows the "Rules every Lesson package follows" in `docs/plans/module-1.md` and the additions in `docs/plans/module-2.md`, plus:

- Order Checks now work (drag or move buttons). Every Lesson has at least one Order Check, posed on a Scene whose array is not already in the answer order (the `order-already-correct` rule enforces this), e.g. "arrange the scores as they stand after one more pass". Choice and Predict Checks still make up the rest; at least 6 Checks in total.
- Five Visible Tests per Exercise, small enough to read as example calls.
- Code in backticks in all Lesson text.

## Packages

- **WP-34 Elementary sorts** (`elementary-sorts`). Story: re-ranking a game leaderboard after each match; the board is nearly sorted, so insertion sort shines, and players with equal scores must keep their earlier order (stability). Teach bubble and selection briefly, insertion in depth, stability, and the O(n²) worst case versus nearly-sorted input. Exercise: a stable insertion sort of players by score, descending. O(n²) is expected, so no Complexity Test is required.
- **WP-35 Merge sort** (`merge-sort`). Story: two friends rank the same films; count how many pairs they disagree on. Teach divide, sort each half, merge, and the recursion tree giving O(n log n). Exercise `countDisagreements(ranking: number[]): number` (count inversions) in O(n log n) with a merge; the Complexity Test uses `range`, where the naive O(n²) pair loop still does n²/2 comparisons and must exceed the budget.
- **WP-36 Quick sort** (`quick-sort`). Story: triaging support tickets around a pivot priority. Teach partitioning (Lomuto or Hoare, pick one and stay with it), recursion on the two sides, the worst case on sorted input and randomised pivots. Exercise in the Story, e.g. a three-way partition of tickets (low, medium, high) in one pass, O(n).
- **WP-37 Counting and radix sort** (`counting-and-radix-sort`). Story: sorting a whole country's exam scores (0 to 100). Teach counting sort, then radix sort by digits, and why they beat the O(n log n) comparison bound only for small key ranges. Exercise: counting sort of scores in O(n + k).
