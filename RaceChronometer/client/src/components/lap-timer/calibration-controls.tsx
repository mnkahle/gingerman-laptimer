import { useState } from 'react';
import { ChevronDown, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { LapTimerSettings } from '@/types/lap-timer';
import { createGingermanStartFinishLine } from '@/lib/gps-math';

interface CalibrationControlsProps {
  settings: LapTimerSettings;
  onUpdateSettings: (newSettings: Partial<LapTimerSettings>) => void;
  currentPosition?: { lat: number; lon: number };
}

export function CalibrationControls({ 
  settings, 
  onUpdateSettings, 
  currentPosition 
}: CalibrationControlsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [presetStatus, setPresetStatus] = useState<string>('');

  const handleGateWidthChange = (value: string) => {
    const width = parseInt(value);
    if (!isNaN(width) && width >= 10 && width <= 100) {
      onUpdateSettings({ gateWidthMeters: width });
    }
  };

  const handleMinLapTimeChange = (value: string) => {
    const time = parseInt(value);
    if (!isNaN(time) && time >= 30 && time <= 300) {
      onUpdateSettings({ minLapTimeSeconds: time });
    }
  };

  const loadGingermanPreset = () => {
    const gingermanSF = createGingermanStartFinishLine();
    onUpdateSettings({ startFinishLine: gingermanSF });
    setPresetStatus(
      `Gingerman preset loaded: A(${gingermanSF.pointA.lat.toFixed(5)}, ${gingermanSF.pointA.lon.toFixed(5)}) ` +
      `B(${gingermanSF.pointB.lat.toFixed(5)}, ${gingermanSF.pointB.lon.toFixed(5)})`
    );
  };

  const setPointA = () => {
    if (!currentPosition) {
      setPresetStatus('No GPS position available');
      return;
    }
    
    const newSF = {
      ...settings.startFinishLine,
      pointA: { lat: currentPosition.lat, lon: currentPosition.lon }
    };
    onUpdateSettings({ startFinishLine: newSF });
    setPresetStatus(`Point A set to current position: ${currentPosition.lat.toFixed(5)}, ${currentPosition.lon.toFixed(5)}`);
  };

  const setPointB = () => {
    if (!currentPosition) {
      setPresetStatus('No GPS position available');
      return;
    }
    
    const newSF = {
      ...settings.startFinishLine,
      pointB: { lat: currentPosition.lat, lon: currentPosition.lon }
    };
    onUpdateSettings({ startFinishLine: newSF });
    setPresetStatus(`Point B set to current position: ${currentPosition.lat.toFixed(5)}, ${currentPosition.lon.toFixed(5)}`);
  };

  return (
    <div className="bg-card border border-border rounded-lg">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-muted/20 transition-colors"
        data-testid="button-toggle-calibration"
      >
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Calibration
          </h3>
          <p className="text-sm text-muted-foreground">Configure lap detection settings</p>
        </div>
        <ChevronDown 
          className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
        />
      </button>

      {isExpanded && (
        <div className="border-t border-border p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="gateWidth" className="text-sm font-medium">
                Gate Width (m)
              </Label>
              <Input
                id="gateWidth"
                type="number"
                value={settings.gateWidthMeters}
                onChange={(e) => handleGateWidthChange(e.target.value)}
                min="10"
                max="100"
                step="1"
                className="mt-1 font-mono"
                data-testid="input-gate-width"
              />
            </div>
            <div>
              <Label htmlFor="minLapTime" className="text-sm font-medium">
                Min Lap (s)
              </Label>
              <Input
                id="minLapTime"
                type="number"
                value={settings.minLapTimeSeconds}
                onChange={(e) => handleMinLapTimeChange(e.target.value)}
                min="30"
                max="300"
                step="5"
                className="mt-1 font-mono"
                data-testid="input-min-lap-time"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Button
              onClick={loadGingermanPreset}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
              data-testid="button-gingerman-preset"
            >
              Load Gingerman S/F Preset
            </Button>
            {presetStatus && (
              <div 
                className="text-xs text-muted-foreground text-center p-2 bg-muted/20 rounded"
                data-testid="text-preset-status"
              >
                {presetStatus}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={setPointA}
              variant="secondary"
              size="sm"
              disabled={!currentPosition}
              data-testid="button-set-point-a"
            >
              Set S/F A
            </Button>
            <Button
              onClick={setPointB}
              variant="secondary"
              size="sm"
              disabled={!currentPosition}
              data-testid="button-set-point-b"
            >
              Set S/F B
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
