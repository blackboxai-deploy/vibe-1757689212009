import { NextRequest, NextResponse } from 'next/server';
import { matchCourier, getMockTravelerTrips, type SenderRequest, type MatchingOptions } from '@/lib/matching';
import { type Coordinates } from '@/lib/calc';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate required fields
    const {
      senderName,
      pickup,
      dropoff,
      packageWeight,
      packageDescription,
      maxCost,
      preferredDeliveryTime,
      maxDetourKm,
      timeWindowHours,
      minRating
    } = body;

    // Input validation
    if (!senderName || !pickup || !dropoff || !packageWeight || !packageDescription) {
      return NextResponse.json(
        { 
          error: 'Missing required fields',
          details: 'senderName, pickup, dropoff, packageWeight, and packageDescription are required'
        },
        { status: 400 }
      );
    }

    // Validate coordinates
    if (!isValidCoordinates(pickup) || !isValidCoordinates(dropoff)) {
      return NextResponse.json(
        { 
          error: 'Invalid coordinates',
          details: 'Pickup and dropoff must have valid lat/lng coordinates'
        },
        { status: 400 }
      );
    }

    // Validate package weight
    if (packageWeight <= 0 || packageWeight > 50) {
      return NextResponse.json(
        { 
          error: 'Invalid package weight',
          details: 'Package weight must be between 0.1 and 50 kg'
        },
        { status: 400 }
      );
    }

    // Create sender request object
    const senderRequest: SenderRequest = {
      id: generateRequestId(),
      senderName: senderName.trim(),
      pickup,
      dropoff,
      packageWeight: Number(packageWeight),
      packageDescription: packageDescription.trim(),
      requestTime: new Date(),
      preferredDeliveryTime: preferredDeliveryTime ? new Date(preferredDeliveryTime) : undefined,
      maxCost: maxCost ? Number(maxCost) : undefined
    };

    // Create matching options
    const options: MatchingOptions = {
      maxDetourKm: maxDetourKm ? Number(maxDetourKm) : 15,
      timeWindowHours: timeWindowHours ? Number(timeWindowHours) : 6,
      minRating: minRating ? Number(minRating) : 3.0
    };

    // Get available traveler trips (in a real app, this would come from a database)
    const availableTrips = getMockTravelerTrips();

    // Find matches
    const matches = matchCourier(senderRequest, availableTrips, options);

    // Format response
    const response = {
      success: true,
      requestId: senderRequest.id,
      matches: matches.map(match => ({
        matchId: `match-${senderRequest.id}-${match.traveler.id}`,
        traveler: {
          id: match.traveler.id,
          name: match.traveler.travelerName,
          rating: match.traveler.travelerRating,
          availableCapacity: match.traveler.availableCapacity,
          departureTime: match.traveler.departureTime.toISOString(),
          arrivalTime: match.traveler.arrivalTime.toISOString()
        },
        compatibility: match.compatibility,
        delivery: {
          pickupDetour: match.pickupDetour,
          dropoffDetour: match.dropoffDetour,
          estimatedCost: match.estimatedCost,
          estimatedDeliveryTime: match.estimatedDeliveryTime.toISOString(),
          totalDistance: match.totalDistance
        }
      })),
      searchCriteria: {
        maxDetourKm: options.maxDetourKm,
        timeWindowHours: options.timeWindowHours,
        minRating: options.minRating
      },
      searchTime: new Date().toISOString(),
      totalMatches: matches.length
    };

    // Add analytics/logging here if needed
    console.log(`Match request processed: ${matches.length} matches found for ${senderName}`);

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    console.error('Error processing match request:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: 'Failed to process matching request. Please try again.'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Provide API information
  return NextResponse.json({
    endpoint: '/api/match',
    method: 'POST',
    description: 'Find courier matches for package delivery',
    requiredFields: [
      'senderName',
      'pickup (coordinates)',
      'dropoff (coordinates)', 
      'packageWeight',
      'packageDescription'
    ],
    optionalFields: [
      'maxCost',
      'preferredDeliveryTime',
      'maxDetourKm',
      'timeWindowHours', 
      'minRating'
    ],
    example: {
      senderName: 'John Doe',
      pickup: { lat: 52.3676, lng: 4.9041 },
      dropoff: { lat: 51.9225, lng: 4.4792 },
      packageWeight: 2,
      packageDescription: 'Small electronics package',
      maxCost: 15,
      maxDetourKm: 20,
      timeWindowHours: 8,
      minRating: 4.0
    }
  });
}

/**
 * Validate coordinates object
 */
function isValidCoordinates(coords: any): coords is Coordinates {
  return (
    coords &&
    typeof coords.lat === 'number' &&
    typeof coords.lng === 'number' &&
    coords.lat >= -90 &&
    coords.lat <= 90 &&
    coords.lng >= -180 &&
    coords.lng <= 180 &&
    !isNaN(coords.lat) &&
    !isNaN(coords.lng)
  );
}

/**
 * Generate unique request ID
 */
function generateRequestId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `req-${timestamp}-${random}`;
}