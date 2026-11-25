import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./LibraryDirections.css";


const libraryIcon = L.divIcon({
  className: "library-map-pin",
  html: `<span>📚</span>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});


const userIcon = L.divIcon({
  className: "library-map-pin library-map-pin-user",
  html: `<span>📍</span>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18]
});


export default function LibraryDirections({ library }) {
  const [isOpen, setIsOpen] = useState(false);
  const [route, setRoute] = useState([]);
  const [distance, setDistance] = useState("");
  const [duration, setDuration] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const coordinates = library?.location?.coordinates;


  const hasLibraryLocation =
    Array.isArray(coordinates) &&
    coordinates.length === 2 &&
    coordinates.every(
      (value) =>
        typeof value === "number" &&
        Number.isFinite(value)
    );


  if (!hasLibraryLocation) {
    return null;
  }


  const libraryPosition = [
    coordinates[1],
    coordinates[0]
  ];


  const openDirections = () => {
    setIsOpen(true);
    setError("");
    setRoute([]);
    setDistance("");
    setDuration("");
  };


  const showRoute = () => {
    setLoading(true);
    setError("");


    if (!navigator.geolocation) {
      setLoading(false);
      setError(
        "Your browser does not support location."
      );
      return;
    }


    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userPosition = [
          position.coords.latitude,
          position.coords.longitude
        ];


        try {
          const response = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${userPosition[1]},${userPosition[0]};${libraryPosition[1]},${libraryPosition[0]}?overview=full&geometries=geojson`
          );


          const data = await response.json();


          if (
            data.code !== "Ok" ||
            !data.routes?.length
          ) {
            throw new Error("Route not found");
          }


          const routeData = data.routes[0];


          setRoute(
            routeData.geometry.coordinates.map(
              (point) => [point[1], point[0]]
            )
          );


          setDistance(
            `${(routeData.distance / 1000).toFixed(1)} km`
          );


          setDuration(
            `${Math.round(routeData.duration / 60)} min`
          );
        } catch {
          setError(
            "Could not find a route to this library."
          );
        } finally {
          setLoading(false);
        }
      },
      () => {
        setLoading(false);
        setError(
          "Location permission is required to show directions."
        );
      }
    );
  };


  return (
    <>
      <button
        type="button"
        className="library-directions-button"
        onClick={openDirections}
      >
        Get directions
      </button>


      {isOpen && (
        <div className="library-map-overlay">
          <div className="library-map-modal">
            <div className="library-map-header">
              <div>
                <p>DIRECTIONS</p>
                <h3>{library.name}</h3>
              </div>


              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close directions"
              >
                ✕
              </button>
            </div>


            <div className="library-map-actions">
              <button
                type="button"
                onClick={showRoute}
                disabled={loading}
              >
                {loading
                  ? "Finding route…"
                  : "Show my route"}
              </button>


              {(distance || duration) && (
                <span>
                  {distance} · {duration}
                </span>
              )}
            </div>


            {error && (
              <p className="library-map-error">
                {error}
              </p>
            )}


            <div className="library-map-holder">
              <MapContainer
                center={libraryPosition}
                zoom={14}
                scrollWheelZoom
                className="library-map"
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />


                <Marker
                  position={libraryPosition}
                  icon={libraryIcon}
                >
                  <Popup>
                    {library.name}
                  </Popup>
                </Marker>


                {route.length > 0 && (
                  <>
                    <Polyline
                      positions={route}
                      pathOptions={{
                        color: "#b9dc99",
                        weight: 5
                      }}
                    />


                    <Marker
                      position={route[0]}
                      icon={userIcon}
                    >
                      <Popup>
                        Your location
                      </Popup>
                    </Marker>
                  </>
                )}
              </MapContainer>
            </div>
          </div>
        </div>
      )}
    </>
  );
}