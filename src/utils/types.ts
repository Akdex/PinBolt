/**
 * Location snapshot type
 */
export interface LocationSnapshot {
    id: string;
    timestamp: number;
    latitude: number;
    longitude: number;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    name?: string;
    isPinned?: boolean;
}
