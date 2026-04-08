/**
 * map.tsx - map component
 */
import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

type PinType = 'activity' | 'hotel' | 'flight' | 'rental' | 'trip' | 'rideshare'

type MapPin = {
  id?: string
  name: string
  type: PinType
  location?: string | null
  lat?: number | null
  lng?: number | null
  time?: string | null
}

const TYPE_COLOR: Record<PinType, string> = {
  activity: '#a47ed9',
  hotel: '#7ed984',
  rental: '#06394b',
  flight: '#38bdf8',
  trip: '#1e3a8a',
  rideshare: '#d97e96',
}

const TYPE_LABEL: Record<PinType, string> = {
  activity: 'Activities',
  hotel: 'Hotels',
  flight: 'Flights',
  rental: 'Rentals',
  trip: 'Trip',
  rideshare: 'Rideshares',
}

// makePinIcon - make a pin icon
function makePinIcon(color: string, size = 28, centerText?: string) {
  const h = Math.round(size * 1.28)
  const r = Math.round(size * 0.18)
  const cx = size / 2
  const cy = size / 2

  const textLayer = centerText
    ? `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${Math.round(
        size * 0.45,
      )}" fill="#fff" font-family="system-ui, -apple-system, Segoe UI, Roboto">
        ${centerText}
      </text>`
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff"/>`

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${h}" viewBox="0 0 ${size} ${h}">
    <path d="M${cx} 0C${size * 0.224} 0 0 ${size * 0.224} 0 ${cy}c0 ${
      size * 0.344
    } ${cx} ${size * 0.786} ${cx} ${size * 0.786}S${size} ${
      cy + size * 0.344
    } ${size} ${cy}C${size} ${size * 0.224} ${size * 0.776} 0 ${cx} 0z"
      fill="${color}" stroke="#fff" stroke-width="2"/>
    ${textLayer}
  </svg>`

  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [size, h],
    iconAnchor: [size / 2, h],
    popupAnchor: [0, -(h + 2)],
  })
}

const FLIGHT_ICON = makePinIcon(TYPE_COLOR.flight, 28, '✈')
// const TRIP_ICON = L.divIcon({
//   html: `<svg xmlns="http://www.w3.org/2000/svg" width="38" height="38" viewBox="0 0 38 38">
//     <circle cx="19" cy="19" r="17" fill="#0f172a" stroke="#fff" stroke-width="3"/>
//     <text x="19" y="25" text-anchor="middle" font-size="18" fill="#fff">⌂</text>
//   </svg>`,
//   className: '',
//   iconSize: [30, 38],
//   iconAnchor: [15, 38],
//   popupAnchor: [0, -40],
// })

const ICONS: Record<PinType, L.DivIcon> = {
  activity: makePinIcon(TYPE_COLOR.activity),
  hotel: makePinIcon(TYPE_COLOR.hotel),
  rental: makePinIcon(TYPE_COLOR.rental),
  flight: FLIGHT_ICON,
  trip: makePinIcon(TYPE_COLOR.trip),
  rideshare: makePinIcon(TYPE_COLOR.rideshare),
}

// Map - map component
export default function Map({
  pins,
  selectedPinId,
  onPinClick,
}: {
  pins: MapPin[]
  selectedPinId?: string | null
  onPinClick?: (pinId: string) => void
}) {
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)
  const pathLayerRef = useRef<L.LayerGroup | null>(null)
  const markersRef = useRef<Record<string, L.Marker>>({})

  const allTypes: PinType[] = [
    'activity',
    'hotel',
    'flight',
    'rental',
    'rideshare',
    'trip',
  ]

  const [visible, setVisible] = useState<Record<PinType, boolean>>({
    activity: true,
    hotel: true,
    flight: true,
    rental: true,
    trip: true,
    rideshare: true,
  })

  const [showPath, setShowPath] = useState(false)

  // Init map once
  useEffect(() => {
    if (mapRef.current) return
    const container = document.getElementById('trip-map')
    if (!container) return

    const map = L.map(container, { center: [20, 0], zoom: 3 })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
    }).addTo(map)

    mapRef.current = map
    layerRef.current = L.layerGroup().addTo(map)
    pathLayerRef.current = L.layerGroup().addTo(map)

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Redraw markers
  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return

    layer.clearLayers()

    const visiblePins = pins.filter(
      (p) => p.lat != null && p.lng != null && visible[p.type],
    )

    const newMarkers: Record<string, L.Marker> = {}
    visiblePins.forEach((p) => {
      const marker = L.marker([p.lat!, p.lng!], { icon: ICONS[p.type] })
        .addTo(layer)
        .bindTooltip(p.name, {
          direction: 'top',
          offset: [0, -(ICONS[p.type].options.iconSize as [number, number])[1]],
        })
        .bindPopup(
          `<b style="color:${TYPE_COLOR[p.type]}">${p.name}</b>${
            p.location
              ? `<br/><span style="color:#666;font-size:11px">${p.location}</span>`
              : ''
          }`,
        )
      if (p.id) {
        newMarkers[p.id] = marker
        if (onPinClick) {
          marker.on('click', () => onPinClick(p.id!))
        }
      }
    })
    markersRef.current = newMarkers

    if (visiblePins.length === 1) {
      map.setView([visiblePins[0].lat!, visiblePins[0].lng!], 10)
    } else if (visiblePins.length > 1) {
      map.fitBounds(
        L.latLngBounds(
          visiblePins.map((p) => [p.lat!, p.lng!] as [number, number]),
        ),
        { padding: [40, 40] },
      )
    }
  }, [pins, visible])

  // Open popup for selected pin
  useEffect(() => {
    if (!selectedPinId || !mapRef.current) return
    const marker = markersRef.current[selectedPinId]
    if (marker) {
      mapRef.current.panTo(marker.getLatLng())
      marker.openPopup()
    }
  }, [selectedPinId])

  // Route drawing
  useEffect(() => {
    const map = mapRef.current
    const pathLayer = pathLayerRef.current
    if (!map || !pathLayer) return

    pathLayer.clearLayers()
    if (!showPath) return

    const sorted = [...pins]
      .filter((p) => p.lat != null && p.lng != null)
      .sort((a, b) => {
        if (!a.time) return 1
        if (!b.time) return -1
        return new Date(a.time).getTime() - new Date(b.time).getTime()
      })

    if (sorted.length < 2) return

    for (let i = 0; i < sorted.length - 1; i++) {
      const a = sorted[i]
      const b = sorted[i + 1]
      L.polyline(
        [
          [a.lat!, a.lng!],
          [b.lat!, b.lng!],
        ],
        {
          color: '#4b44ce',
          weight: 2.5,
          opacity: 0.7,
          dashArray: '6 5',
        },
      ).addTo(pathLayer)
    }
  }, [showPath, pins])

  const presentTypes = allTypes.filter((t) =>
    pins.some((p) => p.type === t && p.lat != null && p.lng != null),
  )

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Toolbar */}
      <div
        style={{
          padding: '6px 10px',
          background: '#faf5ff',
          borderBottom: '1px solid #06394b',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '6px',
          alignItems: 'center',
        }}
      >
        {presentTypes.map((t) => (
          <button
            key={t}
            onClick={() => setVisible((v) => ({ ...v, [t]: !v[t] }))}
            style={{
              padding: '3px 9px',
              borderRadius: '999px',
              border: `1.5px solid ${TYPE_COLOR[t]}`,
              background: visible[t] ? TYPE_COLOR[t] : '#fff',
              color: visible[t] ? '#fff' : TYPE_COLOR[t],
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {TYPE_LABEL[t]}
          </button>
        ))}

        {presentTypes.length > 0 && (
          <div
            style={{
              width: 1,
              height: 20,
              background: '#06394b',
              margin: '0 2px',
            }}
          />
        )}

        <button
          onClick={() => setShowPath((v) => !v)}
          style={{
            padding: '3px 9px',
            borderRadius: '999px',
            border: '1.5px solid #06394b',
            background: showPath ? '#06394b' : '#fff',
            color: showPath ? '#fff' : '#06394b',
            fontSize: '11px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Route
        </button>
      </div>

      <div id="trip-map" style={{ flex: 1, width: '100%' }} />
    </div>
  )
}
