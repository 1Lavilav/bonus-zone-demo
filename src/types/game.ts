export type GameStatus = 'running' | 'finished';

export type GameObjectKind = 'greenBonus' | 'goldBonus' | 'redPenalty';

export type GameObjectShape = 'circle' | 'square';

export interface GameObject {
  id: string;
  kind: GameObjectKind;
  shape: GameObjectShape;
  value: number;
  color: string;
  x: number;
  y: number;
  size: number;
  speed: number;
}

export interface FloatingText {
  id: string;
  label: string;
  color: string;
  x: number;
  y: number;
  ageMs: number;
}

export interface GameSnapshot {
  status: GameStatus;
  score: number;
  timeLeftMs: number;
  fieldWidth: number;
  fieldHeight: number;
  objects: GameObject[];
  floatingTexts: FloatingText[];
}
