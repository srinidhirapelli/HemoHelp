import { useEffect, useState } from "react";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconRetinaUrl from "leaflet/dist/images/marker-icon-2x.png";
import shadowUrl from "leaflet/dist/images/marker-shadow.png";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  title: string;
  subtitle?: string;
  variant?: "primary" | "default";
}

interface MapViewProps {
  points: MapPoint[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

type ReactLeafletModule = typeof import("react-leaflet");

export function MapView({ points, center, zoom = 11, className }: MapViewProps) {
  const [leafletComponents, setLeafletComponents] = useState<ReactLeafletModule | null>(null);
  const fallbackCenter: [number, number] =
    center ?? (points[0] ? [points[0].lat, points[0].lng] : [14.4426, 79.9865]);
  const containerClass =
    className ?? "h-[420px] w-full overflow-hidden rounded-xl border border-border";

  useEffect(() => {
    let active = true;

    Promise.all([import("leaflet"), import("react-leaflet")]).then(([leaflet, components]) => {
      leaflet.default.Icon.Default.mergeOptions({
        iconUrl,
        iconRetinaUrl,
        shadowUrl,
      });

      if (active) {
        setLeafletComponents(components);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  if (!leafletComponents) {
    return (
      <div
        className={`${containerClass} grid place-items-center bg-surface text-sm text-muted-foreground`}
      >
        Loading map...
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup, CircleMarker } = leafletComponents;

  return (
    <div className={containerClass}>
      <MapContainer
        center={fallbackCenter}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((p) =>
          p.variant === "primary" ? (
            <CircleMarker
              key={p.id}
              center={[p.lat, p.lng]}
              radius={10}
              pathOptions={{ color: "#dc2626", fillColor: "#dc2626", fillOpacity: 0.85, weight: 2 }}
            >
              <Popup>
                <strong>{p.title}</strong>
                {p.subtitle && <div>{p.subtitle}</div>}
              </Popup>
            </CircleMarker>
          ) : (
            <Marker key={p.id} position={[p.lat, p.lng]}>
              <Popup>
                <strong>{p.title}</strong>
                {p.subtitle && <div>{p.subtitle}</div>}
              </Popup>
            </Marker>
          ),
        )}
      </MapContainer>
    </div>
  );
}
