import { FLOATING_TEXT_DURATION_MS } from '../config/gameConfig';
import type { FloatingText, GameObject } from '../types/game';

function separateObjects(objects: GameObject[]): GameObject[] {
  const nextObjects = [...objects].sort((left, right) => left.y - right.y);

  for (let index = 1; index < nextObjects.length; index += 1) {
    const previous = nextObjects[index - 1];
    const current = nextObjects[index];
    const dx = current.x - previous.x;
    const dy = current.y - previous.y;
    const distance = Math.hypot(dx, dy);
    const minDistance = previous.size / 2 + current.size / 2 + 10;

    if (distance >= minDistance) {
      continue;
    }

    const overlap = minDistance - distance;
    nextObjects[index] = {
      ...current,
      y: current.y + overlap,
    };
  }

  return nextObjects;
}

export function moveObjects(
  objects: GameObject[],
  deltaMs: number,
  fieldHeight: number,
): GameObject[] {
  const deltaSeconds = deltaMs / 1000;
  const movedObjects = objects.map((object) => ({
    ...object,
    y: object.y + object.speed * deltaSeconds,
  }));

  return separateObjects(movedObjects)
    .filter((object) => object.y - object.size / 2 <= fieldHeight);
}

export function advanceFloatingTexts(
  floatingTexts: FloatingText[],
  deltaMs: number,
): FloatingText[] {
  return floatingTexts
    .map((text) => ({
      ...text,
      y: text.y - deltaMs * 0.055,
      ageMs: text.ageMs + deltaMs,
    }))
    .filter((text) => text.ageMs < FLOATING_TEXT_DURATION_MS);
}
