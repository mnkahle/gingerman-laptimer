import { useState, useCallback, useRef, useEffect } from 'react';
import type { LapTime, LapTimerState, LapTimerSettings, GPSPosition } from '@/types/lap-timer';
import { createGingermanStartFinishLine } from '@/lib/gps-math';
import { detectLineCrossing, shouldRecordLap } from '@/lib/lap-detection';

const defaultSettings: LapTimerSettings = {
  gateWidthMeters: 25,
  minLapTimeSeconds: 60,
  startFinishLine: createGingermanStartFinishLine()
};

interface UseLapTimerResult extends LapTimerState {
  settings: LapTimerSettings;
  start: () => void;
  stop: () => void;
  reset: () => void;
  updateSettings: (newSettings: Partial<LapTimerSettings>) => void;
  processGPSUpdate: (position: GPSPosition) => void;
}

export function useLapTimer(): UseLapTimerResult {
  const [state, setState] = useState<LapTimerState>({
    isRunning: false,
    sessionStartTime: 0,
    currentLapStartTime: 0,
    elapsedTime: 0,
    laps: [],
    bestLapTime: undefined,
    averageLapTime: undefined,
    lastLapTime: undefined,
    currentSide: undefined,
    lastCrossingTime: undefined
  });

  const [settings, setSettings] = useState<LapTimerSettings>(defaultSettings);
  const timerRef = useRef<number | null>(null);

  const start = useCallback(() => {
    const now = Date.now();
    setState(prev => ({
      ...prev,
      isRunning: true,
      sessionStartTime: now,
      currentLapStartTime: now,
      elapsedTime: 0
    }));
  }, []);

  const stop = useCallback(() => {
    setState(prev => ({
      ...prev,
      isRunning: false
    }));
  }, []);

  const reset = useCallback(() => {
    setState({
      isRunning: false,
      sessionStartTime: 0,
      currentLapStartTime: 0,
      elapsedTime: 0,
      laps: [],
      bestLapTime: undefined,
      averageLapTime: undefined,
      lastLapTime: undefined,
      currentSide: undefined,
      lastCrossingTime: undefined
    });
  }, []);

  const updateSettings = useCallback((newSettings: Partial<LapTimerSettings>) => {
    setSettings(prev => ({
      ...prev,
      ...newSettings
    }));
  }, []);

  const processGPSUpdate = useCallback((position: GPSPosition) => {
    if (!state.isRunning) return;

    const now = Date.now();
    
    // Detect line crossing
    const crossing = detectLineCrossing(
      position,
      state.currentSide,
      settings.startFinishLine,
      settings
    );

    setState(prev => {
      const newState = { ...prev };
      newState.currentSide = crossing.side;

      // If we crossed the line and enough time has passed
      if (crossing.crossed) {
        const shouldRecord = shouldRecordLap(
          prev.lastCrossingTime,
          now,
          settings.minLapTimeSeconds * 1000
        );

        if (shouldRecord && prev.lastCrossingTime) {
          // Record a lap
          const lapTime = now - prev.currentLapStartTime;
          const lapNumber = prev.laps.length + 1;

          const newLap: LapTime = {
            lapNumber,
            timeMs: lapTime,
            timestamp: now
          };

          const newLaps = [...prev.laps, newLap];
          
          // Calculate statistics
          const bestTime = Math.min(...newLaps.map(l => l.timeMs));
          const avgTime = newLaps.reduce((sum, l) => sum + l.timeMs, 0) / newLaps.length;

          // Add delta to the lap
          newLap.deltaMs = lapTime - bestTime;

          newState.laps = newLaps;
          newState.bestLapTime = bestTime;
          newState.averageLapTime = avgTime;
          newState.lastLapTime = lapTime;
          newState.currentLapStartTime = now;

          // Play sound and vibrate
          try {
            if ('vibrate' in navigator) {
              navigator.vibrate([100, 50, 100]);
            }

            // Simple beep using Web Audio API
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
          } catch (err) {
            console.warn('Audio/vibration feedback failed:', err);
          }
        }

        newState.lastCrossingTime = now;
      }

      return newState;
    });
  }, [state.isRunning, state.currentSide, settings]);

  // Update elapsed time
  useEffect(() => {
    if (state.isRunning) {
      timerRef.current = window.setInterval(() => {
        setState(prev => ({
          ...prev,
          elapsedTime: Date.now() - prev.sessionStartTime
        }));
      }, 10); // Update every 10ms for smooth display
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [state.isRunning, state.sessionStartTime]);

  return {
    ...state,
    settings,
    start,
    stop,
    reset,
    updateSettings,
    processGPSUpdate
  };
}
