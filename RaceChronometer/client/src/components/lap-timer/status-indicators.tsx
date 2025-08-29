import { Zap, Lock, Battery } from 'lucide-react';

interface StatusIndicatorsProps {
  gpsSpeed?: number;
  wakeLockActive: boolean;
  batteryLevel?: number;
}

export function StatusIndicators({ gpsSpeed, wakeLockActive, batteryLevel }: StatusIndicatorsProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      <div className="status-pill" data-testid="gps-speed">
        <Zap className="w-4 h-4" />
        <span>{gpsSpeed ? `${Math.round(gpsSpeed * 2.237)} mph` : '-- mph'}</span>
      </div>
      <div className="status-pill" data-testid="wake-lock-status">
        <Lock className="w-4 h-4" />
        <span>{wakeLockActive ? 'Locked' : 'Unlocked'}</span>
      </div>
      <div className="status-pill" data-testid="battery-level">
        <Battery className="w-4 h-4" />
        <span>{batteryLevel ? `${Math.round(batteryLevel * 100)}%` : '--%'}</span>
      </div>
    </div>
  );
}
