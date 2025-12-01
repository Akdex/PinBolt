import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking,
} from 'react-native';
import { LocationSnapshot } from '../utils/types';
import {
    formatTimestamp,
    formatAddress,
    formatCoordinates,
} from '../utils/formatters';

interface LocationCardProps {
    location: LocationSnapshot;
    isHighlighted?: boolean;
}

export function LocationCard({ location, isHighlighted }: LocationCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);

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
            activeOpacity={0.7}>
            <View style={styles.header}>
                <Text style={styles.city}>{location.city || 'Unknown'}</Text>
                <Text style={styles.time}>{time}</Text>
            </View>

            <Text style={styles.address}>
                {location.state && `${location.state}, `}
                {location.country || 'Unknown Country'}
            </Text>

            {location.postalCode && (
                <Text style={styles.postalCode}>PIN: {location.postalCode}</Text>
            )}

            {isExpanded && (
                <View style={styles.expandedContent}>
                    <Text style={styles.coordinates}>{coords}</Text>
                    <TouchableOpacity style={styles.mapButton} onPress={openInMaps}>
                        <Text style={styles.mapButtonText}>Open in Maps</Text>
                    </TouchableOpacity>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    cardHighlighted: {
        backgroundColor: '#e3f2fd',
        borderWidth: 2,
        borderColor: '#2196f3',
    },
    cardExpanded: {
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    city: {
        fontSize: 18,
        fontWeight: '700',
        color: '#212121',
        flex: 1,
    },
    time: {
        fontSize: 12,
        color: '#757575',
        marginLeft: 8,
    },
    address: {
        fontSize: 14,
        color: '#616161',
        marginBottom: 4,
    },
    postalCode: {
        fontSize: 12,
        color: '#9e9e9e',
    },
    expandedContent: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    coordinates: {
        fontSize: 13,
        color: '#424242',
        fontFamily: 'monospace',
        marginBottom: 12,
    },
    mapButton: {
        backgroundColor: '#2196f3',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    mapButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
});
