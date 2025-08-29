import type { GPSPosition, StartFinishLine, LapTimerSettings } from '@/types/lap-timer';
import { gpsToLocalMeters, distanceToLineSegment, getSideOfLine } from './gps-math';

export interface CrossingDetection {
  crossed: boolean;
  side: 'north' | 'south';
  distanceToLine: number;
}

export function detectLineCrossing(
  currentPos: GPSPosition,
  previousSide: 'north' | 'south' | undefined,
  startFinishLine: StartFinishLine,
  settings: LapTimerSettings
): CrossingDetection {
  // Convert GPS coordinates to local meters
  const currentLocal = gpsToLocalMeters(
    { lat: currentPos.latitude, lon: currentPos.longitude },
    startFinishLine.center
  );
  
  const lineStartLocal = gpsToLocalMeters(startFinishLine.pointA, startFinishLine.center);
  const lineEndLocal = gpsToLocalMeters(startFinishLine.pointB, startFinishLine.center);
  
  // Calculate distance to line segment
  const distanceToLine = distanceToLineSegment(currentLocal, lineStartLocal, lineEndLocal);
  
  // Check if we're within the gate width
  if (distanceToLine > settings.gateWidthMeters) {
    return {
      crossed: false,
      side: getSideOfLine(currentLocal, lineStartLocal, lineEndLocal),
      distanceToLine
    };
  }
  
  // Determine current side
  const currentSide = getSideOfLine(currentLocal, lineStartLocal, lineEndLocal);
  
  // Detect crossing: side changed and we're close to the line
  const crossed = previousSide !== undefined && 
                 previousSide !== currentSide && 
                 distanceToLine <= settings.gateWidthMeters;
  
  return {
    crossed,
    side: currentSide,
    distanceToLine
  };
}

export function shouldRecordLap(
  lastCrossingTime: number | undefined,
  currentTime: number,
  minLapTimeMs: number
): boolean {
  if (!lastCrossingTime) return false;
  return (currentTime - lastCrossingTime) >= minLapTimeMs;
}

export function formatTime(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const ms = milliseconds % 1000;
  
  return `${minutes.toString().padStart(1, '0')}:${seconds.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
}

export function calculateDelta(lapTime: number, bestTime: number | undefined): string {
  if (!bestTime || lapTime === bestTime) return 'BEST';
  
  const delta = lapTime - bestTime;
  const sign = delta > 0 ? '+' : '';
  return `${sign}${(delta / 1000).toFixed(3)}`;
}

export function exportToCSV(laps: Array<{ lapNumber: number; timeMs: number }>): void {
  if (laps.length === 0) return;
  
  const headers = 'Lap,Time (ms),Time (mm:ss.mmm)\n';
  const rows = laps.map(lap => 
    `${lap.lapNumber},${lap.timeMs},${formatTime(lap.timeMs)}`
  ).join('\n');
  
  const csvContent = headers + rows;
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = 'gingerman_laps.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

export async function copyTimesToClipboard(laps: Array<{ lapNumber: number; timeMs: number }>): Promise<void> {
  if (laps.length === 0 || !navigator.clipboard) return;
  
  const lapTimes = laps.map(lap => 
    `Lap ${lap.lapNumber}: ${formatTime(lap.timeMs)}`
  ).join('\n');
  
  await navigator.clipboard.writeText(lapTimes);
}
