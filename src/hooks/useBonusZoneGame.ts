import { useCallback, useEffect, useRef, useState } from 'react';
import { createGameEngine } from '../game/engine';
import type { GameSnapshot } from '../types/game';

export function useBonusZoneGame() {
  const engineRef = useRef(createGameEngine());
  const frameRef = useRef<number | null>(null);
  const [snapshot, setSnapshot] = useState<GameSnapshot>(() =>
    engineRef.current.getSnapshot(),
  );

  useEffect(() => {
    const animate = (timestamp: number) => {
      setSnapshot(engineRef.current.step(timestamp));
      frameRef.current = window.requestAnimationFrame(animate);
    };

    frameRef.current = window.requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const resizeGame = useCallback((width: number, height: number) => {
    setSnapshot(engineRef.current.resize(width, height));
  }, []);

  const handleCanvasTap = useCallback((x: number, y: number) => {
    setSnapshot(engineRef.current.tap(x, y));
  }, []);

  const restartGame = useCallback(() => {
    setSnapshot(engineRef.current.restart());
  }, []);

  return {
    snapshot,
    resizeGame,
    handleCanvasTap,
    restartGame,
  };
}
