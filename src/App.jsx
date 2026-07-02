import { useState, useEffect} from "react"
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { useMap } from 'react-leaflet'

function FlyToLocation({ lat, lon }) {
  const map = useMap()
  map.flyTo([lat, lon], 13)
  return null
}

function App() {
  const [ipData, setIpData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState("")
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/')

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`)
        }

        const result = await response.json()
        setIpData(result)
        setLoading(false)
        console.log(result)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const searchIP = async () => {
    if (!searchInput) return

    setSearching (true)
    try {
      const response = await fetch(`https://ipapi.co/${searchInput}/json/`)
      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)
      const result = await response.json()
      setIpData(result)
    } catch (err) {
      setError(err.message)
    }
    setSearching(false)
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p>Error: {error}</p>

  return (
    <div>
      <h1>IP Finder</h1>
      <input
        type="text"
        placeholder="Enter any IP address..."
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
      />
      <button onClick={searchIP}>
        {searching ? "Searching..." : "Search"}
      </button>
      <dl>
        <dt>IP Address</dt>
        {ipData && (
          <>
            <dd>IP: {ipData.ip}</dd>
            <dd>City: {ipData.city}</dd>
            <dd>Region:{ipData.region}</dd>
            <dd>Country: {ipData.country_name}</dd>
            <dd>ISP: {ipData.org}</dd>
            <dd>Coordinates: {ipData.latitude}, {ipData.longitude}</dd>
          </>
        )}
      </dl>
      <MapContainer
        center={[ipData.latitude, ipData.longitude]}
        zoom={13}
        style={{height: "400px", width: "100%"}}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© OpenStreetMap contributors'
        />
        <FlyToLocation lat={ipData.latitude} lon={ipData.longitude} />
        <Marker position={[ipData.latitude, ipData.longitude]}>
         <Popup>
          {ipData.city}, {ipData.region}, {ipData.country_name}
         </Popup>
        </Marker>
      </MapContainer>
  </div>
  )
}

export default App
