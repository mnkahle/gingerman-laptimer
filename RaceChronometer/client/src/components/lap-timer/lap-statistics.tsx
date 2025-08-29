import { formatTime, calculateDelta } from '@/lib/lap-detection';

interface LapStatisticsProps {
  bestLapTime?: number;
  averageLapTime?: number;
  lastLapTime?: number;
}

export function LapStatistics({ bestLapTime, averageLapTime, lastLapTime }: LapStatisticsProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="stat-card">
        <div className="text-xs text-muted-foreground mb-1">Best</div>
        <div 
          className="font-mono text-lg font-semibold text-primary" 
          data-testid="best-lap-time"
        >
          {bestLapTime ? formatTime(bestLapTime) : '--:--.---'}
        </div>
      </div>
      <div className="stat-card">
        <div className="text-xs text-muted-foreground mb-1">Average</div>
        <div 
          className="font-mono text-lg font-semibold" 
          data-testid="avg-lap-time"
        >
          {averageLapTime ? formatTime(averageLapTime) : '--:--.---'}
        </div>
      </div>
      <div className="stat-card">
        <div className="text-xs text-muted-foreground mb-1">Last</div>
        <div 
          className="font-mono text-lg font-semibold" 
          data-testid="last-lap-time"
        >
          {lastLapTime ? formatTime(lastLapTime) : '--:--.---'}
        </div>
        {lastLapTime && (
          <div 
            className="text-xs font-medium text-accent" 
            data-testid="last-lap-delta"
          >
            {calculateDelta(lastLapTime, bestLapTime)}
          </div>
        )}
      </div>
    </div>
  );
}
