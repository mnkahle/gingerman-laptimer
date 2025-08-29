import { formatTime } from '@/lib/lap-detection';

interface TimerDisplayProps {
  elapsedTime: number;
  isRunning: boolean;
}

export function TimerDisplay({ elapsedTime, isRunning }: TimerDisplayProps) {
  const getStatusText = () => {
    if (!isRunning) return 'Ready to Start';
    return 'Session Running';
  };

  return (
    <div className="text-center space-y-4">
      <div 
        className="timer-display" 
        data-testid="timer-display"
      >
        {formatTime(elapsedTime)}
      </div>
      <div 
        className="text-lg text-muted-foreground" 
        data-testid="session-status"
      >
        {getStatusText()}
      </div>
    </div>
  );
}
