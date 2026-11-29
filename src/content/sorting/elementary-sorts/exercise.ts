import type { Exercise, TestCase } from '@/domain';

interface Player {
  readonly name: string;
  readonly score: number;
}

const board = (...entries: readonly (readonly [string, number])[]): readonly Player[] =>
  entries.map(([name, score]) => ({ name, score }));

const ranking = (
  id: string,
  players: readonly Player[],
  expected: readonly Player[],
): TestCase => ({
  id,
  args: [{ shape: 'value', value: players }],
  expected: { shape: 'value', value: expected },
});

const longBoard: readonly Player[] = Array.from({ length: 300 }, (_, index) => ({
  name: `player-${String(index)}`,
  score: (index * 7) % 10,
}));

const longBoardRanked: readonly Player[] = [...longBoard].sort((a, b) => b.score - a.score);

export const rankPlayersExercise: Exercise = {
  functionName: 'rankPlayers',
  starterCode:
    'function rankPlayers(players: { name: string; score: number }[]): { name: string; score: number }[] {\n  return [];\n}\n',
  referenceSolution: `function rankPlayers(players: { name: string; score: number }[]): { name: string; score: number }[] {
  const ranked = [...players];
  for (let next = 1; next < ranked.length; next++) {
    const current = ranked[next];
    if (current === undefined) continue;
    let place = next;
    while (place > 0 && (ranked[place - 1]?.score ?? Infinity) < current.score) {
      ranked[place] = ranked[place - 1] ?? current;
      place--;
    }
    ranked[place] = current;
  }
  return ranked;
}
`,
  visibleTests: [
    ranking('two-players-swap', board(['Ana', 70], ['Bo', 90]), board(['Bo', 90], ['Ana', 70])),
    ranking(
      'already-in-order',
      board(['Bo', 90], ['Cy', 80], ['Ana', 70]),
      board(['Bo', 90], ['Cy', 80], ['Ana', 70]),
    ),
    ranking(
      'new-leader',
      board(['Cy', 80], ['Di', 75], ['Ana', 70], ['Bo', 90]),
      board(['Bo', 90], ['Cy', 80], ['Di', 75], ['Ana', 70]),
    ),
    ranking(
      'tie-keeps-earlier-order',
      board(['Cy', 80], ['Di', 80], ['Bo', 90]),
      board(['Bo', 90], ['Cy', 80], ['Di', 80]),
    ),
    ranking(
      'ties-in-two-groups',
      board(['Ed', 60], ['Cy', 80], ['Bo', 90], ['Di', 80], ['Ana', 80], ['Fay', 60]),
      board(['Bo', 90], ['Cy', 80], ['Di', 80], ['Ana', 80], ['Ed', 60], ['Fay', 60]),
    ),
  ],
  hiddenTests: [
    ranking('empty-board', [], []),
    ranking('single-player', board(['Ana', 70]), board(['Ana', 70])),
    ranking(
      'all-scores-equal',
      board(['Ana', 50], ['Bo', 50], ['Cy', 50], ['Di', 50]),
      board(['Ana', 50], ['Bo', 50], ['Cy', 50], ['Di', 50]),
    ),
    ranking(
      'reversed-board',
      board(['Ed', 10], ['Di', 20], ['Cy', 30], ['Bo', 40], ['Ana', 50]),
      board(['Ana', 50], ['Bo', 40], ['Cy', 30], ['Di', 20], ['Ed', 10]),
    ),
    ranking(
      'zero-and-negative-scores',
      board(['Ana', 0], ['Bo', -5], ['Cy', 3], ['Di', 0]),
      board(['Cy', 3], ['Ana', 0], ['Di', 0], ['Bo', -5]),
    ),
    ranking(
      'one-player-out-of-place',
      board(['Bo', 90], ['Cy', 80], ['Ana', 70], ['Fay', 75], ['Ed', 60]),
      board(['Bo', 90], ['Cy', 80], ['Fay', 75], ['Ana', 70], ['Ed', 60]),
    ),
    ranking('long-board-with-many-ties', longBoard, longBoardRanked),
  ],
  hintCount: 3,
};
