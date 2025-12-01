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
    const reverseGeocode = async (
        latitude: number,
        longitude: number
    ): Promise<Partial<LocationSnapshot>> => {
        try {
            // For native reverse geocoding, we'd use react-native-geocoding or similar
            // For simplicity in this example, we'll use a placeholder
            // In production, you'd use Platform-specific native geocoders

            // Placeholder - in real app, use native Geocoder API
            return {
                city: 'Unknown',
                state: 'Unknown',
                country: 'Unknown',
                postalCode: 'N/A',
            };
        } catch (err) {
            console.error('Reverse geocoding failed:', err);
            return {};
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

    return {
        locations,
        isRefreshing,
        error,
        refreshLocation,
    };
}
