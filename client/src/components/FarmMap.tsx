import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import type { Farm } from "../data/farms";

type Props = {
  farms: Farm[];
  activeId: number | null;
  onSelect: (id: number) => void;
};

const PIN_EMOJI = "🍄";

function makePin(active: boolean) {
  const size = active ? 48 : 40;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div class="flex h-full w-full items-center justify-center rounded-full border-[3px] bg-white text-xl shadow-md ${
      active ? "border-main-dark" : "border-main"
    }">${PIN_EMOJI}</div>`,
  });
}

export default function FarmMap({ farms, activeId, onSelect }: Props) {
  return (
    <MapContainer
      center={[-33.0, 148.5]}
      zoom={6}
      className="h-[600px] w-full rounded-2xl"
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {farms.map((f) => (
        <Marker
          key={f.id}
          position={[f.lat, f.lng]}
          icon={makePin(f.id === activeId)}
          eventHandlers={{ click: () => onSelect(f.id) }}
        >
          <Tooltip direction="top" offset={[0, -22]}>
            <strong>{f.name}</strong>
            <br />
            {f.tags.join(", ")}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
