import { useState, useEffect, useCallback } from 'react';
import { LEVELS } from '../constants/levels';
import { loadState, saveState } from '../utils/storage';

function buildInitialState() {
  const cycles = {};
  LEVELS.forEach((l) => {
    cycles[l] = 0;
  });
  return {
    cycles,
    activeLevel: null,
    cycleStartTime: null,
    completedAt: null,
  };
}

export function useGameState() {
  const [state, setStateRaw] = useState(() => {
    const saved = loadState();
    if (!saved) return buildInitialState();
    return { ...buildInitialState(), ...saved };
  });

  // Persist whenever state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  const setState = useCallback((updater) => {
    setStateRaw((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  }, []);

  const startCycle = useCallback(
    (level) => {
      setState((prev) => {
        if (prev.activeLevel !== null) return prev; // Already active
        return {
          ...prev,
          activeLevel: level,
          cycleStartTime: Date.now(),
          completedAt: null,
        };
      });
    },
    [setState]
  );

  const completeCycle = useCallback(() => {
    setState((prev) => {
      if (prev.activeLevel === null) return prev;
      const level = prev.activeLevel;
      return {
        ...prev,
        cycles: {
          ...prev.cycles,
          [level]: (prev.cycles[level] || 0) + 1,
        },
        activeLevel: null,
        cycleStartTime: null,
        completedAt: Date.now(),
      };
    });
  }, [setState]);

  const abandonCycle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      activeLevel: null,
      cycleStartTime: null,
      completedAt: null,
    }));
  }, [setState]);

  const resetAll = useCallback(() => {
    setState(buildInitialState());
  }, [setState]);

  return {
    state,
    startCycle,
    completeCycle,
    abandonCycle,
    resetAll,
  };
}
