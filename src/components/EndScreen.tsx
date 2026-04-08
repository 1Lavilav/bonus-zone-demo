interface EndScreenProps {
  score: number;
  onRestart: () => void;
}

export function EndScreen({ score, onRestart }: EndScreenProps) {
  return (
    <div className="end-screen">
      <div className="end-screen__card">
        <p className="eyebrow">Раунд завершен</p>
        <h2 className="end-screen__title">Итоговый результат</h2>
        <p className="end-screen__text">1 очко = 1 прокойн</p>
        <p className="end-screen__score">{score} прокойнов</p>
        <button type="button" className="end-screen__button" onClick={onRestart}>
          Начать заново
        </button>
      </div>
    </div>
  );
}
