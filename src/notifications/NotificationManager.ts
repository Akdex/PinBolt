import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import { Platform } from 'react-native';
import { LocationSnapshot } from '../utils/types';
import { formatTimestamp, formatAddress, formatCoordinates } from '../utils/formatters';

const CHANNEL_ID = 'live-location';
const NOTIFICATION_ID = 'location-update';

/**
 * Initialize notification channel (Android)
 */
export async function initNotifications() {
    if (Platform.OS === 'android') {
        await notifee.createChannel({
            id: CHANNEL_ID,
            name: 'Live Location Updates',
            importance: AndroidImportance.HIGH,
        });
    }

    // Handle notification actions
    notifee.onBackgroundEvent(async ({ type, detail }) => {
        if (type === EventType.ACTION_PRESS) {
            const { pressAction } = detail;

            if (pressAction?.id === 'refresh') {
                // Trigger location refresh from background
                // This would require headless JS or a background task
                console.log('Refresh action pressed from background');
                // TODO: Implement background refresh logic
            } else if (pressAction?.id === 'view') {
                // Open app
                console.log('View action pressed');
            }
        }
    });

    notifee.onForegroundEvent(async ({ type, detail }) => {
        if (type === EventType.ACTION_PRESS) {
            const { pressAction } = detail;

            if (pressAction?.id === 'refresh') {
                console.log('Refresh action pressed from foreground');
                // Emit event to trigger refresh in app
            }
        }
    });
}

/**
 * Display or update notification with latest location
 */
export async function updateLocationNotification(
    location: LocationSnapshot | null
) {
    if (!location) {
        return;
    }

    const address = formatAddress(
        location.city,
        location.state,
        location.country,
        location.postalCode
    );
    const coords = formatCoordinates(location.latitude, location.longitude);
    const time = formatTimestamp(location.timestamp);

    await notifee.displayNotification({
        id: NOTIFICATION_ID,
        title: 'Live Location',
        body: `${address}\n${time}`,
        android: {
            channelId: CHANNEL_ID,
            importance: AndroidImportance.HIGH,
            smallIcon: 'ic_launcher',
            style: {
                type: 1, // Big Text Style
                text: `📍 ${address}\n\n🌐 ${coords}\n⏰ ${time}`,
            },
            actions: [
                {
                    title: 'View',
                    pressAction: { id: 'view' },
                },
                {
                    title: 'Refresh',
                    pressAction: { id: 'refresh' },
                },
            ],
        },
        ios: {
            categoryId: 'location-update',
            attachments: [],
        },
    });
}

/**
 * Cancel notification
 */
export async function cancelNotification() {
    await notifee.cancelNotification(NOTIFICATION_ID);
}
