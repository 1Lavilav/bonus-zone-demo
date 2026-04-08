export function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function randomInt(min: number, max: number): number {
  return Math.floor(randomBetween(min, max + 1));
}

export function pickWeighted<T>(items: Array<{ item: T; weight: number }>): T {
  const total = items.reduce((sum, entry) => sum + entry.weight, 0);
  const target = Math.random() * total;
  let accumulated = 0;

  for (const entry of items) {
    accumulated += entry.weight;
    if (target <= accumulated) {
      return entry.item;
    }
  }

  return items[items.length - 1].item;
}
