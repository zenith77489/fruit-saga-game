
export enum FruitType {
  STRAWBERRY = '🍓',
  ORANGE = '🍊',
  LEMON = '🍋',
  GRAPES = '🍇',
  BLUEBERRY = '🫐',
  WATERMELON = '🍉'
}

export interface Cell {
  id: string;
  type: FruitType;
  row: number;
  col: number;
}

export interface GameState {
  board: (Cell | null)[][];
  score: number;
  moves: number;
  isProcessing: boolean;
  selectedCell: { row: number, col: number } | null;
  highScore: number;
}

export const GRID_SIZE = 8;
export const INITIAL_MOVES = 30;

export const FRUIT_COLORS: Record<FruitType, string> = {
  [FruitType.STRAWBERRY]: 'from-red-400 to-red-600',
  [FruitType.ORANGE]: 'from-orange-400 to-orange-600',
  [FruitType.LEMON]: 'from-yellow-300 to-yellow-500',
  [FruitType.GRAPES]: 'from-purple-400 to-purple-600',
  [FruitType.BLUEBERRY]: 'from-blue-500 to-blue-700',
  [FruitType.WATERMELON]: 'from-green-500 to-green-700'
};
