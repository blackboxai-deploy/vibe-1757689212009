/**
 * Calculation utilities for the courier service platform
 * Handles distance calculations, travel time, and delivery cost estimations
 */

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface DeliveryCalculation {
  distance: number; // in kilometers
  travelTime: number; // in minutes
  cost: number; // in euros
}

/**
 * Calculate the distance between two coordinates using the Haversine formula
 * @param coord1 First coordinate point
 * @param coord2 Second coordinate point
 * @returns Distance in kilometers
 */
export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  try {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRadians(coord2.lat - coord1.lat);
    const dLng = toRadians(coord2.lng - coord1.lng);
    
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRadians(coord1.lat)) * Math.cos(toRadians(coord2.lat)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return Math.round(distance * 100) / 100; // Round to 2 decimal places
  } catch (error) {
    console.error('Error calculating distance:', error);
    return 0;
  }
}

/**
 * Convert degrees to radians
 * @param degrees Angle in degrees
 * @returns Angle in radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate estimated travel time based on distance
 * @param distance Distance in kilometers
 * @param averageSpeed Average speed in km/h (default: 60 km/h)
 * @returns Travel time in minutes
 */
export function calculateTravelTime(distance: number, averageSpeed: number = 60): number {
  try {
    if (distance <= 0) return 0;
    
    const timeInHours = distance / averageSpeed;
    const timeInMinutes = timeInHours * 60;
    
    return Math.round(timeInMinutes);
  } catch (error) {
    console.error('Error calculating travel time:', error);
    return 0;
  }
}

/**
 * Calculate delivery cost based on distance and package weight
 * @param distance Distance in kilometers
 * @param weight Package weight in kg
 * @returns Cost in euros
 */
export function calculateDeliveryCost(distance: number, weight: number = 1): number {
  try {
    if (distance <= 0) return 0;
    
    // Base cost structure
    const baseCost = 2.50; // Base fee in euros
    const costPerKm = 0.35; // Cost per kilometer
    const weightMultiplier = weight > 5 ? 1.2 : 1.0; // 20% extra for heavy packages
    
    // Calculate distance-based cost
    const distanceCost = distance * costPerKm;
    
    // Total cost with weight consideration
    const totalCost = (baseCost + distanceCost) * weightMultiplier;
    
    return Math.round(totalCost * 100) / 100; // Round to 2 decimal places
  } catch (error) {
    console.error('Error calculating delivery cost:', error);
    return 0;
  }
}

/**
 * Calculate all delivery metrics at once
 * @param pickup Pickup coordinates
 * @param dropoff Drop-off coordinates
 * @param weight Package weight in kg
 * @param averageSpeed Average travel speed in km/h
 * @returns Complete delivery calculation
 */
export function calculateDeliveryMetrics(
  pickup: Coordinates,
  dropoff: Coordinates,
  weight: number = 1,
  averageSpeed: number = 60
): DeliveryCalculation {
  try {
    const distance = calculateDistance(pickup, dropoff);
    const travelTime = calculateTravelTime(distance, averageSpeed);
    const cost = calculateDeliveryCost(distance, weight);
    
    return {
      distance,
      travelTime,
      cost
    };
  } catch (error) {
    console.error('Error calculating delivery metrics:', error);
    return {
      distance: 0,
      travelTime: 0,
      cost: 0
    };
  }
}

/**
 * Validate coordinates
 * @param coord Coordinates to validate
 * @returns True if coordinates are valid
 */
export function validateCoordinates(coord: Coordinates): boolean {
  return (
    typeof coord.lat === 'number' &&
    typeof coord.lng === 'number' &&
    coord.lat >= -90 &&
    coord.lat <= 90 &&
    coord.lng >= -180 &&
    coord.lng <= 180 &&
    !isNaN(coord.lat) &&
    !isNaN(coord.lng)
  );
}

/**
 * Format distance for display
 * @param distance Distance in kilometers
 * @returns Formatted distance string
 */
export function formatDistance(distance: number): string {
  if (distance < 1) {
    return `${Math.round(distance * 1000)}m`;
  }
  return `${distance}km`;
}

/**
 * Format travel time for display
 * @param minutes Time in minutes
 * @returns Formatted time string
 */
export function formatTravelTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}min`;
}

/**
 * Format cost for display
 * @param cost Cost in euros
 * @returns Formatted cost string
 */
export function formatCost(cost: number): string {
  return `€${cost.toFixed(2)}`;
}
