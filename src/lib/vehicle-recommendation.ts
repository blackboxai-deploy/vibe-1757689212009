export type VehicleType = 'bike' | 'car' | 'van';

export interface VehicleRecommendation {
  type: VehicleType;
  name: string;
  description: string;
  icon: string;
  maxWeight: number;
  maxDistance: number;
  suitable: string[];
}

export const VEHICLES: Record<VehicleType, VehicleRecommendation> = {
  bike: {
    type: 'bike',
    name: 'Bike',
    description: 'Fast and eco-friendly for small items',
    icon: '🚲',
    maxWeight: 5,
    maxDistance: 15,
    suitable: ['documents', 'small-parcels', 'fragile'],
  },
  car: {
    type: 'car',
    name: 'Car',
    description: 'Reliable for medium packages',
    icon: '🚗',
    maxWeight: 20,
    maxDistance: 50,
    suitable: ['small-parcels', 'medium-parcels', 'perishables'],
  },
  van: {
    type: 'van',
    name: 'Large Vehicle',
    description: 'Perfect for heavy and bulk items',
    icon: '🚐',
    maxWeight: 100,
    maxDistance: 200,
    suitable: ['large-parcels', 'heavy', 'temperature-controlled'],
  },
};

export interface RecommendationInput {
  categories: string[];
  weightKg?: number;
  distance?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export function getRecommendedVehicle(input: RecommendationInput): VehicleType {
  const { categories, weightKg = 1, distance = 10 } = input;

  // Priority rules based on categories
  const hasHeavy = categories.includes('heavy');
  const hasLarge = categories.includes('large-parcels');
  const hasTemperatureControlled = categories.includes('temperature-controlled');
  const hasFragile = categories.includes('fragile');
  const hasDocuments = categories.includes('documents');
  const hasSmall = categories.includes('small-parcels');
  const hasMedium = categories.includes('medium-parcels');

  // Weight-based recommendations
  if (weightKg > 20 || hasHeavy) {
    return 'van';
  }

  // Category-based recommendations
  if (hasTemperatureControlled || hasLarge) {
    return 'van';
  }

  if (weightKg > 5 || hasMedium) {
    return 'car';
  }

  // Distance considerations
  if (distance > 30 && (weightKg > 2 || hasMedium)) {
    return 'car';
  }

  // Default for documents and small items
  if (hasDocuments || hasSmall || hasFragile) {
    return distance <= 15 ? 'bike' : 'car';
  }

  // Default fallback
  if (weightKg <= 5 && distance <= 15) {
    return 'bike';
  } else if (weightKg <= 20 && distance <= 50) {
    return 'car';
  } else {
    return 'van';
  }
}

export function getAllVehicleRecommendations(input: RecommendationInput): Array<VehicleRecommendation & { recommended: boolean }> {
  const recommended = getRecommendedVehicle(input);
  
  return Object.values(VEHICLES).map(vehicle => ({
    ...vehicle,
    recommended: vehicle.type === recommended,
  }));
}
