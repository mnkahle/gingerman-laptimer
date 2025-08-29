import { useState } from 'react';
import { ChevronDown, Satellite } from 'lucide-react';
import type { GPSPosition, StartFinishLine } from '@/types/lap-timer';
import { calculateDistance, gpsToLocalMeters, getSideOfLine } from '@/lib/gps-math';

interface GPSDebugInfoProps {
  gpsPosition?: GPSPosition;
  startFinishLine: StartFinishLine;
}

export function GPSDebugInfo({ gpsPosition, startFinishLine }: GPSDebugInfoProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getDebugInfo = () => {
    if (!gpsPosition) {
      return {
        latitude: '--',
        longitude: '--',
        accuracy: '--',
        distanceToSF: '--',
        currentSide: 'unknown'
      };
    }

    // Calculate distance to start/finish line center
    const distanceToSF = calculateDistance(
      { lat: gpsPosition.latitude, lon: gpsPosition.longitude },
      startFinishLine.center
    );

    // Calculate current side
    const currentLocal = gpsToLocalMeters(
      { lat: gpsPosition.latitude, lon: gpsPosition.longitude },
      startFinishLine.center
    );
    
    const lineStartLocal = gpsToLocalMeters(startFinishLine.pointA, startFinishLine.center);
    const lineEndLocal = gpsToLocalMeters(startFinishLine.pointB, startFinishLine.center);
    
    const currentSide = getSideOfLine(currentLocal, lineStartLocal, lineEndLocal);

    return {
      latitude: gpsPosition.latitude.toFixed(6),
      longitude: gpsPosition.longitude.toFixed(6),
      accuracy: `${gpsPosition.accuracy.toFixed(1)}m`,
      distanceToSF: `${distanceToSF.toFixed(1)}m`,
      currentSide: currentSide
    };
  };

  const debugInfo = getDebugInfo();

  return (
    <div className="bg-card border border-border rounded-lg">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-3 flex items-center justify-between text-left hover:bg-muted/20 transition-colors"
        data-testid="button-toggle-debug"
      >
        <span className="text-sm font-medium flex items-center gap-2">
          <Satellite className="w-4 h-4" />
          GPS Debug Info
        </span>
        <ChevronDown 
          className={`w-4 h-4 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
        />
      </button>

      {isExpanded && (
        <div className="border-t border-border p-3 space-y-2 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Latitude:</span>
            <span data-testid="debug-latitude">{debugInfo.latitude}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Longitude:</span>
            <span data-testid="debug-longitude">{debugInfo.longitude}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Accuracy:</span>
            <span data-testid="debug-accuracy">{debugInfo.accuracy}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Distance to S/F:</span>
            <span data-testid="debug-distance">{debugInfo.distanceToSF}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Current Side:</span>
            <span data-testid="debug-side">{debugInfo.currentSide}</span>
          </div>
        </div>
      )}
    </div>
  );
}
