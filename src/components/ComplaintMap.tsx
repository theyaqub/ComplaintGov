import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Complaint } from '../lib/database.types';

// Fix for default marker icons and custom icons
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

interface ComplaintMapProps {
    complaints: Complaint[];
    onSelectComplaint: (complaint: Complaint) => void;
}

export function ComplaintMap({ complaints, onSelectComplaint }: ComplaintMapProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markersRef = useRef<L.Marker[]>([]);

    useEffect(() => {
        if (!mapRef.current) return;

        // Initialize map
        if (!mapInstanceRef.current) {
            const defaultCenter: L.LatLngExpression = [28.6139, 77.2090];
            const map = L.map(mapRef.current).setView(defaultCenter, 11);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            mapInstanceRef.current = map;
        }

        // Clear existing markers
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        // Add new markers
        const complaintsWithLocation = complaints.filter(c => c.latitude && c.longitude);

        if (complaintsWithLocation.length > 0 && mapInstanceRef.current) {
            const createIcon = (colorUrl: string) => L.icon({
                iconUrl: colorUrl,
                shadowUrl: markerShadow,
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            });

            const icons = {
                open: createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png'),
                in_progress: createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png'),
                resolved: createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png'),
                default: createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png'),
                user: createIcon('https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png')
            };

            const bounds = L.latLngBounds(complaintsWithLocation.map(c => [Number(c.latitude), Number(c.longitude)]));

            complaintsWithLocation.forEach(complaint => {
                const marker = L.marker(
                    [Number(complaint.latitude), Number(complaint.longitude)],
                    { icon: icons[complaint.status as keyof typeof icons] || icons.default }
                ).addTo(mapInstanceRef.current!);

                // Create popup content
                const popupContent = document.createElement('div');
                popupContent.className = 'p-1 min-w-[200px]';
                popupContent.innerHTML = `
                    <div class="flex justify-between items-start mb-2">
                        <span class="font-mono text-xs font-bold text-gray-500">#${complaint.id.slice(0, 6).toUpperCase()}</span>
                        <span class="px-2 py-0.5 text-xs rounded-full border ${complaint.status === 'open' ? 'bg-red-100 text-red-800 border-red-200' :
                        complaint.status === 'in_progress' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                            'bg-green-100 text-green-800 border-green-200'
                    }">${complaint.status.replace('_', ' ')}</span>
                    </div>
                    <h4 class="font-bold text-sm text-navy mb-1">${complaint.category.replace('_', ' ')}</h4>
                    <p class="text-xs text-gray-600 line-clamp-2 mb-2">${complaint.description.substring(0, 100)}...</p>
                    ${complaint.image_url ? `<img src="${complaint.image_url}" class="w-full h-24 object-cover rounded mb-2 border border-gray-100" />` : ''}
                    <div class="text-xs text-gray-500 mb-3">${new Date(complaint.created_at).toLocaleDateString()}</div>
                    <a href="https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}" 
                       target="_blank" 
                       rel="noopener noreferrer"
                       class="block w-full text-center px-4 py-2 bg-white text-navy border border-navy rounded hover:bg-navy-50 text-xs font-bold transition-colors"
                    >
                        View on Google Maps
                    </a>
                `;

                // Add click listener to select complaint in parent
                marker.on('click', () => {
                    onSelectComplaint(complaint);
                });

                marker.bindPopup(popupContent);
                markersRef.current.push(marker);
            });

            // Auto-locate user and find nearest
            if ("geolocation" in navigator) {
                navigator.geolocation.getCurrentPosition((position) => {
                    const { latitude, longitude } = position.coords;

                    if (mapInstanceRef.current) {
                        // User marker
                        const userMarker = L.marker([latitude, longitude], {
                            icon: icons.user,
                            title: "You are here"
                        }).addTo(mapInstanceRef.current);
                        userMarker.bindPopup('<div class="text-xs font-bold">You are here</div>').openPopup();
                        markersRef.current.push(userMarker);

                        // Find nearest complaint
                        let minDistance = Infinity;
                        let nearestComplaint: Complaint | null = null;

                        complaintsWithLocation.forEach(complaint => {
                            const dist = mapInstanceRef.current!.distance(
                                [latitude, longitude],
                                [Number(complaint.latitude), Number(complaint.longitude)]
                            );
                            if (dist < minDistance) {
                                minDistance = dist;
                                nearestComplaint = complaint;
                            }
                        });

                        if (nearestComplaint) {
                            onSelectComplaint(nearestComplaint as Complaint);
                            // Fit bounds to include user and nearest complaint
                            const group = L.featureGroup([
                                L.marker([latitude, longitude]),
                                L.marker([Number((nearestComplaint as Complaint).latitude), Number((nearestComplaint as Complaint).longitude)])
                            ]);
                            mapInstanceRef.current.fitBounds(group.getBounds(), { padding: [50, 50] });
                        } else {
                            mapInstanceRef.current.setView([latitude, longitude], 13);
                        }
                    }
                }, (error) => {
                    console.log("Geolocation error:", error);
                    mapInstanceRef.current?.fitBounds(bounds, { padding: [50, 50] });
                });
            } else {
                mapInstanceRef.current?.fitBounds(bounds, { padding: [50, 50] });
            }
        }

    }, [complaints, onSelectComplaint]);

    return (
        <div className="h-[600px] w-full rounded-xl overflow-hidden shadow-sm border border-gray-200 z-0 relative">
            <div ref={mapRef} style={{ height: '100%', width: '100%' }} />

            {/* Map Legend */}
            <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-lg z-[1000] border border-gray-200">
                <h5 className="text-xs font-bold text-gray-700 mb-2">Map Legend</h5>
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png" className="w-4 h-6" alt="" />
                        <span className="text-xs text-gray-600">Open</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png" className="w-4 h-6" alt="" />
                        <span className="text-xs text-gray-600">In Progress</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <img src="https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png" className="w-4 h-6" alt="" />
                        <span className="text-xs text-gray-600">Resolved</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
