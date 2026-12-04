"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";

export type MapPoint = { id: number; lat: number; lng: number; title: string; href?: string; subtitle?: string };

// CSS-only marker: avoids Leaflet's default PNG icons (which break under bundlers).
const pin = (highlight: boolean) =>
  L.divIcon({
    className: "",
    html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;border:3px solid #fff;background:${
      highlight ? "#e11d48" : "#be123c"
    };box-shadow:0 1px 4px rgba(0,0,0,.4)"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });

function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [30, 30], maxZoom: 16 });
  }, [map, points]);
  return null;
}

/**
 * OpenStreetMap tiles are fine for the demo. For production traffic switch to a commercial
 * tile provider (or Google Maps JS API) per the OSM tile usage policy.
 */
export default function ShopMap({ points, zoom = 16, className }: { points: MapPoint[]; zoom?: number; className?: string }) {
  const center: [number, number] = points.length ? [points[0].lat, points[0].lng] : [35.681, 139.767];
  return (
    <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className={className} style={{ zIndex: 0 }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={pin(points.length === 1)}>
          <Popup>
            {p.href ? (
              <a href={p.href} style={{ fontWeight: 700 }}>
                {p.title}
              </a>
            ) : (
              <strong>{p.title}</strong>
            )}
            {p.subtitle && <div style={{ fontSize: 11, color: "#666" }}>{p.subtitle}</div>}
          </Popup>
        </Marker>
      ))}
      <FitBounds points={points} />
    </MapContainer>
  );
}
