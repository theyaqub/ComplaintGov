import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';

interface LocationPickerProps {
    onLocationSelect: (lat: number, lng: number) => void;
    initialLocation?: { lat: number; lng: number } | null;
}

export function LocationPicker({ onLocationSelect, initialLocation }: LocationPickerProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);
    const [selectedPos, setSelectedPos] = useState<{ lat: number; lng: number } | null>(
        initialLocation || null
    );

    useEffect(() => {
        if (!mapRef.current) return;

        // Initialize map if not already initialized
        if (!mapInstanceRef.current) {
            const defaultCenter: L.LatLngExpression = [28.6139, 77.2090]; // New Delhi
            const initialCenter = initialLocation
                ? [initialLocation.lat, initialLocation.lng] as L.LatLngExpression
                : defaultCenter;

            const map = L.map(mapRef.current).setView(initialCenter, 13);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            // Fix for default marker icon
            const defaultIcon = L.icon({
                iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
            });

            // Click handler
            map.on('click', (e) => {
                const { lat, lng } = e.latlng;

                if (markerRef.current) {
                    markerRef.current.setLatLng([lat, lng]);
                } else {
                    markerRef.current = L.marker([lat, lng], { icon: defaultIcon }).addTo(map);
                }

                setSelectedPos({ lat, lng });
                onLocationSelect(lat, lng);
            });

            mapInstanceRef.current = map;
        }

        // Update marker if initialLocation changes or is set
        if (initialLocation && mapInstanceRef.current) {
            const { lat, lng } = initialLocation;
            if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
            } else {
                // Fix for default marker icon
                const defaultIcon = L.icon({
                    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                });
                markerRef.current = L.marker([lat, lng], { icon: defaultIcon }).addTo(mapInstanceRef.current);
            }
            mapInstanceRef.current.setView([lat, lng], 13);
        }

        // Cleanup
        return () => {
            // We don't destroy the map here to avoid issues with double-rendering in Strict Mode
            // but in a real app you might want to consider proper cleanup
        };
    }, []);

    const handleGetCurrentLocation = () => {
        if (!navigator.geolocation || !mapInstanceRef.current) return;

        navigator.geolocation.getCurrentPosition((pos) => {
            const { latitude, longitude } = pos.coords;

            if (markerRef.current) {
                markerRef.current.setLatLng([latitude, longitude]);
            } else {
                const defaultIcon = L.icon({
                    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                });
                markerRef.current = L.marker([latitude, longitude], { icon: defaultIcon }).addTo(mapInstanceRef.current!);
            }

            mapInstanceRef.current!.setView([latitude, longitude], 15);
            setSelectedPos({ lat: latitude, lng: longitude });
            onLocationSelect(latitude, longitude);
        });
    };

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <label className="block text-sm font-medium text-gray-700">
                    Pin Location on Map
                </label>
                <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                    <MapPin size={16} />
                    Use Current Location
                </button>
            </div>

            <div
                ref={mapRef}
                className="h-[300px] w-full rounded-lg overflow-hidden border border-gray-300 shadow-sm relative z-0"
            />

            {selectedPos && (
                <p className="text-xs text-gray-500">
                    Selected: {selectedPos.lat.toFixed(6)}, {selectedPos.lng.toFixed(6)}
                </p>
            )}

            <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                Note: If map doesn't load seamlessly, please refresh the page.
            </div>
        </div>
    );
}
