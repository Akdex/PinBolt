import { useState, useEffect, useCallback } from 'react';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { LocationSnapshot } from '../utils/types';

const STORAGE_KEY = '@live_locations';
const MAX_SNAPSHOTS = 20;

/**
 * Hook to manage location snapshots
 */
export function useLocations() {
    const [locations, setLocations] = useState<LocationSnapshot[]>([]);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Load locations from storage on mount
    useEffect(() => {
        loadLocations();
    }, []);

    /**
     * Load locations from AsyncStorage
     */
    const loadLocations = async () => {
        try {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                setLocations(parsed);
            }
        } catch (err) {
            console.error('Failed to load locations:', err);
        }
    };

    /**
     * Save locations to AsyncStorage
     */
    const saveLocations = async (newLocations: LocationSnapshot[]) => {
        try {
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newLocations));
        } catch (err) {
            console.error('Failed to save locations:', err);
        }
    };

    /**
     * Reverse geocode coordinates to address components
     * Uses native geocoder on both platforms
     */
    /**
     * Reverse geocode coordinates to address components
     * Uses OpenStreetMap Nominatim API
     */
    const reverseGeocode = async (
        latitude: number,
        longitude: number
    ): Promise<Partial<LocationSnapshot>> => {
        try {
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
                {
                    headers: {
                        'User-Agent': 'LiveLocationApp/1.0',
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Geocoding request failed');
            }

            const data = await response.json();
            const address = data.address || {};

            // Map OSM address fields to our schema
            // OSM fields can be variable, so we try multiple fallbacks
            const city =
                address.city ||
                address.town ||
                address.village ||
                address.suburb ||
                address.county ||
                'Unknown';

            const state = address.state || address.region || 'Unknown';
            const country = address.country || 'Unknown';
            const postalCode = address.postcode || 'N/A';

            return {
                city,
                state,
                country,
                postalCode,
            };
        } catch (err) {
            console.error('Reverse geocoding failed:', err);
            return {
                city: 'Unknown',
                state: 'Unknown',
                country: 'Unknown',
                postalCode: 'N/A',
            };
        }
    };

    /**
     * Fetch current location and add to list
     */
    const refreshLocation = useCallback(async () => {
        if (isRefreshing) return;

        setIsRefreshing(true);
        setError(null);

        try {
            // Get current position
            const position = await new Promise<Geolocation.GeoPosition>(
                (resolve, reject) => {
                    Geolocation.getCurrentPosition(
                        resolve,
                        reject,
                        {
                            enableHighAccuracy: true,
                            timeout: 15000,
                            maximumAge: 0,
                        }
                    );
                }
            );

            const { latitude, longitude } = position.coords;

            // Reverse geocode
            const addressData = await reverseGeocode(latitude, longitude);

            // Create new snapshot
            const newSnapshot: LocationSnapshot = {
                id: Date.now().toString(),
                timestamp: Date.now(),
                latitude,
                longitude,
                ...addressData,
            };

            // Prepend to list and limit to MAX_SNAPSHOTS
            const updatedLocations = [newSnapshot, ...locations].slice(
                0,
                MAX_SNAPSHOTS
            );

            setLocations(updatedLocations);
            await saveLocations(updatedLocations);

            return newSnapshot;
        } catch (err: any) {
            console.error('Location refresh failed:', err);
            setError(err.message || 'Failed to get location');
            throw err;
        } finally {
            // Keep button disabled for 3 seconds to prevent spam
            setTimeout(() => {
                setIsRefreshing(false);
            }, 3000);
        }
    }, [isRefreshing, locations]);

    const togglePin = async (id: string) => {
        const updatedLocations = locations.map(loc => {
            if (loc.id === id) {
                return { ...loc, isPinned: !loc.isPinned };
            }
            return loc;
        });

        // Sort: Pinned first, then by timestamp descending
        updatedLocations.sort((a, b) => {
            if (a.isPinned === b.isPinned) {
                return b.timestamp - a.timestamp;
            }
            return a.isPinned ? -1 : 1;
        });

        setLocations(updatedLocations);
        await saveLocations(updatedLocations);
    };

    const deleteLocation = async (id: string) => {
        const updatedLocations = locations.filter(loc => loc.id !== id);
        setLocations(updatedLocations);
        await saveLocations(updatedLocations);
    };

    const updateLocationName = async (id: string, name: string) => {
        const updatedLocations = locations.map(loc => {
            if (loc.id === id) {
                return { ...loc, name };
            }
            return loc;
        });
        setLocations(updatedLocations);
        await saveLocations(updatedLocations);
    };

    return {
        locations,
        isRefreshing,
        error,
        refreshLocation,
        togglePin,
        deleteLocation,
        updateLocationName,
    };
}
