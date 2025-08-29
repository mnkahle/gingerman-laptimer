export interface GPSPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed?: number;
  timestamp: number;
}

export interface StartFinishLine {
  pointA: { lat: number; lon: number };
  pointB: { lat: number; lon: number };
  center: { lat: number; lon: number };
}

export interface LapTime {
  lapNumber: number;
  timeMs: number;
  deltaMs?: number;
  timestamp: number;
}

export interface LapTimerSettings {
  gateWidthMeters: number;
  minLapTimeSeconds: number;
  startFinishLine: StartFinishLine;
}

export interface LapTimerState {
  isRunning: boolean;
  sessionStartTime: number;
  currentLapStartTime: number;
  elapsedTime: number;
  laps: LapTime[];
  bestLapTime?: number;
  averageLapTime?: number;
  lastLapTime?: number;
  currentSide?: 'north' | 'south';
  lastCrossingTime?: number;
}

export interface GPSDebugInfo {
  latitude: number;
  longitude: number;
  accuracy: number;
  speed?: number;
  distanceToSF: number;
  currentSide: 'north' | 'south' | 'unknown';
}
