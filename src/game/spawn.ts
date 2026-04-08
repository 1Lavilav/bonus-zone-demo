import {
  MAX_OBJECTS_ON_SCREEN,
  MAX_OBJECT_SIZE,
  MAX_OBJECT_SPEED,
  MAX_SPAWN_INTERVAL_MS,
  MIN_OBJECT_SIZE,
  MIN_OBJECT_SPEED,
  MIN_SPAWN_INTERVAL_MS,
  OBJECT_SPAWN_PADDING,
} from '../config/gameConfig';
import type { GameObject, GameObjectKind } from '../types/game';
import { pickWeighted, randomBetween, randomInt } from './random';

const OBJECT_PRESETS: Record<
  GameObjectKind,
  { value: number; color: string; shape: GameObject['shape'] }
> = {
  greenBonus: { value: 10, color: '#3dbf76', shape: 'circle' },
  goldBonus: { value: 30, color: '#f0b323', shape: 'circle' },
  redPenalty: { value: -20, color: '#e05454', shape: 'square' },
};

function isOverlapping(candidate: GameObject, objects: GameObject[]): boolean {
  return objects.some((object) => {
    const dx = candidate.x - object.x;
    const dy = candidate.y - object.y;
    const minDistance = candidate.size / 2 + object.size / 2 + OBJECT_SPAWN_PADDING;
    return Math.hypot(dx, dy) < minDistance;
  });
}

export function getNextSpawnDelayMs(): number {
  return randomInt(MIN_SPAWN_INTERVAL_MS, MAX_SPAWN_INTERVAL_MS);
}

export function shouldSpawnObject(objectCount: number): boolean {
  return objectCount < MAX_OBJECTS_ON_SCREEN;
}

export function createSpawnedObject(
  fieldWidth: number,
  activeObjects: GameObject[],
  id: string,
): GameObject | null {
  const kind = pickWeighted<GameObjectKind>([
    { item: 'greenBonus', weight: 58 },
    { item: 'goldBonus', weight: 20 },
    { item: 'redPenalty', weight: 22 },
  ]);

  const preset = OBJECT_PRESETS[kind];
  const size = randomInt(MIN_OBJECT_SIZE, MAX_OBJECT_SIZE);
  const y = -size;
  const xMin = size / 2 + 10;
  const xMax = Math.max(xMin, fieldWidth - size / 2 - 10);

  for (let attempt = 0; attempt < 18; attempt += 1) {
    const candidate: GameObject = {
      id,
      kind,
      shape: preset.shape,
      value: preset.value,
      color: preset.color,
      x: randomBetween(xMin, xMax),
      y,
      size,
      speed: randomBetween(MIN_OBJECT_SPEED, MAX_OBJECT_SPEED),
    };

    if (!isOverlapping(candidate, activeObjects)) {
      return candidate;
    }
  }

  return null;
}
