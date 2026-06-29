import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";
import L from "leaflet";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";

// Fix marker icons
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function ChangeView({ center }) {
  const map = useMap();

  useEffect(() => {
    map.setView(center, 13);
  }, [center]);

  return null;
}

const IssueMap = () => {
  const navigate = useNavigate();

  const [issues, setIssues] = useState([]);

  const [userLocation, setUserLocation] = useState([
    28.6139,
    77.2090,
  ]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setUserLocation([
          position.coords.latitude,
          position.coords.longitude,
        ]);
      });
    }

    const fetchIssues = async () => {
      try {
        const res = await api.get("/issues");
        setIssues(res.data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchIssues();
  }, []);

  return (
    <div className="pt-16">
      <MapContainer
        center={userLocation}
        zoom={13}
        style={{
          height: "calc(100vh - 64px)",
          width: "100%",
        }}
      >
        <ChangeView center={userLocation} />

        <TileLayer
          attribution="© OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {issues.map((issue) => (
          <Marker
            key={issue.id}
            position={[issue.latitude, issue.longitude]}
          >
            <Popup>
              <div className="w-52">
                <img
                  src={issue.imageURL}
                  alt=""
                  className="w-full h-28 object-cover rounded"
                />

                <h3 className="font-bold mt-2">
                  {issue.title}
                </h3>

                <p>{issue.category}</p>

                <p className="text-red-500 font-semibold">
                  {issue.priority}
                </p>

                <button
                  onClick={() =>
                    navigate(`/issue/${issue.id}`)
                  }
                  className="text-blue-600 flex items-center gap-1 mt-2"
                >
                  Details
                  <ExternalLink size={15} />
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default IssueMap;