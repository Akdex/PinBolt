import React, { useEffect, useState } from 'react';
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
} from 'react-native';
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

function App(): React.JSX.Element {
  const { locations, isRefreshing, error, refreshLocation } = useLocations();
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
  };

  const handleRefresh = async () => {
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
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live Locations</Text>
        <Text style={styles.headerSubtitle}>
          {locations.length} snapshot{locations.length !== 1 && 's'}
        </Text>
      </View>

      {/* Permission denied message */}
      {!permissionGranted && (
        <View style={styles.permissionCard}>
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
      )}

      {/* Error message */}
      {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Location list */}
      <ScrollView style={styles.scrollView}>
        {locations.length === 0 && (
          <View style={styles.emptyState}>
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
          />
        ))}
      </ScrollView>

      {/* Floating refresh button */}
      <TouchableOpacity
        style={[styles.fab, isRefreshing && styles.fabDisabled]}
        onPress={handleRefresh}
        disabled={isRefreshing}
        activeOpacity={0.8}>
        {isRefreshing ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.fabIcon}>↻</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#757575',
  },
  permissionCard: {
    backgroundColor: '#fff3cd',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  permissionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  permissionText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 12,
  },
  permissionButton: {
    backgroundColor: '#ffc107',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  permissionButtonText: {
    color: '#212121',
    fontSize: 14,
    fontWeight: '600',
  },
  errorCard: {
    backgroundColor: '#f8d7da',
    margin: 16,
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  errorText: {
    color: '#721c24',
    fontSize: 14,
  },
  scrollView: {
    flex: 1,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#9e9e9e',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2196f3',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabDisabled: {
    backgroundColor: '#90caf9',
  },
  fabIcon: {
    fontSize: 32,
    color: '#fff',
    fontWeight: '700',
  },
});

export default App;
