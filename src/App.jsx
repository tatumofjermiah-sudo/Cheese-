import { useState, useCallback } from 'react';
import { useGameState } from './hooks/useGameState';
import { WorldMap } from './components/WorldMap';
import { ActiveTimer } from './components/ActiveTimer';
import { IdentityBadge } from './components/IdentityBadge';
import { DistrictPanel } from './components/DistrictPanel';
import { LevelTabs } from './components/LevelTabs';
import { LEVELS } from './constants/levels';
import './App.css';

export default function App() {
  const { state, startCycle, completeCycle, abandonCycle, resetAll } = useGameState();
  const [selectedLevel, setSelectedLevel] = useState(LEVELS[0]);
  const [showReset, setShowReset] = useState(false);

  const handleDistrictClick = useCallback((level) => {
    setSelectedLevel(level);
  }, []);

  const handleStart = useCallback(
    (level) => {
      startCycle(level);
    },
    [startCycle]
  );

  const handleComplete = useCallback(() => {
    completeCycle();
  }, [completeCycle]);

  const handleAbandon = useCallback(() => {
    abandonCycle();
  }, [abandonCycle]);

  const handleReset = useCallback(() => {
    resetAll();
    setShowReset(false);
  }, [resetAll]);

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__logo">
          <span className="app__logo-mark">◈</span>
          <span className="app__logo-text">CYCLE MAP</span>
        </div>
        <p className="app__tagline">A world that grows every time you prove you can return to control</p>
      </header>

      <main className="app__main">
        <section className="app__map-section">
          <WorldMap
            cycles={state.cycles}
            activeLevel={state.activeLevel}
            onDistrictClick={handleDistrictClick}
          />
          <p className="app__map-hint">↑ Click a district to select it</p>
        </section>

        <aside className="app__sidebar">
          <IdentityBadge cycles={state.cycles} />

          {state.activeLevel && (
            <ActiveTimer
              activeLevel={state.activeLevel}
              cycleStartTime={state.cycleStartTime}
              onComplete={handleComplete}
              onAbandon={handleAbandon}
            />
          )}

          <LevelTabs
            selectedLevel={selectedLevel}
            cycles={state.cycles}
            activeLevel={state.activeLevel}
            onSelect={setSelectedLevel}
          />

          <DistrictPanel
            selectedLevel={selectedLevel}
            cycles={state.cycles}
            activeLevel={state.activeLevel}
            onStart={handleStart}
          />

          <div className="app__reset-wrap">
            {!showReset ? (
              <button className="app__reset-trigger" onClick={() => setShowReset(true)}>
                Reset all data
              </button>
            ) : (
              <div className="app__reset-confirm">
                <span>This will erase everything.</span>
                <div className="app__reset-btns">
                  <button className="app__reset-yes" onClick={handleReset}>Erase</button>
                  <button className="app__reset-no" onClick={() => setShowReset(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </main>

      <footer className="app__footer">
        <p>"Can you return to control, again and again, over time?"</p>
        <p className="app__footer-sub">
          Not intensity. Not extremes. Only: Completion · Repetition · Consistency.
        </p>
      </footer>
    </div>
  );
}
