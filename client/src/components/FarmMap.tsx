import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import type { Farm } from "../data/farms";

// Interactive map of NSW showing one pin per farm.
// `activeId` is the farm currently highlighted (e.g. hovered in the list),
// and `onSelect` tells the parent when a pin is clicked.
type Props = {
  farms: Farm[];
  activeId: number | null;
  onSelect: (id: number) => void;
};

const PIN_EMOJI = "🍄";

// Build the round pin icon. The active pin gets a tinted background
// so it stands out from the others.
// Leaflet icons are plain HTML, so the markup is written as a string.
export function makePin(active: boolean) {
  const size = 40;
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div class="flex h-full w-full items-center justify-center rounded-full border-[3px] border-main text-xl shadow-md ${
      active ? "bg-main/70" : "bg-white"
    }">${PIN_EMOJI}</div>`,
  });
}

export default function FarmMap({ farms, activeId, onSelect }: Props) {
  return (
    // The map starts centred on NSW at a zoom that shows most of the state.
    <MapContainer
      center={[-33.0, 148.5]}
      zoom={6}
      className="h-[600px] w-full rounded-2xl"
    >
      {/* Base map images come from OpenStreetMap */}
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* One pin per farm: click selects it, hover shows its name and products */}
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
