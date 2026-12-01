"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { KINDS, directionsUrl, formatDistance } from "@/lib/osm";

const pinIcon = (kind, selected) => {
  const k = KINDS[kind];
  const size = selected ? 40 : 30;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${k.color};display:grid;place-items:center;font-size:${selected ? 20 : 15}px;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,.25);${selected ? "transform:translateY(-2px)" : ""}">${k.emoji}</div>`,
  });
};

const youIcon = L.divIcon({
  className: "",
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  html: `<div style="width:22px;height:22px;border-radius:9999px;background:#2563eb;border:4px solid white;box-shadow:0 0 0 6px rgba(37,99,235,.25)"></div>`,
});

function FitToRadius({ origin, radius }) {
  const map = useMap();
  useEffect(() => {
    map.fitBounds(L.latLng(origin.lat, origin.lon).toBounds(radius * 2), { padding: [16, 16] });
  }, [map, origin.lat, origin.lon, radius]);
  return null;
}

function FlyToSelected({ place }) {
  const map = useMap();
  useEffect(() => {
    if (place) map.flyTo([place.lat, place.lon], Math.max(map.getZoom(), 16), { duration: 0.6 });
  }, [map, place]);
  return null;
}

export default function NearbyMap({ origin, radius, places, selectedId, onSelect }) {
  const selected = useMemo(() => places.find((p) => p.id === selectedId), [places, selectedId]);

  return (
    <MapContainer
      center={[origin.lat, origin.lon]}
      zoom={14}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <FitToRadius origin={origin} radius={radius} />
      <FlyToSelected place={selected} />
      <Circle
        center={[origin.lat, origin.lon]}
        radius={radius}
        pathOptions={{ color: "#F2542D", weight: 1.5, fillColor: "#FFB627", fillOpacity: 0.06 }}
      />
      <Marker position={[origin.lat, origin.lon]} icon={youIcon} title="You are here" />
      {places.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lon]}
          icon={pinIcon(p.kind, p.id === selectedId)}
          zIndexOffset={p.id === selectedId ? 1000 : 0}
          title={p.name}
          eventHandlers={{ click: () => onSelect(p.id) }}
        >
          <Popup>
            <strong>{p.name}</strong>
            <br />
            {KINDS[p.kind].one} · {formatDistance(p.distance)}
            <br />
            <Link href={`/nearby/${p.id}`}>See menu →</Link>
            {" · "}
            <a href={directionsUrl(p)} target="_blank" rel="noopener noreferrer">
              Directions
            </a>
            {p.menuUrl && (
              <>
                {" · "}
                <a href={p.menuUrl} target="_blank" rel="noopener noreferrer nofollow">
                  View menu →
                </a>
              </>
            )}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
