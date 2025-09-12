export interface Coordinates {
  lat: number;
  lng: number;
}

export interface OrderDraft {
  id?: string;
  senderName: string;
  senderId?: string;
  recipientId?: string;
  pickup: Coordinates;
  dropoff: Coordinates;
  pickupAddress: string;
  dropoffAddress: string;
  packageWeight: number;
  packageDescription: string;
  categories: string[];
  maxCost?: number;
  preferredDeliveryTime?: string;
  maxDetourKm?: number;
  timeWindowHours?: number;
  minRating?: number;
  weightKg?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  vehicleSuggested?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  coordinates?: Coordinates;
  role: 'sender' | 'recipient';
  photoUrl: string;
  createdAt: string;
}

export interface Order {
  id: string;
  trackingNumber: string;
  sender: User;
  recipient?: User;
  pickup: Coordinates;
  dropoff: Coordinates;
  pickupAddress: string;
  dropoffAddress: string;
  packageWeight: number;
  packageDescription: string;
  categories: string[];
  vehicleSuggested: string;
  status: 'draft' | 'pending' | 'matched' | 'in_transit' | 'delivered' | 'cancelled';
  estimatedCost: number;
  actualCost?: number;
  estimatedDeliveryTime?: string;
  actualDeliveryTime?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
