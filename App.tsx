import React, { useEffect, useState, useCallback } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import BootSplash from 'react-native-bootsplash';
import { useLocations } from './src/hooks/useLocations';
import { LocationCard } from './src/components/LocationCard';
import {
  requestLocationPermission,
  checkLocationPermission,
  requestNotificationPermission,
  showPermissionDeniedAlert,
} from './src/utils/permissions';
import {
  initNotifications,
  updateLocationNotification,
} from './src/notifications/NotificationManager';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function App(): React.JSX.Element {
  const {
    locations,
    isRefreshing,
    error,
    refreshLocation,
    togglePin,
    deleteLocation,
    updateLocationName
  } = useLocations();
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  useEffect(() => {
    initApp();
  }, []);

  // Update notification when locations change
  useEffect(() => {
    if (locations.length > 0) {
      updateLocationNotification(locations[0]);
    }
    // Animate layout changes
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  }, [locations]);

  const initApp = async () => {
    // Check and request permissions
    const hasPermission = await checkLocationPermission();

    if (!hasPermission) {
      const granted = await requestLocationPermission();
      setPermissionGranted(granted);

      if (!granted) {
        showPermissionDeniedAlert();
      }
    } else {
      setPermissionGranted(true);
    }

    // Request notification permission
    await requestNotificationPermission();

    // Initialize notifications
    await initNotifications();

    // Hide splash screen after initialization
    await BootSplash.hide({ fade: true });
  };

  const handleRefresh = useCallback(async () => {
    if (!permissionGranted) {
      showPermissionDeniedAlert();
      return;
    }

    try {
      const newLocation = await refreshLocation();
      if (newLocation) {
        setHighlightedId(newLocation.id);
        // Clear highlight after 3 seconds
        setTimeout(() => setHighlightedId(null), 3000);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to get current location');
    }
  }, [permissionGranted, refreshLocation]);

  return (
    <LinearGradient
      colors={['#4c669f', '#3b5998', '#192f6a']}
      style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Pinbolt</Text>
            <Text style={styles.headerSubtitle}>
              {locations.length} snapshot{locations.length !== 1 && 's'}
            </Text>
          </View>
          <View style={styles.headerIconContainer}>
            <Icon name="map-marker-radius" size={30} color="#fff" />
          </View>
        </View>

        {/* Permission denied message */}
        {!permissionGranted && (
          <View style={styles.permissionCard}>
            <Icon name="alert-circle" size={24} color="#856404" style={styles.permissionIcon} />
            <View style={styles.permissionContent}>
              <Text style={styles.permissionTitle}>Location Permission Required</Text>
              <Text style={styles.permissionText}>
                Please grant location permission to use this app.
              </Text>
              <TouchableOpacity
                style={styles.permissionButton}
                onPress={showPermissionDeniedAlert}>
                <Text style={styles.permissionButtonText}>Grant Permission</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Error message */}
        {error && (
          <View style={styles.errorCard}>
            <Icon name="alert-octagon" size={20} color="#721c24" style={styles.errorIcon} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Location list */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#fff"
              title="Pull to refresh"
              titleColor="#fff"
            />
          }
        >
          {locations.length === 0 && (
            <View style={styles.emptyState}>
              <Icon name="map-search-outline" size={64} color="rgba(255,255,255,0.5)" />
              <Text style={styles.emptyStateText}>
                No locations yet. Tap the refresh button to get started!
              </Text>
            </View>
          )}

          {locations.map(location => (
            <LocationCard
              key={location.id}
              location={location}
              isHighlighted={location.id === highlightedId}
              onTogglePin={() => togglePin(location.id)}
              onDelete={() => deleteLocation(location.id)}
              onUpdateName={(name) => updateLocationName(location.id, name)}
            />
          ))}
        </ScrollView>

        {/* Floating refresh button - kept for accessibility/ease of use */}
        <TouchableOpacity
          style={[styles.fab, isRefreshing && styles.fabDisabled]}
          onPress={handleRefresh}
          disabled={isRefreshing}
          activeOpacity={0.8}>
          {isRefreshing ? (
            <ActivityIndicator color="#4c669f" size="small" />
          ) : (
            <Icon name="refresh" size={30} color="#4c669f" />
          )}
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Platform.OS === 'android' ? 30 : 0,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
    fontWeight: '500',
  },
  headerIconContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  permissionCard: {
    backgroundColor: '#fff3cd',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  permissionIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  permissionContent: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#856404',
    marginBottom: 4,
  },
  permissionText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 12,
    lineHeight: 20,
  },
  permissionButton: {
    backgroundColor: '#ffc107',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  permissionButtonText: {
    color: '#212121',
    fontSize: 14,
    fontWeight: '700',
  },
  errorCard: {
    backgroundColor: '#f8d7da',
    margin: 16,
    padding: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  errorIcon: {
    marginRight: 10,
  },
  errorText: {
    color: '#721c24',
    fontSize: 14,
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyStateText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 24,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  fabDisabled: {
    opacity: 0.7,
  },
});

export default App;
