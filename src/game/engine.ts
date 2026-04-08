import {
  DEFAULT_FIELD_HEIGHT,
  DEFAULT_FIELD_WIDTH,
  GAME_DURATION_MS,
} from '../config/gameConfig';
import type { FloatingText, GameObject, GameSnapshot, GameStatus } from '../types/game';
import { advanceFloatingTexts, moveObjects } from './motion';
import { createSpawnedObject, getNextSpawnDelayMs, shouldSpawnObject } from './spawn';
import { resolveTap } from './tap';

interface InternalState {
  status: GameStatus;
  score: number;
  timeLeftMs: number;
  fieldWidth: number;
  fieldHeight: number;
  objects: GameObject[];
  floatingTexts: FloatingText[];
  elapsedMs: number;
  lastFrameAt: number | null;
  nextSpawnInMs: number;
  idCounter: number;
}

function createInitialState(): InternalState {
  return {
    status: 'running',
    score: 0,
    timeLeftMs: GAME_DURATION_MS,
    fieldWidth: DEFAULT_FIELD_WIDTH,
    fieldHeight: DEFAULT_FIELD_HEIGHT,
    objects: [],
    floatingTexts: [],
    elapsedMs: 0,
    lastFrameAt: null,
    nextSpawnInMs: 220,
    idCounter: 0,
  };
}

function toSnapshot(state: InternalState): GameSnapshot {
  return {
    status: state.status,
    score: state.score,
    timeLeftMs: state.timeLeftMs,
    fieldWidth: state.fieldWidth,
    fieldHeight: state.fieldHeight,
    objects: state.objects,
    floatingTexts: state.floatingTexts,
  };
}

export interface GameEngine {
  getSnapshot(): GameSnapshot;
  step(timestamp: number): GameSnapshot;
  tap(x: number, y: number): GameSnapshot;
  resize(width: number, height: number): GameSnapshot;
  restart(): GameSnapshot;
}

export function createGameEngine(): GameEngine {
  let state = createInitialState();

  const nextId = (prefix: string): string => {
    state.idCounter += 1;
    return `${prefix}-${state.idCounter}`;
  };

  const maybeSpawn = (deltaMs: number): void => {
    state.nextSpawnInMs -= deltaMs;

    while (state.nextSpawnInMs <= 0 && shouldSpawnObject(state.objects.length)) {
      const spawnedObject = createSpawnedObject(
        state.fieldWidth,
        state.objects,
        nextId('object'),
      );

      if (spawnedObject) {
        state.objects = [...state.objects, spawnedObject];
      }

      state.nextSpawnInMs += getNextSpawnDelayMs();

      if (!shouldSpawnObject(state.objects.length)) {
        break;
      }
    }
  };

  return {
    getSnapshot() {
      return toSnapshot(state);
    },

    step(timestamp) {
      if (state.status === 'finished') {
        return toSnapshot(state);
      }

      if (state.lastFrameAt === null) {
        state.lastFrameAt = timestamp;
        return toSnapshot(state);
      }

      const deltaMs = Math.min(timestamp - state.lastFrameAt, 40);
      state.lastFrameAt = timestamp;
      state.elapsedMs += deltaMs;
      state.timeLeftMs = Math.max(0, GAME_DURATION_MS - state.elapsedMs);
      state.objects = moveObjects(state.objects, deltaMs, state.fieldHeight);
      state.floatingTexts = advanceFloatingTexts(state.floatingTexts, deltaMs);
      maybeSpawn(deltaMs);

      if (state.timeLeftMs <= 0) {
        state.status = 'finished';
        state.objects = [];
      }

      return toSnapshot(state);
    },

    tap(x, y) {
      if (state.status === 'finished') {
        return toSnapshot(state);
      }

      const result = resolveTap(state.objects, x, y, nextId('text'));
      state.objects = result.nextObjects;
      state.score += result.scoreDelta;

      if (result.floatingText) {
        state.floatingTexts = [...state.floatingTexts, result.floatingText];
      }

      return toSnapshot(state);
    },

    resize(width, height) {
      state.fieldWidth = Math.max(320, Math.round(width));
      state.fieldHeight = Math.max(420, Math.round(height));
      state.objects = state.objects.map((object) => ({
        ...object,
        x: Math.min(
          Math.max(object.size / 2, object.x),
          state.fieldWidth - object.size / 2,
        ),
      }));

      return toSnapshot(state);
    },

    restart() {
      const resizedState = {
        ...createInitialState(),
        fieldWidth: state.fieldWidth,
        fieldHeight: state.fieldHeight,
      };
      state = resizedState;
      return toSnapshot(state);
    },
  };
}
