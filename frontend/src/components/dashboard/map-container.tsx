'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { CrimeData } from '@/lib/types';

interface MapProps {
  data: CrimeData[];
}

const Map = ({ data }: MapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Prevent double initialization
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    // Initialize map
    mapRef.current = L.map(mapContainerRef.current, {
      center: [-29.5, 24.5],
      zoom: 6,
      minZoom: 5,
      maxBounds: [
        [-35.0, 16.0],
        [-22.0, 33.0],
      ],
    });

    // Tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
    }).addTo(mapRef.current);

    // Fix default icon for markers
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    });

    // Add circle markers
    data.forEach((p) => {
      const radius = p.value < 100 ? 3 : p.value < 500 ? 5 : p.value < 1000 ? 7 : p.value < 5000 ? 10 : 15;

      L.circleMarker([p.lat, p.lng], {
        radius,
        color: 'hsl(var(--primary))',
        fillColor: 'hsl(var(--primary))',
        fillOpacity: 0.5,
        weight: 1,
      }).bindPopup(`
        <div>
          <p><b>${p.station}</b></p>
          <p><b>Category:</b> ${p.category}</p>
          <p><b>Reported Cases:</b> ${p.value.toLocaleString()}</p>
        </div>
      `).addTo(mapRef.current!);
    });

    // Cleanup on unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [data]);

  return <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />;
};

export default Map;
