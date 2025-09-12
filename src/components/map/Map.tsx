'use client';

/**
 * Interactive Map component using Leaflet
 * Provides pickup and dropoff location selection with draggable markers
 */

import { useEffect, useRef, useState } from 'react';
import { Coordinates } from '@/lib/calc';

// Leaflet imports (dynamic to avoid SSR issues)
let L: any;
let map: any;

interface MapProps {
  pickup?: Coordinates;
  dropoff?: Coordinates;
  onPickupChange?: (coords: Coordinates) => void;
  onDropoffChange?: (coords: Coordinates) => void;
  className?: string;
  height?: string;
}

export default function Map({
  pickup,
  dropoff,
  onPickupChange,
  onDropoffChange,
  className = '',
  height = '400px'
}: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const pickupMarkerRef = useRef<any>(null);
  const dropoffMarkerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Default coordinates (Amsterdam, Netherlands)
  const defaultCenter: Coordinates = { lat: 52.3676, lng: 4.9041 };

  useEffect(() => {
    initializeMap();
    
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (mapInstanceRef.current && pickup) {
      updatePickupMarker(pickup);
    }
  }, [pickup]);

  useEffect(() => {
    if (mapInstanceRef.current && dropoff) {
      updateDropoffMarker(dropoff);
    }
  }, [dropoff]);

  const initializeMap = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Dynamic import to avoid SSR issues
      if (typeof window !== 'undefined') {
        L = (await import('leaflet')).default;
        
        // Fix for default markers in webpack
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });

        if (mapRef.current && !mapInstanceRef.current) {
          // Initialize map
          mapInstanceRef.current = L.map(mapRef.current).setView(
            [defaultCenter.lat, defaultCenter.lng],
            10
          );

          // Add tile layer
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(mapInstanceRef.current);

          // Add click handler for setting markers
          mapInstanceRef.current.on('click', handleMapClick);

          // Initialize markers if coordinates are provided
          if (pickup) {
            updatePickupMarker(pickup);
          }
          if (dropoff) {
            updateDropoffMarker(dropoff);
          }
        }
      }

      setIsLoading(false);
    } catch (err) {
      console.error('Error initializing map:', err);
      setError('Failed to load map. Please refresh the page.');
      setIsLoading(false);
    }
  };

  const handleMapClick = (e: any) => {
    const coords: Coordinates = {
      lat: e.latlng.lat,
      lng: e.latlng.lng
    };

    // If no pickup is set, set pickup first
    if (!pickup && onPickupChange) {
      onPickupChange(coords);
    } else if (!dropoff && onDropoffChange) {
      // If pickup is set but no dropoff, set dropoff
      onDropoffChange(coords);
    }
  };

  const updatePickupMarker = (coords: Coordinates) => {
    if (!mapInstanceRef.current || !L) return;

    // Remove existing pickup marker
    if (pickupMarkerRef.current) {
      mapInstanceRef.current.removeLayer(pickupMarkerRef.current);
    }

    // Create custom pickup icon
    const pickupIcon = L.divIcon({
      html: '<div class="pickup-marker">P</div>',
      className: 'custom-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    // Add new pickup marker
    pickupMarkerRef.current = L.marker([coords.lat, coords.lng], {
      icon: pickupIcon,
      draggable: true
    }).addTo(mapInstanceRef.current);

    // Add popup
    pickupMarkerRef.current.bindPopup('Pickup Location<br/>Drag to adjust');

    // Handle marker drag
    pickupMarkerRef.current.on('dragend', (e: any) => {
      const newCoords: Coordinates = {
        lat: e.target.getLatLng().lat,
        lng: e.target.getLatLng().lng
      };
      if (onPickupChange) {
        onPickupChange(newCoords);
      }
    });
  };

  const updateDropoffMarker = (coords: Coordinates) => {
    if (!mapInstanceRef.current || !L) return;

    // Remove existing dropoff marker
    if (dropoffMarkerRef.current) {
      mapInstanceRef.current.removeLayer(dropoffMarkerRef.current);
    }

    // Create custom dropoff icon
    const dropoffIcon = L.divIcon({
      html: '<div class="dropoff-marker">D</div>',
      className: 'custom-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    // Add new dropoff marker
    dropoffMarkerRef.current = L.marker([coords.lat, coords.lng], {
      icon: dropoffIcon,
      draggable: true
    }).addTo(mapInstanceRef.current);

    // Add popup
    dropoffMarkerRef.current.bindPopup('Dropoff Location<br/>Drag to adjust');

    // Handle marker drag
    dropoffMarkerRef.current.on('dragend', (e: any) => {
      const newCoords: Coordinates = {
        lat: e.target.getLatLng().lat,
        lng: e.target.getLatLng().lng
      };
      if (onDropoffChange) {
        onDropoffChange(newCoords);
      }
    });

    // Draw route line if both markers exist
    if (pickup && dropoff) {
      drawRouteLine();
    }
  };

  const drawRouteLine = () => {
    if (!mapInstanceRef.current || !L || !pickup || !dropoff) return;

    // Remove existing route line
    mapInstanceRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.Polyline && layer.options.className === 'route-line') {
        mapInstanceRef.current.removeLayer(layer);
      }
    });

    // Draw new route line
    const routeLine = L.polyline(
      [[pickup.lat, pickup.lng], [dropoff.lat, dropoff.lng]],
      {
        color: '#3b82f6',
        weight: 3,
        opacity: 0.7,
        className: 'route-line'
      }
    ).addTo(mapInstanceRef.current);

    // Fit map to show both markers
    const group = L.featureGroup([pickupMarkerRef.current, dropoffMarkerRef.current]);
    mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
  };

  if (error) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-100 border border-gray-300 rounded-lg ${className}`}
        style={{ height }}
      >
        <div className="text-center p-6">
          <div className="text-red-600 font-medium mb-2">Map Error</div>
          <div className="text-gray-600 text-sm">{error}</div>
          <button
            onClick={initializeMap}
            className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {isLoading && (
        <div 
          className="absolute inset-0 flex items-center justify-center bg-gray-100 border border-gray-300 rounded-lg z-10"
          style={{ height }}
        >
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <div className="text-gray-600 text-sm">Loading map...</div>
          </div>
        </div>
      )}
      
      <div
        ref={mapRef}
        className="w-full border border-gray-300 rounded-lg"
        style={{ height }}
      />
      
      {!isLoading && (
        <div className="absolute top-2 left-2 bg-white bg-opacity-90 p-2 rounded shadow-sm text-xs text-gray-600 z-10">
          Click on map to set pickup and dropoff locations
        </div>
      )}

      <style jsx>{`
        .custom-marker .pickup-marker {
          background-color: #10b981;
          color: white;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .custom-marker .dropoff-marker {
          background-color: #ef4444;
          color: white;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
