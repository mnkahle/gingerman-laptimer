import { Download, Copy, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import type { LapTime } from '@/types/lap-timer';
import { formatTime, calculateDelta, exportToCSV, copyTimesToClipboard } from '@/lib/lap-detection';

interface LapListProps {
  laps: LapTime[];
  bestLapTime?: number;
}

export function LapList({ laps, bestLapTime }: LapListProps) {
  const { toast } = useToast();

  const handleExportCSV = () => {
    if (laps.length === 0) {
      toast({
        title: "No laps to export",
        description: "Record some laps first before exporting.",
        variant: "destructive"
      });
      return;
    }

    try {
      exportToCSV(laps);
      toast({
        title: "CSV exported successfully",
        description: `Exported ${laps.length} laps to gingerman_laps.csv`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Failed to export CSV file.",
        variant: "destructive"
      });
    }
  };

  const handleCopyTimes = async () => {
    if (laps.length === 0) {
      toast({
        title: "No laps to copy",
        description: "Record some laps first before copying.",
        variant: "destructive"
      });
      return;
    }

    try {
      await copyTimesToClipboard(laps);
      toast({
        title: "Lap times copied",
        description: `Copied ${laps.length} lap times to clipboard.`,
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Failed to copy lap times to clipboard.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="text-lg font-semibold">Lap Times</h3>
        <div className="flex gap-2">
          <Button
            onClick={handleExportCSV}
            variant="secondary"
            size="sm"
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4 mr-1" />
            Export CSV
          </Button>
          <Button
            onClick={handleCopyTimes}
            variant="secondary"
            size="sm"
            data-testid="button-copy-times"
          >
            <Copy className="w-4 h-4 mr-1" />
            Copy
          </Button>
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {laps.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground" data-testid="empty-laps">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No laps recorded yet</p>
            <p className="text-sm">Start your session to begin timing</p>
          </div>
        ) : (
          laps.map((lap) => {
            const delta = calculateDelta(lap.timeMs, bestLapTime);
            const isBest = delta === 'BEST';
            
            return (
              <div
                key={lap.lapNumber}
                className="lap-row px-4 py-3 flex items-center justify-between"
                data-testid={`lap-row-${lap.lapNumber}`}
              >
                <div className="flex items-center gap-3">
                  <span 
                    className="text-sm font-medium w-8" 
                    data-testid={`lap-number-${lap.lapNumber}`}
                  >
                    {lap.lapNumber}
                  </span>
                  <span 
                    className="font-mono text-sm" 
                    data-testid={`lap-time-${lap.lapNumber}`}
                  >
                    {formatTime(lap.timeMs)}
                  </span>
                </div>
                <span
                  className={`font-mono text-sm font-medium ${
                    isBest ? 'text-primary' : 'text-accent'
                  }`}
                  data-testid={`lap-delta-${lap.lapNumber}`}
                >
                  {delta}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
