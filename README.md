# Live Location List + Notification Viewer

A minimal React Native app that tracks live location snapshots and displays them in a list with notification integration.

## Features

- 📍 **Live Location Tracking**: Fetch current device location with one tap
- 📋 **Location History**: View up to 20 recent location snapshots
- 🔔 **Smart Notifications**: Android notifications with expandable details and action buttons
- 🗺️ **Map Integration**: Open any location in Google Maps
- 💾 **Offline Support**: Persists location history locally
- 🔒 **Permission Handling**: Graceful permission requests with settings link

## Tech Stack

- React Native 0.82.1
- TypeScript
- `react-native-geolocation-service` - Location services
- `@notifee/react-native` - Rich notifications
- `@react-native-async-storage/async-storage` - Local storage
- `react-native-permissions` - Permission handling

## Project Structure

```
src/
├── components/
│   └── LocationCard.tsx          # Card UI for location snapshots
├── hooks/
│   └── useLocations.ts            # Location fetch & storage logic
├── notifications/
│   └── NotificationManager.ts     # Notification setup & actions
└── utils/
    ├── formatters.ts              # Date & address formatters
    ├── permissions.ts             # Permission utilities
    └── types.ts                   # TypeScript definitions
```

## Setup Instructions

### Prerequisites

- Node.js 20+ (or use nvm to install)
- React Native development environment (Android Studio / Xcode)
- iOS: CocoaPods installed
- Android: Android SDK configured

### Installation

1. **Clone and install dependencies**:
   ```bash
   cd LiveLocationApp
   npm install
   ```

2. **iOS Setup**:
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

   > **Note**: If you encounter a `kconv` error with CocoaPods, this is a known Ruby 3.4 compatibility issue. Workarounds:
   > - Downgrade to Ruby 3.3: `rvm use 3.3.0` or `rbenv install 3.3.0`
   > - Or install pods without bundle: `cd ios && pod install`

3. **Android Setup**:
   - Permissions are already configured in `AndroidManifest.xml`
   - No additional setup required

### Running the App

**Android**:
```bash
npx react-native run-android
```

**iOS**:
```bash
npx react-native run-ios
```

## Platform-Specific Notes

### Android

- **Notifications**: Fully functional with expandable details and action buttons (View/Refresh)
- **Background Refresh**: The "Refresh" button in the notification triggers a foreground action. For true background refresh, implement a headless JS task (not included in this minimal version).
- **Permissions**: Automatically requests `ACCESS_FINE_LOCATION` and `POST_NOTIFICATIONS` (Android 13+)

### iOS

- **Notifications**: Basic local notifications. Tapping opens the app.
- **Background Actions**: iOS doesn't support custom notification actions without additional setup (e.g., Notification Service Extension). Current implementation opens the app on tap.
- **Permissions**: Requests "While Using App" location permission with a user-friendly message

## Usage

1. **Grant Permissions**: On first launch, allow location and notification permissions
2. **Refresh Location**: Tap the floating refresh button (bottom-right) to fetch current location
3. **View Details**: Tap any location card to expand and see coordinates
4. **Open in Maps**: Tap "Open in Maps" to view location in Google Maps
5. **Notifications** (Android): Background the app and check the notification. Tap "View" to open the app or "Refresh" to update (requires app to be alive).

## Limitations & Future Improvements

### Current Limitations

- **Reverse Geocoding**: Currently returns placeholder data. Integrate a real geocoding service (e.g., Google Geocoding API or native Geocoder module).
- **Background Refresh (Android)**: Notification "Refresh" action only works when app is alive. Implement headless JS or a background service for true background updates.
- **iOS Notification Actions**: Limited to opening the app. Requires Notification Service Extension for custom actions.

### Future Enhancements

- [ ] Integrate native reverse geocoding (iOS CLGeocoder / Android Geocoder)
- [ ] Implement Android background task for notification refresh
- [ ] Add iOS Notification Service Extension for action buttons
- [ ] Add location tracking intervals
- [ ] Export location history as CSV/JSON
- [ ] Dark mode support

## Testing

### Manual Test Checklist

**Android**:
- [ ] App requests location permission on first launch
- [ ] Refresh button fetches location and adds to list
- [ ] Location cards expand to show coordinates
- [ ] "Open in Maps" launches Google Maps
- [ ] Notification appears with collapsed view
- [ ] Expanding notification shows full details
- [ ] "View" button in notification opens app
- [ ] "Refresh" button updates notification (when app is alive)
- [ ] Location history persists after app restart

**iOS**:
- [ ] App requests location permission on first launch
- [ ] Refresh button fetches location and adds to list
- [ ] Location cards expand to show coordinates
- [ ] "Open in Maps" launches Apple Maps
- [ ] Notification appears when location is updated
- [ ] Tapping notification opens the app

## Troubleshooting

### Location not updating
- Ensure location services are enabled in device settings
- Check that app has location permission granted
- For Android emulator: Set location via Extended Controls

### Notifications not showing (Android)
- Check that notification permission is granted (Android 13+)
- Ensure notification channels are created properly

### Build errors
- Clear cache: `npx react-native start --reset-cache`
- Clean builds:
  - Android: `cd android && ./gradlew clean`
  - iOS: `cd ios && xcodebuild clean`

## License

MIT

## Contributing

This is a minimal demonstration app. Feel free to fork and extend functionality!
