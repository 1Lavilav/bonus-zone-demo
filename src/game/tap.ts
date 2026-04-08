import type { FloatingText, GameObject } from '../types/game';

function isPointInsideObject(x: number, y: number, object: GameObject): boolean {
  if (object.shape === 'circle') {
    return Math.hypot(x - object.x, y - object.y) <= object.size / 2;
  }

  const halfSize = object.size / 2;
  return (
    x >= object.x - halfSize &&
    x <= object.x + halfSize &&
    y >= object.y - halfSize &&
    y <= object.y + halfSize
  );
}

export interface TapResult {
  nextObjects: GameObject[];
  scoreDelta: number;
  floatingText: FloatingText | null;
}

export function resolveTap(
  objects: GameObject[],
  x: number,
  y: number,
  id: string,
): TapResult {
  for (let index = objects.length - 1; index >= 0; index -= 1) {
    const object = objects[index];

    if (!isPointInsideObject(x, y, object)) {
      continue;
    }

    const nextObjects = objects.filter((entry) => entry.id !== object.id);
    const sign = object.value > 0 ? '+' : '';

    return {
      nextObjects,
      scoreDelta: object.value,
      floatingText: {
        id,
        label: `${sign}${object.value}`,
        color: object.color,
        x: object.x,
        y: object.y,
        ageMs: 0,
      },
    };
  }

  return {
    nextObjects: objects,
    scoreDelta: 0,
    floatingText: null,
  };
}
