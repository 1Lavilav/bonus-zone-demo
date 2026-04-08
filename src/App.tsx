import { EndScreen } from './components/EndScreen';
import { GameCanvas } from './components/GameCanvas';
import { GameHud } from './components/GameHud';
import { useBonusZoneGame } from './hooks/useBonusZoneGame';

function App() {
  const { snapshot, handleCanvasTap, resizeGame, restartGame } = useBonusZoneGame();

  return (
    <main className="app-shell">
      <section className="game-card">
        <header className="game-card__header">
          <div>
            <p className="eyebrow">Мини-игра</p>
            <h1>Бонусная зона</h1>
          </div>
        </header>

        <GameHud score={snapshot.score} timeLeftMs={snapshot.timeLeftMs} />

        <GameCanvas
          snapshot={snapshot}
          onTap={handleCanvasTap}
          onResize={resizeGame}
        />

        {snapshot.status === 'finished' ? (
          <EndScreen score={snapshot.score} onRestart={restartGame} />
        ) : null}
      </section>
    </main>
  );
}

export default App;
