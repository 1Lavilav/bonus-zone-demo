interface GameHudProps {
  score: number;
  timeLeftMs: number;
}

function formatTime(timeLeftMs: number): string {
  const totalSeconds = Math.ceil(timeLeftMs / 1000);
  const seconds = Math.max(0, totalSeconds % 60);
  return `00:${seconds.toString().padStart(2, '0')}`;
}

export function GameHud({ score, timeLeftMs }: GameHudProps) {
  return (
    <section className="game-hud" aria-label="Информация об игре">
      <article className="hud-card">
        <p className="hud-card__label">Таймер</p>
        <p className="hud-card__value">{formatTime(timeLeftMs)}</p>
      </article>

      <article className="hud-card">
        <p className="hud-card__label">Счет</p>
        <p className="hud-card__value">{score}</p>
      </article>
    </section>
  );
}
