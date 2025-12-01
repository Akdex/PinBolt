import { Platform, Linking, Alert } from 'react-native';
import {
    check,
    request,
    PERMISSIONS,
    RESULTS,
    Permission,
} from 'react-native-permissions';

/**
 * Request location permission
 */
export async function requestLocationPermission(): Promise<boolean> {
    try {
        const permission: Permission =
            Platform.OS === 'ios'
                ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
                : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

        const result = await request(permission);

        return result === RESULTS.GRANTED;
    } catch (error) {
        console.error('Permission request error:', error);
        return false;
    }
}

/**
 * Check if location permission is granted
 */
export async function checkLocationPermission(): Promise<boolean> {
    try {
        const permission: Permission =
            Platform.OS === 'ios'
                ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
                : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

        const result = await check(permission);

        return result === RESULTS.GRANTED;
    } catch (error) {
        console.error('Permission check error:', error);
        return false;
    }
}

/**
 * Request notification permission (Android 13+)
 */
export async function requestNotificationPermission(): Promise<boolean> {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
        try {
            const result = await request('android.permission.POST_NOTIFICATIONS' as Permission);
            return result === RESULTS.GRANTED;
        } catch (error) {
            console.error('Notification permission error:', error);
            return false;
        }
    }
    return true; // iOS and older Android don't need runtime permission
}

/**
 * Show alert and open app settings
 */
export function showPermissionDeniedAlert() {
    Alert.alert(
        'Location Permission Required',
        'This app needs location permission to show your live location. Please grant permission in Settings.',
        [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Open Settings',
                onPress: () => Linking.openSettings(),
            },
        ]
    );
}
