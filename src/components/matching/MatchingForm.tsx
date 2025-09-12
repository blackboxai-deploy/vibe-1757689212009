'use client';

/**
 * Matching Form component for courier service
 * Handles sender input and real-time calculation display
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { AddressAutocompleteWithButton } from '@/components/ui/address-autocomplete';
import { Coordinates, calculateDeliveryMetrics, formatDistance, formatTravelTime, formatCost } from '@/lib/calc';

interface MatchingFormProps {
  pickup?: Coordinates;
  dropoff?: Coordinates;
  onSubmit?: (formData: FormData) => void;
  onPickupChange?: (coords: Coordinates) => void;
  onDropoffChange?: (coords: Coordinates) => void;
  isLoading?: boolean;
  className?: string;
}

export interface FormData {
  senderName: string;
  pickup: Coordinates;
  dropoff: Coordinates;
  pickupAddress: string;
  dropoffAddress: string;
  packageWeight: number;
  packageDescription: string;
  maxCost?: number;
  preferredDeliveryTime?: string;
  maxDetourKm?: number;
  timeWindowHours?: number;
  minRating?: number;
}

export default function MatchingForm({
  pickup,
  dropoff,
  onSubmit,
  onPickupChange,
  onDropoffChange,
  isLoading = false,
  className = ''
}: MatchingFormProps) {
  const [formData, setFormData] = useState<FormData>({
    senderName: '',
    pickup: pickup || { lat: 0, lng: 0 },
    dropoff: dropoff || { lat: 0, lng: 0 },
    pickupAddress: '',
    dropoffAddress: '',
    packageWeight: 1,
    packageDescription: '',
    maxCost: undefined,
    preferredDeliveryTime: '',
    maxDetourKm: 15,
    timeWindowHours: 6,
    minRating: 3.0
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [calculations, setCalculations] = useState<{
    distance: number;
    travelTime: number;
    cost: number;
  } | null>(null);
  const [isGeocodingPickup, setIsGeocodingPickup] = useState(false);
  const [isGeocodingDropoff, setIsGeocodingDropoff] = useState(false);

  // Update form data when coordinates change from map
  useEffect(() => {
    if (pickup) {
      setFormData(prev => ({ ...prev, pickup }));
    }
  }, [pickup]);

  useEffect(() => {
    if (dropoff) {
      setFormData(prev => ({ ...prev, dropoff }));
    }
  }, [dropoff]);

  // Calculate metrics when coordinates or weight change
  useEffect(() => {
    if (formData.pickup.lat !== 0 && formData.pickup.lng !== 0 &&
        formData.dropoff.lat !== 0 && formData.dropoff.lng !== 0) {
      const metrics = calculateDeliveryMetrics(
        formData.pickup,
        formData.dropoff,
        formData.packageWeight
      );
      setCalculations(metrics);
    } else {
      setCalculations(null);
    }
  }, [formData.pickup, formData.dropoff, formData.packageWeight]);

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Geocoding function using Nominatim (OpenStreetMap)
  const geocodeAddress = async (address: string): Promise<Coordinates | null> => {
    if (!address.trim()) return null;
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&countrycodes=nl&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const handleAddressGeocode = async (addressType: 'pickup' | 'dropoff') => {
    const address = addressType === 'pickup' ? formData.pickupAddress : formData.dropoffAddress;
    
    if (!address.trim()) {
      setErrors(prev => ({
        ...prev,
        [addressType === 'pickup' ? 'pickupAddress' : 'dropoffAddress']: 'Please enter an address'
      }));
      return;
    }

    if (addressType === 'pickup') {
      setIsGeocodingPickup(true);
    } else {
      setIsGeocodingDropoff(true);
    }

    try {
      const coords = await geocodeAddress(address);
      
      if (coords) {
        if (addressType === 'pickup') {
          setFormData(prev => ({ ...prev, pickup: coords }));
          onPickupChange?.(coords);
        } else {
          setFormData(prev => ({ ...prev, dropoff: coords }));
          onDropoffChange?.(coords);
        }
        
        // Clear any existing error
        setErrors(prev => ({
          ...prev,
          [addressType === 'pickup' ? 'pickupAddress' : 'dropoffAddress']: ''
        }));
      } else {
        setErrors(prev => ({
          ...prev,
          [addressType === 'pickup' ? 'pickupAddress' : 'dropoffAddress']: 
            'Address not found. Please check the spelling or try a different format.'
        }));
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        [addressType === 'pickup' ? 'pickupAddress' : 'dropoffAddress']: 
          'Failed to find address. Please try again.'
      }));
    } finally {
      if (addressType === 'pickup') {
        setIsGeocodingPickup(false);
      } else {
        setIsGeocodingDropoff(false);
      }
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields
    if (!formData.senderName.trim()) {
      newErrors.senderName = 'Sender name is required';
    }

    if (!formData.packageDescription.trim()) {
      newErrors.packageDescription = 'Package description is required';
    }

    // Address validation
    if (!formData.pickupAddress.trim()) {
      newErrors.pickupAddress = 'Pickup address is required';
    }

    if (!formData.dropoffAddress.trim()) {
      newErrors.dropoffAddress = 'Dropoff address is required';
    }

    // Coordinates validation (ensure addresses were geocoded)
    if (formData.pickup.lat === 0 && formData.pickup.lng === 0) {
      newErrors.pickup = 'Please geocode the pickup address by clicking "Find Location"';
    }

    if (formData.dropoff.lat === 0 && formData.dropoff.lng === 0) {
      newErrors.dropoff = 'Please geocode the dropoff address by clicking "Find Location"';
    }

    // Numeric validations
    if (formData.packageWeight <= 0 || formData.packageWeight > 50) {
      newErrors.packageWeight = 'Package weight must be between 0.1 and 50 kg';
    }

    if (formData.maxCost !== undefined && formData.maxCost <= 0) {
      newErrors.maxCost = 'Maximum cost must be positive';
    }

    if (formData.maxDetourKm !== undefined && (formData.maxDetourKm < 0 || formData.maxDetourKm > 100)) {
      newErrors.maxDetourKm = 'Maximum detour must be between 0 and 100 km';
    }

    if (formData.timeWindowHours !== undefined && (formData.timeWindowHours < 1 || formData.timeWindowHours > 24)) {
      newErrors.timeWindowHours = 'Time window must be between 1 and 24 hours';
    }

    if (formData.minRating !== undefined && (formData.minRating < 1 || formData.minRating > 5)) {
      newErrors.minRating = 'Minimum rating must be between 1 and 5';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm() && onSubmit) {
      onSubmit(formData);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Package Delivery Request</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Sender Information */}
            <div className="space-y-2">
              <Label htmlFor="senderName">Your Name *</Label>
              <Input
                id="senderName"
                type="text"
                value={formData.senderName}
                onChange={(e) => handleInputChange('senderName', e.target.value)}
                placeholder="Enter your full name"
                className={errors.senderName ? 'border-red-500' : ''}
              />
              {errors.senderName && (
                <p className="text-sm text-red-600">{errors.senderName}</p>
              )}
            </div>

            {/* Location Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900">Pickup & Dropoff Locations</h3>
              
              {/* Pickup Address */}
              <div className="space-y-2">
                <Label htmlFor="pickupAddress">Pickup Address *</Label>
                <AddressAutocompleteWithButton
                  value={formData.pickupAddress}
                  onChange={(value) => handleInputChange('pickupAddress', value)}
                  onLocationSelect={(coords, address) => {
                    handleInputChange('pickupAddress', address);
                    handleInputChange('pickup', coords);
                    onPickupChange?.(coords);
                    // Clear any existing error
                    setErrors(prev => ({ ...prev, pickupAddress: '' }));
                  }}
                  onFindLocation={() => handleAddressGeocode('pickup')}
                  placeholder="Enter pickup address (e.g., Damrak 1, Amsterdam)"
                  className={errors.pickupAddress ? 'border-red-500' : ''}
                  disabled={isGeocodingPickup}
                  buttonText={isGeocodingPickup ? 'Finding...' : 'Find Location'}
                />
                {errors.pickupAddress && (
                  <p className="text-sm text-red-600">{errors.pickupAddress}</p>
                )}
                {formData.pickup.lat !== 0 && formData.pickup.lng !== 0 && (
                  <p className="text-sm text-green-600">
                    ✓ Location found: {formData.pickup.lat.toFixed(4)}, {formData.pickup.lng.toFixed(4)}
                  </p>
                )}
              </div>

              {/* Dropoff Address */}
              <div className="space-y-2">
                <Label htmlFor="dropoffAddress">Dropoff Address *</Label>
                <AddressAutocompleteWithButton
                  value={formData.dropoffAddress}
                  onChange={(value) => handleInputChange('dropoffAddress', value)}
                  onLocationSelect={(coords, address) => {
                    handleInputChange('dropoffAddress', address);
                    handleInputChange('dropoff', coords);
                    onDropoffChange?.(coords);
                    // Clear any existing error
                    setErrors(prev => ({ ...prev, dropoffAddress: '' }));
                  }}
                  onFindLocation={() => handleAddressGeocode('dropoff')}
                  placeholder="Enter dropoff address (e.g., Centraal Station, Rotterdam)"
                  className={errors.dropoffAddress ? 'border-red-500' : ''}
                  disabled={isGeocodingDropoff}
                  buttonText={isGeocodingDropoff ? 'Finding...' : 'Find Location'}
                />
                {errors.dropoffAddress && (
                  <p className="text-sm text-red-600">{errors.dropoffAddress}</p>
                )}
                {formData.dropoff.lat !== 0 && formData.dropoff.lng !== 0 && (
                  <p className="text-sm text-green-600">
                    ✓ Location found: {formData.dropoff.lat.toFixed(4)}, {formData.dropoff.lng.toFixed(4)}
                  </p>
                )}
              </div>

              <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                <strong>Tip:</strong> You can also click on the map to set locations, or start typing to see address suggestions appear automatically.
              </div>
            </div>

            {/* Package Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="packageWeight">Package Weight (kg) *</Label>
                <Input
                  id="packageWeight"
                  type="number"
                  min="0.1"
                  max="50"
                  step="0.1"
                  value={formData.packageWeight}
                  onChange={(e) => handleInputChange('packageWeight', parseFloat(e.target.value) || 1)}
                  className={errors.packageWeight ? 'border-red-500' : ''}
                />
                {errors.packageWeight && (
                  <p className="text-sm text-red-600">{errors.packageWeight}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxCost">Maximum Cost (€)</Label>
                <Input
                  id="maxCost"
                  type="number"
                  min="0"
                  step="0.50"
                  value={formData.maxCost || ''}
                  onChange={(e) => handleInputChange('maxCost', e.target.value ? parseFloat(e.target.value) : undefined)}
                  placeholder="Optional"
                  className={errors.maxCost ? 'border-red-500' : ''}
                />
                {errors.maxCost && (
                  <p className="text-sm text-red-600">{errors.maxCost}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="packageDescription">Package Description *</Label>
              <Textarea
                id="packageDescription"
                value={formData.packageDescription}
                onChange={(e) => handleInputChange('packageDescription', e.target.value)}
                placeholder="Describe your package (e.g., documents, electronics, clothing)"
                rows={3}
                className={errors.packageDescription ? 'border-red-500' : ''}
              />
              {errors.packageDescription && (
                <p className="text-sm text-red-600">{errors.packageDescription}</p>
              )}
            </div>

            {/* Delivery Preferences */}
            <div className="space-y-2">
              <Label htmlFor="preferredDeliveryTime">Preferred Delivery Time</Label>
              <Input
                id="preferredDeliveryTime"
                type="datetime-local"
                value={formData.preferredDeliveryTime}
                onChange={(e) => handleInputChange('preferredDeliveryTime', e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            {/* Advanced Options */}
            <details className="border rounded-lg p-4">
              <summary className="cursor-pointer font-medium text-gray-700 hover:text-gray-900">
                Advanced Matching Options
              </summary>
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxDetourKm">Max Detour (km)</Label>
                    <Input
                      id="maxDetourKm"
                      type="number"
                      min="0"
                      max="100"
                      value={formData.maxDetourKm || ''}
                      onChange={(e) => handleInputChange('maxDetourKm', e.target.value ? parseInt(e.target.value) : undefined)}
                      className={errors.maxDetourKm ? 'border-red-500' : ''}
                    />
                    {errors.maxDetourKm && (
                      <p className="text-sm text-red-600">{errors.maxDetourKm}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timeWindowHours">Time Window (hours)</Label>
                    <Input
                      id="timeWindowHours"
                      type="number"
                      min="1"
                      max="24"
                      value={formData.timeWindowHours || ''}
                      onChange={(e) => handleInputChange('timeWindowHours', e.target.value ? parseInt(e.target.value) : undefined)}
                      className={errors.timeWindowHours ? 'border-red-500' : ''}
                    />
                    {errors.timeWindowHours && (
                      <p className="text-sm text-red-600">{errors.timeWindowHours}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minRating">Min Traveler Rating</Label>
                    <Input
                      id="minRating"
                      type="number"
                      min="1"
                      max="5"
                      step="0.1"
                      value={formData.minRating || ''}
                      onChange={(e) => handleInputChange('minRating', e.target.value ? parseFloat(e.target.value) : undefined)}
                      className={errors.minRating ? 'border-red-500' : ''}
                    />
                    {errors.minRating && (
                      <p className="text-sm text-red-600">{errors.minRating}</p>
                    )}
                  </div>
                </div>
              </div>
            </details>

            {/* Location Validation Errors */}
            {(errors.pickup || errors.dropoff) && (
              <Alert className="border-red-200 bg-red-50">
                <AlertDescription className="text-red-700">
                  {errors.pickup || errors.dropoff}
                </AlertDescription>
              </Alert>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Finding Matches...
                </>
              ) : (
                'Find Courier Matches'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Real-time Calculations */}
      {calculations && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-medium">Delivery Estimate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {formatDistance(calculations.distance)}
                </div>
                <div className="text-sm text-gray-600">Distance</div>
              </div>
              
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {formatTravelTime(calculations.travelTime)}
                </div>
                <div className="text-sm text-gray-600">Travel Time</div>
              </div>
              
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {formatCost(calculations.cost)}
                </div>
                <div className="text-sm text-gray-600">Estimated Cost</div>
              </div>
            </div>
            
            <Separator className="my-4" />
            
            <div className="text-sm text-gray-600 text-center">
              Estimates are based on direct route and average travel speed. 
              Actual costs may vary depending on the selected courier.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
