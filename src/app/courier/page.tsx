'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MatchingForm, { type FormData } from '@/components/matching/MatchingForm';
import Map from '@/components/map/Map';
import RealTimeChat from '@/components/chat/RealTimeChat';
import { type Coordinates } from '@/lib/calc';

interface MatchResult {
  matchId: string;
  traveler: {
    id: string;
    name: string;
    rating: number;
    availableCapacity: number;
    departureTime: string;
    arrivalTime: string;
  };
  compatibility: number;
  delivery: {
    pickupDetour: number;
    dropoffDetour: number;
    estimatedCost: number;
    estimatedDeliveryTime: string;
    totalDistance: number;
  };
}

interface MatchResponse {
  success: boolean;
  requestId: string;
  matches: MatchResult[];
  totalMatches: number;
  error?: string;
}

export default function CourierPage() {
  const [pickup, setPickup] = useState<Coordinates | undefined>();
  const [dropoff, setDropoff] = useState<Coordinates | undefined>();
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<MatchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [showChat, setShowChat] = useState(false);

  const handleFormSubmit = async (formData: FormData) => {
    setIsLoading(true);
    setError(null);
    setMatches([]);

    try {
      const response = await fetch('/api/match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          senderName: formData.senderName,
          pickup: formData.pickup,
          dropoff: formData.dropoff,
          packageWeight: formData.packageWeight,
          packageDescription: formData.packageDescription,
          maxCost: formData.maxCost,
          preferredDeliveryTime: formData.preferredDeliveryTime,
          maxDetourKm: formData.maxDetourKm,
          timeWindowHours: formData.timeWindowHours,
          minRating: formData.minRating
        }),
      });

      const data: MatchResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to find matches');
      }

      if (data.success) {
        setMatches(data.matches);
        setRequestId(data.requestId);
        
        if (data.matches.length === 0) {
          setError('No matching couriers found. Try adjusting your criteria or try again later.');
        }
      } else {
        throw new Error(data.error || 'Unexpected response from server');
      }

    } catch (err) {
      console.error('Error finding matches:', err);
      setError(err instanceof Error ? err.message : 'Failed to find matches. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectMatch = (match: MatchResult) => {
    setSelectedMatch(match);
    setShowChat(true);
  };

  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return 'bg-green-100 text-green-800';
    if (score >= 60) return 'bg-blue-100 text-blue-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getRatingStars = (rating: number) => {
    return '★'.repeat(Math.floor(rating)) + '☆'.repeat(5 - Math.floor(rating));
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold">CourierConnect</h1>
            <Badge variant="outline">Dashboard</Badge>
          </div>
          <div className="text-sm text-muted-foreground">
            Find couriers • Track deliveries • Real-time chat
          </div>
        </div>
      </header>

      <div className="container py-6">
        <div className="space-y-6">
          {/* Page Title */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Courier Dashboard</h2>
            <p className="text-muted-foreground">
              Connect with travelers going your route for fast and affordable package delivery
            </p>
          </div>

          {/* Main Content */}
          <Tabs defaultValue="request" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="request">New Request</TabsTrigger>
              <TabsTrigger value="matches" disabled={matches.length === 0}>
                Matches {matches.length > 0 && `(${matches.length})`}
              </TabsTrigger>
              <TabsTrigger value="chat" disabled={!showChat}>
                Communication
              </TabsTrigger>
            </TabsList>

            {/* Request Tab */}
            <TabsContent value="request" className="space-y-6">
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Form */}
                <div className="space-y-6">
                  <MatchingForm
                    pickup={pickup}
                    dropoff={dropoff}
                    onSubmit={handleFormSubmit}
                    onPickupChange={setPickup}
                    onDropoffChange={setDropoff}
                    isLoading={isLoading}
                  />
                </div>

                {/* Map */}
                <div className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Location Map</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Map
                        pickup={pickup}
                        dropoff={dropoff}
                        onPickupChange={setPickup}
                        onDropoffChange={setDropoff}
                        height="400px"
                      />
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Instructions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm text-muted-foreground">
                      <p>• Fill out the form with your package details</p>
                      <p>• Use the address autocomplete or click on the map to set locations</p>
                      <p>• Adjust advanced options if needed</p>
                      <p>• Click "Find Courier Matches" to see available travelers</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Matches Tab */}
            <TabsContent value="matches" className="space-y-6">
              {error && (
                <Alert className="border-destructive/50 text-destructive dark:border-destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {matches.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold">
                      Found {matches.length} matching courier{matches.length !== 1 ? 's' : ''}
                    </h3>
                    {requestId && (
                      <Badge variant="outline">Request #{requestId.slice(-6)}</Badge>
                    )}
                  </div>

                  <div className="grid gap-4">
                    {matches.map((match) => (
                      <Card key={match.matchId} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="space-y-4">
                              {/* Traveler Info */}
                              <div className="flex items-center space-x-4">
                                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                  <span className="font-semibold text-primary">
                                    {match.traveler.name.split(' ').map(n => n[0]).join('')}
                                  </span>
                                </div>
                                <div>
                                  <h4 className="font-semibold">{match.traveler.name}</h4>
                                  <p className="text-sm text-muted-foreground">
                                    {getRatingStars(match.traveler.rating)} ({match.traveler.rating}/5)
                                  </p>
                                </div>
                                <Badge className={getCompatibilityColor(match.compatibility)}>
                                  {match.compatibility}% match
                                </Badge>
                              </div>

                              {/* Delivery Details */}
                              <div className="grid md:grid-cols-2 gap-4 text-sm">
                                <div className="space-y-2">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Departure:</span>
                                    <span>{formatDate(match.traveler.departureTime)} at {formatTime(match.traveler.departureTime)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Estimated delivery:</span>
                                    <span>{formatTime(match.delivery.estimatedDeliveryTime)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Capacity available:</span>
                                    <span>{match.traveler.availableCapacity}kg</span>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Pickup detour:</span>
                                    <span>{match.delivery.pickupDetour.toFixed(1)}km</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-muted-foreground">Dropoff detour:</span>
                                    <span>{match.delivery.dropoffDetour.toFixed(1)}km</span>
                                  </div>
                                  <div className="flex justify-between font-semibold">
                                    <span>Estimated cost:</span>
                                    <span>€{match.delivery.estimatedCost.toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col space-y-2">
                              <Button 
                                onClick={() => handleSelectMatch(match)}
                                size="sm"
                              >
                                Select Courier
                              </Button>
                              <Button variant="outline" size="sm">
                                View Profile
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Chat Tab */}
            <TabsContent value="chat" className="space-y-6">
              {selectedMatch ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold">
                      Communication with {selectedMatch.traveler.name}
                    </h3>
                    <Badge className="bg-green-100 text-green-800">
                      Selected Courier
                    </Badge>
                  </div>

                  <div className="grid lg:grid-cols-3 gap-6">
                    {/* Chat Component */}
                    <div className="lg:col-span-2">
                      <RealTimeChat 
                        currentUser={{
                          id: 'sender-1',
                          name: 'You',
                          role: 'sender'
                        }}
                        otherUser={{
                          id: selectedMatch.traveler.id,
                          name: selectedMatch.traveler.name,
                          role: 'traveler'
                        }}
                        matchId={selectedMatch.matchId}
                      />
                    </div>

                    {/* Match Summary */}
                    <div className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Delivery Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Courier:</span>
                            <span className="font-medium">{selectedMatch.traveler.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Rating:</span>
                            <span>{selectedMatch.traveler.rating}/5</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Departure:</span>
                            <span>{formatTime(selectedMatch.traveler.departureTime)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Est. delivery:</span>
                            <span>{formatTime(selectedMatch.delivery.estimatedDeliveryTime)}</span>
                          </div>
                          <div className="flex justify-between font-semibold pt-2 border-t">
                            <span>Total cost:</span>
                            <span>€{selectedMatch.delivery.estimatedCost.toFixed(2)}</span>
                          </div>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Next Steps</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                          <p>• Confirm delivery details with your courier</p>
                          <p>• Exchange contact information</p>
                          <p>• Agree on exact pickup time and location</p>
                          <p>• Package your item securely</p>
                          <p>• Stay in touch during transit</p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-12">
                  <p>Select a courier from the matches tab to start communicating</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}