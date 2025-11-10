import { useEffect } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export default function Map() {
  useEffect(() => {
    const map = L.map('trip-map', {
      center: [20, 0],
      zoom: 3,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
    }).addTo(map)

    // Example marker
    const marker = L.marker([3.2028, 73.2207]).addTo(map)
    marker.bindPopup('<b>Maldives</b><br>Trip destination.').openPopup()

    return () => {
      map.remove()
    }
  }, [])

  return (
    <div
      id="trip-map"
      style={{
        height: '400px',
        width: '100%',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    ></div>
  )
}
