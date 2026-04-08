import { useEffect, useLayoutEffect, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { FLOATING_TEXT_DURATION_MS } from '../config/gameConfig';
import type { FloatingText, GameObject, GameSnapshot } from '../types/game';

interface GameCanvasProps {
  snapshot: GameSnapshot;
  onTap: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
}

function drawBackgroundGrid(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  context.save();
  context.strokeStyle = 'rgba(17, 33, 50, 0.06)';
  context.lineWidth = 1;

  for (let y = 48; y < height; y += 48) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  context.restore();
}

function drawObject(context: CanvasRenderingContext2D, object: GameObject) {
  context.save();
  context.translate(object.x, object.y);
  context.fillStyle = object.color;
  context.shadowColor = 'rgba(17, 33, 50, 0.18)';
  context.shadowBlur = 12;
  context.shadowOffsetY = 6;

  if (object.shape === 'circle') {
    context.beginPath();
    context.arc(0, 0, object.size / 2, 0, Math.PI * 2);
    context.fill();
  } else {
    const halfSize = object.size / 2;
    context.beginPath();
    context.roundRect(-halfSize, -halfSize, object.size, object.size, 18);
    context.fill();
  }

  context.restore();
}

function drawFloatingText(
  context: CanvasRenderingContext2D,
  text: FloatingText,
) {
  const progress = Math.min(text.ageMs / FLOATING_TEXT_DURATION_MS, 1);
  const alpha = 1 - progress;

  context.save();
  context.globalAlpha = alpha;
  context.fillStyle = text.color;
  context.font = '700 32px "Segoe UI", sans-serif';
  context.textAlign = 'center';
  context.fillText(text.label, text.x, text.y);
  context.restore();
}

function renderScene(
  canvas: HTMLCanvasElement,
  snapshot: GameSnapshot,
) {
  const context = canvas.getContext('2d');

  if (!context) {
    return;
  }

  context.clearRect(0, 0, snapshot.fieldWidth, snapshot.fieldHeight);
  drawBackgroundGrid(context, snapshot.fieldWidth, snapshot.fieldHeight);
  snapshot.objects.forEach((object) => drawObject(context, object));
  snapshot.floatingTexts.forEach((text) => drawFloatingText(context, text));
}

export function GameCanvas({ snapshot, onTap, onResize }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const element = wrapperRef.current;

    if (!element) {
      return;
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      onResize(entry.contentRect.width, entry.contentRect.height);
    });

    resizeObserver.observe(element);

    return () => resizeObserver.disconnect();
  }, [onResize]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.floor(snapshot.fieldWidth * pixelRatio);
    canvas.height = Math.floor(snapshot.fieldHeight * pixelRatio);
    canvas.style.width = `${snapshot.fieldWidth}px`;
    canvas.style.height = `${snapshot.fieldHeight}px`;

    const context = canvas.getContext('2d');

    if (context) {
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    renderScene(canvas, snapshot);
  }, [snapshot]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const scaleX = snapshot.fieldWidth / rect.width;
    const scaleY = snapshot.fieldHeight / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    onTap(x, y);
  };

  return (
    <div ref={wrapperRef} className="game-stage">
      <canvas
        ref={canvasRef}
        className="game-stage__canvas"
        onPointerDown={handlePointerDown}
        aria-label="Игровое поле"
      />
    </div>
  );
}
