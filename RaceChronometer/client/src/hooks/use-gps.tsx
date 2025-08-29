import { useState, useEffect, useCallback, useRef } from 'react';
import type { GPSPosition } from '@/types/lap-timer';

interface UseGPSOptions {
  enableHighAccuracy?: boolean;
  maximumAge?: number;
  timeout?: number;
  onError?: (error: GeolocationPositionError) => void;
}

interface UseGPSResult {
  position: GPSPosition | null;
  error: string | null;
  isSupported: boolean;
  isTracking: boolean;
  accuracy: number | null;
  startTracking: () => void;
  stopTracking: () => void;
}

export function useGPS(options: UseGPSOptions = {}): UseGPSResult {
  const {
    enableHighAccuracy = true,
    maximumAge = 250,
    timeout = 5000,
    onError
  } = options;

  const [position, setPosition] = useState<GPSPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const isSupported = 'geolocation' in navigator;

  const handleSuccess = useCallback((pos: GeolocationPosition) => {
    const gpsPosition: GPSPosition = {
      latitude: pos.coords.latitude,
      longitude: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      speed: pos.coords.speed || undefined,
      timestamp: pos.timestamp
    };

    setPosition(gpsPosition);
    setError(null);
  }, []);

  const handleError = useCallback((err: GeolocationPositionError) => {
    let errorMessage = 'GPS error occurred';
    
    switch (err.code) {
      case err.PERMISSION_DENIED:
        errorMessage = 'GPS permission denied. Please allow location access and reload.';
        break;
      case err.POSITION_UNAVAILABLE:
        errorMessage = 'GPS position unavailable. Check your device GPS settings.';
        break;
      case err.TIMEOUT:
        errorMessage = 'GPS request timed out. Trying again...';
        break;
      default:
        errorMessage = `GPS error: ${err.message}`;
    }

    setError(errorMessage);
    onError?.(err);
  }, [onError]);

  const startTracking = useCallback(() => {
    if (!isSupported) {
      setError('Geolocation is not supported by this device');
      return;
    }

    if (watchIdRef.current !== null) {
      stopTracking();
    }

    setIsTracking(true);
    setError(null);

    const watchOptions: PositionOptions = {
      enableHighAccuracy,
      maximumAge,
      timeout
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      handleSuccess,
      handleError,
      watchOptions
    );
  }, [isSupported, enableHighAccuracy, maximumAge, timeout, handleSuccess, handleError]);

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopTracking();
    };
  }, [stopTracking]);

  return {
    position,
    error,
    isSupported,
    isTracking,
    accuracy: position?.accuracy || null,
    startTracking,
    stopTracking
  };
}
