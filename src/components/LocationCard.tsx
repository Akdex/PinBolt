import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
    Platform,
    TextInput,
    Alert,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LocationSnapshot } from '../utils/types';
import {
    formatTimestamp,
    formatAddress,
    formatCoordinates,
} from '../utils/formatters';

interface LocationCardProps {
    location: LocationSnapshot;
    isHighlighted?: boolean;
    onTogglePin: () => void;
    onDelete: () => void;
    onUpdateName: (name: string) => void;
}

export function LocationCard({
    location,
    isHighlighted,
    onTogglePin,
    onDelete,
    onUpdateName
}: LocationCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [name, setName] = useState(location.name || '');

    const handleDelete = () => {
        Alert.alert(
            'Delete Location',
            'Are you sure you want to delete this location snapshot?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: onDelete },
            ]
        );
    };

    const handleNameSubmit = () => {
        if (name !== location.name) {
            onUpdateName(name);
        }
    };

    const address = formatAddress(
        location.city,
        location.state,
        location.country,
        location.postalCode
    );
    const coords = formatCoordinates(location.latitude, location.longitude);
    const time = formatTimestamp(location.timestamp);

    const openInMaps = () => {
        const url = `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}`;
        Linking.openURL(url);
    };

    return (
        <TouchableOpacity
            style={[
                styles.card,
                isHighlighted && styles.cardHighlighted,
                isExpanded && styles.cardExpanded,
            ]}
            onPress={() => setIsExpanded(!isExpanded)}
            activeOpacity={0.9}>

            <View style={styles.contentContainer}>
                <View style={styles.header}>
                    <View style={styles.locationIconContainer}>
                        <Icon name="map-marker" size={24} color="#4c669f" />
                    </View>
                    <View style={styles.headerText}>
                        <TextInput
                            style={styles.nameInput}
                            placeholder="Location Name (Optional)"
                            value={name}
                            onChangeText={setName}
                            onEndEditing={handleNameSubmit}
                            placeholderTextColor="#9e9e9e"
                        />
                        <Text style={styles.city} numberOfLines={1}>{location.city || 'Unknown'}</Text>
                        <View style={styles.timeContainer}>
                            <Icon name="clock-outline" size={12} color="#757575" style={styles.timeIcon} />
                            <Text style={styles.time}>{time}</Text>
                        </View>
                    </View>

                    <TouchableOpacity onPress={onTogglePin} style={styles.iconButton}>
                        <Icon
                            name={location.isPinned ? "pin" : "pin-outline"}
                            size={22}
                            color={location.isPinned ? "#2196f3" : "#9e9e9e"}
                        />
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleDelete} style={styles.iconButton}>
                        <Icon name="trash-can-outline" size={22} color="#ff5252" />
                    </TouchableOpacity>

                    <Icon
                        name={isExpanded ? "chevron-up" : "chevron-down"}
                        size={24}
                        color="#9e9e9e"
                    />
                </View>

                <View style={styles.addressContainer}>
                    <Text style={styles.address}>
                        {location.state && `${location.state}, `}
                        {location.country || 'Unknown Country'}
                    </Text>
                    {location.postalCode && (
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{location.postalCode}</Text>
                        </View>
                    )}
                </View>

                {isExpanded && (
                    <View style={styles.expandedContent}>
                        <View style={styles.coordinatesContainer}>
                            <Icon name="crosshairs-gps" size={16} color="#424242" style={styles.coordIcon} />
                            <Text style={styles.coordinates}>{coords}</Text>
                        </View>

                        <TouchableOpacity style={styles.mapButton} onPress={openInMaps} activeOpacity={0.8}>
                            <LinearGradient
                                colors={['#4c669f', '#3b5998']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradientButton}
                            >
                                <Icon name="google-maps" size={18} color="#fff" style={styles.mapButtonIcon} />
                                <Text style={styles.mapButtonText}>Open in Maps</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

// We need to import LinearGradient here as well since we use it in the component
// But since we can't easily change imports in this replace block without potentially breaking things if imports are different
// I'll assume LinearGradient is available- [x] UI Overhaul <!-- id: 2 -->it.
// Wait, I missed adding the import for LinearGradient in this file.
// I will add a comment to fix it in the next step or just add it now if I can.
// Actually, I can just use a normal View for the button background if I don't want to add the import, 
// OR I can add the import. Let's add the import.
// I will rewrite the imports section in a separate tool call if needed, but here I am replacing the whole file content mostly.

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 20,
        marginHorizontal: 16,
        marginVertical: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.5)',
        overflow: 'hidden',
    },
    cardHighlighted: {
        backgroundColor: '#fff',
        borderColor: '#4c669f',
        borderWidth: 2,
    },
    cardExpanded: {
        backgroundColor: '#fff',
    },
    contentContainer: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    locationIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#e8eaf6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    headerText: {
        flex: 1,
        marginRight: 8,
    },
    nameInput: {
        fontSize: 16,
        fontWeight: '600',
        color: '#212121',
        padding: 0,
        marginBottom: 2,
    },
    city: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1a237e',
        marginBottom: 2,
    },
    iconButton: {
        padding: 8,
    },
    timeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    timeIcon: {
        marginRight: 4,
    },
    time: {
        fontSize: 12,
        color: '#757575',
        fontWeight: '500',
    },
    addressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    address: {
        fontSize: 15,
        color: '#455a64',
        marginRight: 8,
    },
    badge: {
        backgroundColor: '#eceff1',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#cfd8dc',
    },
    badgeText: {
        fontSize: 11,
        color: '#546e7a',
        fontWeight: '600',
    },
    expandedContent: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    coordinatesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        backgroundColor: '#f5f5f5',
        padding: 8,
        borderRadius: 8,
    },
    coordIcon: {
        marginRight: 8,
    },
    coordinates: {
        fontSize: 13,
        color: '#424242',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    },
    mapButton: {
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#4c669f',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    gradientButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapButtonIcon: {
        marginRight: 8,
    },
    mapButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
});
