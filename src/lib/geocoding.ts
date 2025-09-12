export interface AddressSuggestion {
  display_name: string;
  lat: string;
  lon: string;
  place_id: string;
  type: string;
  importance: number;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Search for address suggestions using OpenStreetMap Nominatim API
 */
export async function searchAddresses(query: string, countryCode: string = 'nl'): Promise<AddressSuggestion[]> {
  if (!query || query.length < 3) {
    return [];
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      `format=json&` +
      `q=${encodeURIComponent(query)}&` +
      `countrycodes=${countryCode}&` +
      `limit=5&` +
      `addressdetails=1&` +
      `extratags=1`,
      {
        headers: {
          'User-Agent': 'CourierApp/1.0'
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data || [];
  } catch (error) {
    console.error('Address search error:', error);
    return [];
  }
}

/**
 * Convert AddressSuggestion to Coordinates
 */
export function suggestionToCoordinates(suggestion: AddressSuggestion): Coordinates {
  return {
    lat: parseFloat(suggestion.lat),
    lng: parseFloat(suggestion.lon)
  };
}

/**
 * Format address display name for better readability
 */
export function formatAddressDisplay(displayName: string): string {
  // Remove country and postal code for cleaner display
  const parts = displayName.split(', ');
  if (parts.length > 3) {
    return parts.slice(0, -2).join(', ');
  }
  return displayName;
}
