import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SessionControlsProps {
  isRunning: boolean;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
}

export function SessionControls({ isRunning, onStart, onStop, onReset }: SessionControlsProps) {
  const handleToggle = () => {
    if (isRunning) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <div className="flex gap-3">
      <Button
        onClick={handleToggle}
        className={`flex-1 py-4 px-6 text-lg font-semibold ${
          isRunning 
            ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground' 
            : 'btn-primary'
        }`}
        data-testid={isRunning ? "button-stop" : "button-start"}
      >
        {isRunning ? 'Stop Session' : 'Start Session'}
      </Button>
      <Button
        onClick={onReset}
        variant="secondary"
        size="lg"
        className="py-4 px-4"
        data-testid="button-reset"
      >
        <RotateCcw className="w-6 h-6" />
      </Button>
    </div>
  );
}
