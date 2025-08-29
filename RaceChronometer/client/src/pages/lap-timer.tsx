import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { TimerDisplay } from '@/components/lap-timer/timer-display';
import { StatusIndicators } from '@/components/lap-timer/status-indicators';
import { LapStatistics } from '@/components/lap-timer/lap-statistics';
import { SessionControls } from '@/components/lap-timer/session-controls';
import { TrackMap } from '@/components/lap-timer/track-map';
import { CalibrationControls } from '@/components/lap-timer/calibration-controls';
import { LapList } from '@/components/lap-timer/lap-list';
import { GPSDebugInfo } from '@/components/lap-timer/gps-debug-info';
import { useGPS } from '@/hooks/use-gps';
import { useLapTimer } from '@/hooks/use-lap-timer';
import { useWakeLock } from '@/hooks/use-wake-lock';

export default function LapTimer() {
  const [batteryLevel, setBatteryLevel] = useState<number | undefined>();
  const [bannerMessage, setBannerMessage] = useState<string>('');
  const [bannerType, setBannerType] = useState<'error' | 'success' | ''>('');

  const { 
    position, 
    error: gpsError, 
    isSupported: gpsSupported, 
    startTracking, 
    stopTracking,
    isTracking 
  } = useGPS({
    enableHighAccuracy: true,
    maximumAge: 250,
    timeout: 5000,
    onError: (error) => {
      let message = 'GPS error occurred';
      switch (error.code) {
        case error.PERMISSION_DENIED:
          message = 'GPS permission denied. Please allow location access and reload.';
          break;
        case error.POSITION_UNAVAILABLE:
          message = 'GPS position unavailable. Check your device GPS settings.';
          break;
        case error.TIMEOUT:
          message = 'GPS request timed out. Trying again...';
          break;
      }
      setBannerMessage(message);
      setBannerType('error');
    }
  });

  const { 
    isRunning,
    elapsedTime,
    laps,
    bestLapTime,
    averageLapTime,
    lastLapTime,
    settings,
    start,
    stop,
    reset,
    updateSettings,
    processGPSUpdate
  } = useLapTimer();

  const { isActive: wakeLockActive, request: requestWakeLock, release: releaseWakeLock } = useWakeLock();

  // Handle GPS updates
  useEffect(() => {
    if (position && isRunning) {
      processGPSUpdate(position);
    }
  }, [position, isRunning, processGPSUpdate]);

  // Handle session start/stop
  const handleStart = () => {
    if (!gpsSupported) {
      setBannerMessage('GPS is not supported on this device');
      setBannerType('error');
      return;
    }

    if (!position) {
      setBannerMessage('Waiting for GPS position...');
      setBannerType('error');
      return;
    }

    start();
    startTracking();
    requestWakeLock();
    setBannerMessage('Session started - GPS tracking active');
    setBannerType('success');
  };

  const handleStop = () => {
    stop();
    releaseWakeLock();
    setBannerMessage('Session stopped');
    setBannerType('success');
  };

  const handleReset = () => {
    reset();
    setBannerMessage('Session reset');
    setBannerType('success');
  };

  // Get battery level
  useEffect(() => {
    const getBatteryInfo = async () => {
      if ('getBattery' in navigator) {
        try {
          const battery = await (navigator as any).getBattery();
          setBatteryLevel(battery.level);
          
          battery.addEventListener('levelchange', () => {
            setBatteryLevel(battery.level);
          });
        } catch (err) {
          console.warn('Battery API not supported');
        }
      }
    };

    getBatteryInfo();
  }, []);

  // Start GPS tracking on mount
  useEffect(() => {
    if (gpsSupported) {
      startTracking();
    } else {
      setBannerMessage('GPS is not supported on this device');
      setBannerType('error');
    }

    return () => {
      stopTracking();
    };
  }, [gpsSupported, startTracking, stopTracking]);

  // Clear success banners after 3 seconds
  useEffect(() => {
    if (bannerType === 'success') {
      const timer = setTimeout(() => {
        setBannerMessage('');
        setBannerType('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [bannerType]);

  return (
    <div className="container mx-auto max-w-lg px-4 py-6 space-y-6">
      {/* Banner */}
      {bannerMessage && (
        <div 
          className={`p-4 rounded-lg ${
            bannerType === 'error' ? 'error-banner' : 'success-banner'
          }`}
          data-testid="banner"
        >
          <div className="flex items-center gap-3">
            {bannerType === 'error' ? (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span data-testid="banner-text">{bannerMessage}</span>
          </div>
        </div>
      )}

      {/* Timer Display */}
      <TimerDisplay elapsedTime={elapsedTime} isRunning={isRunning} />

      {/* Status Pills */}
      <StatusIndicators 
        gpsSpeed={position?.speed} 
        wakeLockActive={wakeLockActive} 
        batteryLevel={batteryLevel} 
      />

      {/* Statistics */}
      <LapStatistics 
        bestLapTime={bestLapTime}
        averageLapTime={averageLapTime}
        lastLapTime={lastLapTime}
      />

      {/* Controls */}
      <SessionControls
        isRunning={isRunning}
        onStart={handleStart}
        onStop={handleStop}
        onReset={handleReset}
      />

      {/* Track Map */}
      <TrackMap 
        gpsPosition={position || undefined} 
        startFinishLine={settings.startFinishLine} 
      />

      {/* Calibration */}
      <CalibrationControls
        settings={settings}
        onUpdateSettings={updateSettings}
        currentPosition={position ? { lat: position.latitude, lon: position.longitude } : undefined}
      />

      {/* Lap List */}
      <LapList laps={laps} bestLapTime={bestLapTime} />

      {/* GPS Debug */}
      <GPSDebugInfo 
        gpsPosition={position || undefined} 
        startFinishLine={settings.startFinishLine} 
      />
    </div>
  );
}
