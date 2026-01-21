
import { FruitType, Cell, GRID_SIZE } from './types';

const FRUITS = Object.values(FruitType);

export const createRandomCell = (row: number, col: number): Cell => ({
  id: `${Math.random().toString(36).substr(2, 9)}`,
  type: FRUITS[Math.floor(Math.random() * FRUITS.length)],
  row,
  col
});

export const initializeBoard = (): Cell[][] => {
  let board: Cell[][] = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    board[r] = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      let cell: Cell;
      // Ensure no initial matches
      do {
        cell = createRandomCell(r, c);
      } while (
        (c >= 2 && board[r][c-1].type === cell.type && board[r][c-2].type === cell.type) ||
        (r >= 2 && board[r-1][c].type === cell.type && board[r-2][c].type === cell.type)
      );
      board[r][c] = cell;
    }
  }
  return board;
};

export const findMatches = (board: (Cell | null)[][]): { row: number, col: number }[] => {
  const matchesSet = new Set<string>();

  // Horizontal
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE - 2; c++) {
      const type = board[r][c]?.type;
      if (type && board[r][c+1]?.type === type && board[r][c+2]?.type === type) {
        matchesSet.add(`${r},${c}`);
        matchesSet.add(`${r},${c+1}`);
        matchesSet.add(`${r},${c+2}`);
      }
    }
  }

  // Vertical
  for (let c = 0; c < GRID_SIZE; c++) {
    for (let r = 0; r < GRID_SIZE - 2; r++) {
      const type = board[r][c]?.type;
      if (type && board[r+1][c]?.type === type && board[r+2][c]?.type === type) {
        matchesSet.add(`${r},${c}`);
        matchesSet.add(`${r+1},${c}`);
        matchesSet.add(`${r+2},${c}`);
      }
    }
  }

  return Array.from(matchesSet).map(s => {
    const [r, c] = s.split(',').map(Number);
    return { row: r, col: c };
  });
};

export const applyGravity = (board: (Cell | null)[][]): { newBoard: (Cell | null)[][], newCells: Cell[] } => {
  const newBoard: (Cell | null)[][] = board.map(row => [...row]);
  const newCells: Cell[] = [];

  for (let c = 0; c < GRID_SIZE; c++) {
    let emptySlots = 0;
    for (let r = GRID_SIZE - 1; r >= 0; r--) {
      if (newBoard[r][c] === null) {
        emptySlots++;
      } else if (emptySlots > 0) {
        const cell = newBoard[r][c]!;
        newBoard[r + emptySlots][c] = { ...cell, row: r + emptySlots };
        newBoard[r][c] = null;
      }
    }

    for (let i = 0; i < emptySlots; i++) {
      const r = emptySlots - 1 - i;
      const cell = createRandomCell(r, c);
      newBoard[r][c] = cell;
      newCells.push(cell);
    }
  }

  return { newBoard, newCells };
};
