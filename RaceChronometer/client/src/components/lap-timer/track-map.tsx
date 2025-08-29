import { useEffect, useRef } from 'react';
import { Map } from 'lucide-react';
import type { GPSPosition, StartFinishLine } from '@/types/lap-timer';

interface TrackMapProps {
  gpsPosition?: GPSPosition;
  startFinishLine: StartFinishLine;
}

export function TrackMap({ gpsPosition, startFinishLine }: TrackMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const gpsMarkerRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Import Leaflet dynamically
    const initMap = async () => {
      // @ts-ignore - Leaflet is loaded via CDN
      if (typeof window === 'undefined' || !(window as any).L) {
        console.warn('Leaflet not loaded');
        return;
      }

      // @ts-ignore
      const L = (window as any).L;

      // Initialize map
      leafletMapRef.current = L.map(mapRef.current).setView(
        [startFinishLine.center.lat, startFinishLine.center.lon],
        16
      );

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(leafletMapRef.current);

      // Add start/finish line
      L.polyline([
        [startFinishLine.pointA.lat, startFinishLine.pointA.lon],
        [startFinishLine.pointB.lat, startFinishLine.pointB.lon]
      ], {
        color: '#10B981',
        weight: 4,
        opacity: 0.8
      }).addTo(leafletMapRef.current);

      // Add GPS marker
      if (gpsPosition) {
        gpsMarkerRef.current = L.circleMarker(
          [gpsPosition.latitude, gpsPosition.longitude],
          {
            color: '#3B82F6',
            fillColor: '#3B82F6',
            fillOpacity: 0.8,
            radius: 8
          }
        ).addTo(leafletMapRef.current);
      }
    };

    // Add script tag if Leaflet not loaded
    if (typeof window !== 'undefined' && !(window as any).L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = initMap;
      document.head.appendChild(script);

      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    } else {
      initMap();
    }

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
      }
    };
  }, [startFinishLine]);

  // Update GPS position
  useEffect(() => {
    if (gpsMarkerRef.current && gpsPosition && leafletMapRef.current) {
      // @ts-ignore
      const L = (window as any).L;
      if (L) {
        gpsMarkerRef.current.setLatLng([gpsPosition.latitude, gpsPosition.longitude]);
      }
    }
  }, [gpsPosition]);

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="p-4 border-b border-border">
        <h3 className="text-lg font-semibold">Track View</h3>
        <p className="text-sm text-muted-foreground">GPS position and start/finish line</p>
      </div>
      <div className="relative">
        <div 
          ref={mapRef} 
          className="h-64 w-full" 
          data-testid="track-map"
        />
        {!gpsPosition && (
          <div className="absolute inset-0 bg-card/20 flex items-center justify-center">
            <div className="text-center space-y-2">
              <Map className="w-12 h-12 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Waiting for GPS position...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
