# PinBolt ⚡️

**PinBolt** is a lightning-fast, minimal React Native application for tracking and managing live location snapshots. Designed for speed and simplicity, it allows users to capture their current location, view a history of snapshots, and interact via smart notifications.

## 🚀 Features

- **Instant Location Capture**: Get your current coordinates and address with a single tap.
- **Smart History**: Automatically caches the last 20 location snapshots for offline access.
- **Interactive Notifications**:
  - **Android**: Expandable notifications with "View" and "Refresh" actions.
  - **iOS**: Local notifications for location updates.
- **Map Integration**: Seamlessly open any captured location in Google Maps or Apple Maps.
- **Privacy First**: Location data is stored locally on your device.
- **Battery Efficient**: Optimized for minimal battery usage with on-demand updates.

## 🛠 Tech Stack

- **Core**: React Native 0.82.1 + TypeScript
- **Location**: `react-native-geolocation-service`
- **Notifications**: `@notifee/react-native`
- **Storage**: `@react-native-async-storage/async-storage`
- **Permissions**: `react-native-permissions`

## 📱 Screenshots

*(Add screenshots here)*

## 🏁 Getting Started

### Prerequisites

- Node.js 20+
- Watchman
- **iOS**: Xcode 15+ (macOS only)
- **Android**: Android Studio & JDK 17

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/PinBolt.git
   cd PinBolt
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **iOS Setup (macOS only)**
   ```bash
   cd ios
   bundle install
   bundle exec pod install
   cd ..
   ```

### Running the App

**Android**
```bash
npx react-native run-android
```

**iOS**
```bash
npx react-native run-ios
```

## 📖 Usage Guide

1. **Permissions**: Grant location and notification permissions upon first launch.
2. **Refresh**: Tap the floating action button (FAB) in the bottom right to capture a new location snapshot.
3. **View Details**: Tap any card in the list to expand it and view precise coordinates.
4. **Maps**: Tap "Open in Maps" within an expanded card to view the location in your default map app.
5. **Background Updates (Android)**: Use the "Refresh" action on the notification to update your location without opening the app (requires app to be in background but alive).

## ⚠️ Platform Notes

### Android
- **Background Refresh**: The notification "Refresh" action works best when the app is in the background. If the app is fully killed, the action may not trigger until the app is relaunched.
- **Permissions**: Automatically handles `ACCESS_FINE_LOCATION` and `POST_NOTIFICATIONS` (Android 13+).

### iOS
- **Notifications**: Currently supports basic local notifications. Tapping a notification opens the app.
- **Simulator**: Location features can be tested in the simulator by setting a custom location via `Features > Location`.

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.
