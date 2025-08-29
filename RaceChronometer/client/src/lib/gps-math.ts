import type { GPSPosition, StartFinishLine } from '@/types/lap-timer';

// Gingerman Raceway constants
export const GINGERMAN_CENTER = { lat: 42.40802332308087, lon: -86.14049235145103 };
export const HALF_LINE_METERS = 12.192; // 40 ft

// Meters per degree at different latitudes
const METERS_PER_DEGREE_LAT = 111320;
const getMetersPerDegreeLon = (latitude: number) => METERS_PER_DEGREE_LAT * Math.cos((latitude * Math.PI) / 180);

export function createStartFinishLine(center: { lat: number; lon: number }): StartFinishLine {
  const metersPerDegreeLon = getMetersPerDegreeLon(center.lat);
  const deltaLon = HALF_LINE_METERS / metersPerDegreeLon;

  return {
    center,
    pointA: { lat: center.lat, lon: center.lon - deltaLon },
    pointB: { lat: center.lat, lon: center.lon + deltaLon }
  };
}

export function createGingermanStartFinishLine(): StartFinishLine {
  return createStartFinishLine(GINGERMAN_CENTER);
}

// Convert GPS coordinates to local meters using equirectangular projection
export function gpsToLocalMeters(
  gps: { lat: number; lon: number },
  origin: { lat: number; lon: number }
): { x: number; y: number } {
  const metersPerDegreeLon = getMetersPerDegreeLon(origin.lat);
  
  const deltaLat = gps.lat - origin.lat;
  const deltaLon = gps.lon - origin.lon;
  
  return {
    x: deltaLon * metersPerDegreeLon,
    y: deltaLat * METERS_PER_DEGREE_LAT
  };
}

// Calculate distance between two GPS coordinates in meters
export function calculateDistance(
  point1: { lat: number; lon: number },
  point2: { lat: number; lon: number }
): number {
  const R = 6371000; // Earth's radius in meters
  const lat1Rad = (point1.lat * Math.PI) / 180;
  const lat2Rad = (point2.lat * Math.PI) / 180;
  const deltaLatRad = ((point2.lat - point1.lat) * Math.PI) / 180;
  const deltaLonRad = ((point2.lon - point1.lon) * Math.PI) / 180;

  const a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) *
    Math.sin(deltaLonRad / 2) * Math.sin(deltaLonRad / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// Calculate distance from point to line segment
export function distanceToLineSegment(
  point: { x: number; y: number },
  lineStart: { x: number; y: number },
  lineEnd: { x: number; y: number }
): number {
  const A = point.x - lineStart.x;
  const B = point.y - lineStart.y;
  const C = lineEnd.x - lineStart.x;
  const D = lineEnd.y - lineStart.y;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  
  if (lenSq === 0) {
    return Math.sqrt(A * A + B * B);
  }

  const param = dot / lenSq;

  let xx, yy;
  if (param < 0) {
    xx = lineStart.x;
    yy = lineStart.y;
  } else if (param > 1) {
    xx = lineEnd.x;
    yy = lineEnd.y;
  } else {
    xx = lineStart.x + param * C;
    yy = lineStart.y + param * D;
  }

  const dx = point.x - xx;
  const dy = point.y - yy;
  return Math.sqrt(dx * dx + dy * dy);
}

// Determine which side of the line a point is on using cross product
export function getSideOfLine(
  point: { x: number; y: number },
  lineStart: { x: number; y: number },
  lineEnd: { x: number; y: number }
): 'north' | 'south' {
  // Vector from lineStart to lineEnd
  const lineVector = { x: lineEnd.x - lineStart.x, y: lineEnd.y - lineStart.y };
  // Vector from lineStart to point
  const pointVector = { x: point.x - lineStart.x, y: point.y - lineStart.y };
  
  // Cross product (2D): lineVector × pointVector
  const crossProduct = lineVector.x * pointVector.y - lineVector.y * pointVector.x;
  
  // Since our line runs east-west, positive cross product means north of line
  return crossProduct > 0 ? 'north' : 'south';
}
