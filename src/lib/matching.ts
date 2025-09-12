/**
 * Smart matching logic for the courier service platform
 * Handles matching senders with travelers going the same route
 */

import { Coordinates, calculateDistance, calculateDeliveryMetrics } from './calc';

export interface SenderRequest {
  id: string;
  senderName: string;
  pickup: Coordinates;
  dropoff: Coordinates;
  packageWeight: number;
  packageDescription: string;
  requestTime: Date;
  preferredDeliveryTime?: Date;
  maxCost?: number;
}

export interface TravelerTrip {
  id: string;
  travelerName: string;
  travelerRating: number;
  startLocation: Coordinates;
  endLocation: Coordinates;
  departureTime: Date;
  arrivalTime: Date;
  availableCapacity: number; // in kg
  pricePerKm: number;
  route?: Coordinates[]; // Optional route points
  isActive: boolean;
}

export interface MatchResult {
  traveler: TravelerTrip;
  compatibility: number; // 0-100 score
  pickupDetour: number; // km detour for pickup
  dropoffDetour: number; // km detour for dropoff
  estimatedCost: number;
  estimatedDeliveryTime: Date;
  totalDistance: number;
}

export interface MatchingOptions {
  maxDetourKm?: number;
  maxCostDifference?: number;
  timeWindowHours?: number;
  minRating?: number;
}

/**
 * Find matching travelers for a sender request
 * @param senderRequest The package delivery request
 * @param availableTrips List of available traveler trips
 * @param options Matching criteria options
 * @returns Array of potential matches sorted by compatibility
 */
export function matchCourier(
  senderRequest: SenderRequest,
  availableTrips: TravelerTrip[] = [],
  options: MatchingOptions = {}
): MatchResult[] {
  try {
    const {
      maxDetourKm = 15,
      maxCostDifference = 10,
      timeWindowHours = 6,
      minRating = 3.0
    } = options;

    // Filter trips that are active and meet basic criteria
    const eligibleTrips = availableTrips.filter(trip => {
      return (
        trip.isActive &&
        trip.travelerRating >= minRating &&
        trip.availableCapacity >= senderRequest.packageWeight &&
        isSameDayDelivery(trip.departureTime, senderRequest.requestTime, timeWindowHours)
      );
    });

    // Calculate matches for each eligible trip
    const matches: MatchResult[] = [];

    for (const trip of eligibleTrips) {
      const matchResult = calculateMatch(senderRequest, trip, maxDetourKm, maxCostDifference);
      
      if (matchResult && matchResult.compatibility > 0) {
        matches.push(matchResult);
      }
    }

    // Sort by compatibility score (highest first)
    return matches.sort((a, b) => b.compatibility - a.compatibility);

  } catch (error) {
    console.error('Error in matchCourier:', error);
    return [];
  }
}

/**
 * Calculate match compatibility between sender and traveler
 * @param sender Sender request
 * @param traveler Traveler trip
 * @param maxDetourKm Maximum allowed detour
 * @param maxCostDifference Maximum cost difference tolerance
 * @returns Match result or null if incompatible
 */
function calculateMatch(
  sender: SenderRequest,
  traveler: TravelerTrip,
  maxDetourKm: number,
  maxCostDifference: number
): MatchResult | null {
  try {
    // Calculate distances
    const originalDistance = calculateDistance(traveler.startLocation, traveler.endLocation);
    
    // Calculate detours for pickup and dropoff
    const pickupDetour = Math.min(
      calculateDistance(traveler.startLocation, sender.pickup),
      calculateDistance(traveler.endLocation, sender.pickup)
    );
    
    const dropoffDetour = Math.min(
      calculateDistance(traveler.startLocation, sender.dropoff),
      calculateDistance(traveler.endLocation, sender.dropoff)
    );

    // Check if detours are within acceptable range
    if (pickupDetour > maxDetourKm || dropoffDetour > maxDetourKm) {
      return null;
    }

    // Calculate total distance with detours
    const totalDistance = originalDistance + pickupDetour + dropoffDetour;
    
    // Calculate estimated cost
    const estimatedCost = totalDistance * traveler.pricePerKm;
    
    // Check cost compatibility
    if (sender.maxCost && Math.abs(estimatedCost - sender.maxCost) > maxCostDifference) {
      return null;
    }

    // Calculate estimated delivery time
    const deliveryMetrics = calculateDeliveryMetrics(sender.pickup, sender.dropoff, sender.packageWeight);
    const estimatedDeliveryTime = new Date(
      traveler.departureTime.getTime() + deliveryMetrics.travelTime * 60000
    );

    // Calculate compatibility score (0-100)
    const compatibility = calculateCompatibilityScore(
      sender,
      traveler,
      pickupDetour,
      dropoffDetour,
      estimatedCost
    );

    return {
      traveler,
      compatibility,
      pickupDetour,
      dropoffDetour,
      estimatedCost,
      estimatedDeliveryTime,
      totalDistance
    };

  } catch (error) {
    console.error('Error calculating match:', error);
    return null;
  }
}

/**
 * Calculate compatibility score based on various factors
 * @param sender Sender request
 * @param traveler Traveler trip
 * @param pickupDetour Pickup detour distance
 * @param dropoffDetour Dropoff detour distance
 * @param estimatedCost Estimated delivery cost
 * @returns Compatibility score (0-100)
 */
function calculateCompatibilityScore(
  sender: SenderRequest,
  traveler: TravelerTrip,
  pickupDetour: number,
  dropoffDetour: number,
  estimatedCost: number
): number {
  try {
    let score = 100;

    // Deduct points for detours (more detour = lower score)
    const detourPenalty = (pickupDetour + dropoffDetour) * 2;
    score -= detourPenalty;

    // Bonus for high traveler rating
    const ratingBonus = (traveler.travelerRating - 3) * 10;
    score += ratingBonus;

    // Deduct points if cost is higher than preferred
    if (sender.maxCost && estimatedCost > sender.maxCost) {
      const costPenalty = ((estimatedCost - sender.maxCost) / sender.maxCost) * 20;
      score -= costPenalty;
    }

    // Time compatibility bonus
    if (sender.preferredDeliveryTime) {
      const timeDifference = Math.abs(
        traveler.arrivalTime.getTime() - sender.preferredDeliveryTime.getTime()
      );
      const hoursDifference = timeDifference / (1000 * 60 * 60);
      
      if (hoursDifference <= 2) {
        score += 15; // Bonus for good time match
      } else if (hoursDifference > 6) {
        score -= 10; // Penalty for poor time match
      }
    }

    // Capacity utilization bonus
    const capacityUtilization = sender.packageWeight / traveler.availableCapacity;
    if (capacityUtilization > 0.7) {
      score += 5; // Bonus for good capacity utilization
    }

    // Ensure score is within bounds
    return Math.max(0, Math.min(100, Math.round(score)));

  } catch (error) {
    console.error('Error calculating compatibility score:', error);
    return 0;
  }
}

/**
 * Check if delivery can be completed on the same day
 * @param tripDeparture Traveler departure time
 * @param requestTime Sender request time
 * @param timeWindowHours Time window in hours
 * @returns True if same-day delivery is possible
 */
function isSameDayDelivery(
  tripDeparture: Date,
  requestTime: Date,
  timeWindowHours: number
): boolean {
  try {
    const timeDifference = tripDeparture.getTime() - requestTime.getTime();
    const hoursDifference = timeDifference / (1000 * 60 * 60);
    
    // Trip should be within the time window and on the same day
    return (
      hoursDifference >= 0 && // Trip is in the future
      hoursDifference <= timeWindowHours && // Within time window
      tripDeparture.toDateString() === requestTime.toDateString() // Same day
    );
  } catch (error) {
    console.error('Error checking same-day delivery:', error);
    return false;
  }
}

/**
 * Get mock traveler trips for testing
 * @returns Array of sample traveler trips
 */
export function getMockTravelerTrips(): TravelerTrip[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  return [
    {
      id: 'trip-1',
      travelerName: 'Emma van der Berg',
      travelerRating: 4.8,
      startLocation: { lat: 52.3676, lng: 4.9041 }, // Amsterdam
      endLocation: { lat: 51.9225, lng: 4.4792 }, // Rotterdam
      departureTime: new Date(today.getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
      arrivalTime: new Date(today.getTime() + 3 * 60 * 60 * 1000), // 3 hours from now
      availableCapacity: 10,
      pricePerKm: 0.30,
      isActive: true
    },
    {
      id: 'trip-2',
      travelerName: 'Lars Janssen',
      travelerRating: 4.5,
      startLocation: { lat: 52.0907, lng: 5.1214 }, // Utrecht
      endLocation: { lat: 52.3676, lng: 4.9041 }, // Amsterdam
      departureTime: new Date(today.getTime() + 1 * 60 * 60 * 1000), // 1 hour from now
      arrivalTime: new Date(today.getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
      availableCapacity: 5,
      pricePerKm: 0.35,
      isActive: true
    },
    {
      id: 'trip-3',
      travelerName: 'Sophie de Wit',
      travelerRating: 4.9,
      startLocation: { lat: 51.9225, lng: 4.4792 }, // Rotterdam
      endLocation: { lat: 51.4416, lng: 5.4697 }, // Eindhoven
      departureTime: new Date(today.getTime() + 4 * 60 * 60 * 1000), // 4 hours from now
      arrivalTime: new Date(today.getTime() + 5.5 * 60 * 60 * 1000), // 5.5 hours from now
      availableCapacity: 15,
      pricePerKm: 0.25,
      isActive: true
    }
  ];
}

/**
 * Create a sample sender request for testing
 * @returns Sample sender request
 */
export function createSampleSenderRequest(): SenderRequest {
  return {
    id: 'request-1',
    senderName: 'John Doe',
    pickup: { lat: 52.3676, lng: 4.9041 }, // Amsterdam
    dropoff: { lat: 51.9225, lng: 4.4792 }, // Rotterdam
    packageWeight: 2,
    packageDescription: 'Small electronics package',
    requestTime: new Date(),
    maxCost: 15
  };
}
