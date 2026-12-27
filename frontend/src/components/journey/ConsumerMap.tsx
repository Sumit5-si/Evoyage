import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ConsumerTrip, EV, Station, Charger, Assignment } from '../../types';
import { Layers, Zap } from 'lucide-react';

interface ConsumerMapProps {
  trip: ConsumerTrip | null;
  userCoords?: { lat: number; lng: number } | null;
  onSelectStation?: (stationId: string) => void;
  showRoute?: boolean;
  originName?: string;
  destinationName?: string;
  evs?: EV[];
  stations?: Station[];
  chargers?: Charger[];
  assignments?: Assignment[];
}

// Multi-EV Car Color Palette
const EV_COLORS: Record<string, string> = {
  'EV-01': '#EF4444', // Ruby Red
  'EV-02': '#0EA5E9', // Electric Blue
  'EV-03': '#10B981', // Emerald Green
  'EV-04': '#F59E0B', // Amber Gold
  'EV-05': '#8B5CF6'  // Neon Purple
};

// Custom Leaflet Pin Icon
const createPinIcon = (color: string, label: string, sublabel?: string) =>
  L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="
        background-color: ${color};
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 11px;
        font-weight: 700;
        box-shadow: 0 2px 8px rgba(0,0,0,0.35);
        border: 2px solid white;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        white-space: nowrap;
      ">
        <span>${label}</span>
        ${sublabel ? `<span style="font-size: 9px; opacity: 0.9; font-weight: 500;">${sublabel}</span>` : ''}
      </div>
    `,
    iconSize: [110, sublabel ? 36 : 26],
    iconAnchor: [55, sublabel ? 18 : 13]
  });

// Multi-EV Fleet Marker (Color Coded with SOC badge)
// Perfectly anchored on the vehicle's road coordinates
const createFleetCarIcon = (
  evId: string,
  soc: number,
  isUserEv: boolean,
  status: string
) => {
  const color = isUserEv ? '#659287' : (EV_COLORS[evId] || '#3B82F6');
  const socColor = soc < 20 ? '#EF4444' : soc < 50 ? '#F59E0B' : '#10B981';

  return L.divIcon({
    className: `fleet-car-${evId}`,
    html: `
      <div style="
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 80px;
        cursor: pointer;
      ">
        <!-- Floating SOC & Identity Badge -->
        <div style="
          background-color: ${isUserEv ? '#1F2925' : '#0F172A'};
          color: white;
          padding: 2px 6px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 700;
          box-shadow: 0 2px 6px rgba(0,0,0,0.35);
          border: 1.5px solid ${isUserEv ? '#88BDA4' : color};
          white-space: nowrap;
          display: flex;
          align-items: center;
          gap: 3px;
          margin-bottom: 2px;
          line-height: 1.2;
        ">
          <span>${isUserEv ? '★ YOU' : evId}</span>
          <span style="color: ${socColor}; font-weight: 800;">${Math.round(soc)}%</span>
        </div>

        <!-- Car Circle - Center is exactly at [40px, 37px] -->
        <div style="
          width: ${isUserEv ? '32px' : '26px'};
          height: ${isUserEv ? '32px' : '26px'};
          border-radius: 50%;
          background: ${color};
          border: 2px solid white;
          box-shadow: 0 3px 8px rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: ${isUserEv ? '14px' : '11px'};
          ${isUserEv ? 'animation: pulse 2s infinite;' : ''}
        ">
          ${status === 'CHARGING' ? '⚡' : '🚗'}
        </div>
      </div>
    `,
    iconSize: [80, 56],
    iconAnchor: [40, isUserEv ? 37 : 33],
    popupAnchor: [0, isUserEv ? -40 : -35]
  });
};

const userLocationIcon = L.divIcon({
  className: 'user-loc-marker',
  html: `
    <div style="
      background-color: #3B82F6;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 0 4px rgba(59,130,246,0.35);
    "></div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

// Map View Adjuster
const MapCenterController: React.FC<{ center: [number, number]; zoom?: number }> = ({ center, zoom = 9 }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true });
    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  }, [center[0], center[1], zoom]);
  return null;
};

export const ConsumerMap: React.FC<ConsumerMapProps> = ({
  trip,
  userCoords,
  showRoute = true,
  originName,
  destinationName,
  evs = [],
  stations = [],
  chargers = [],
  assignments = []
}) => {
  const defaultCenter: [number, number] = [23.05, 76.60];

  // Map Tile Style State: Google Roadmap (default) vs Satellite vs Terrain
  const [mapStyle, setMapStyle] = useState<'roadmap' | 'satellite' | 'terrain'>('roadmap');

  const evLat = trip?.corridor_progress?.current_latitude || 22.7196;
  const evLng = trip?.corridor_progress?.current_longitude || 75.8577;

  // Station Coordinates
  const stationAPos: [number, number] = [22.985575, 76.295300];
  const stationBPos: [number, number] = [23.124325, 76.910565];
  const indorePos: [number, number] = [22.7196, 75.8577];
  const bhopalPos: [number, number] = [23.2599, 77.4126];

  // Dynamic Station Data from Multi-EV Coordinator API
  const stA = stations.find((s) => s.id === 'ST-A');
  const stB = stations.find((s) => s.id === 'ST-B');

  const stAQueue = stA?.queue_length ?? 2;
  const stBQueue = stB?.queue_length ?? 0;
  const stALoad = stA ? `${Math.round(stA.current_power_load_kw)} / ${stA.site_power_limit_kw} kW` : '180 / 250 kW';
  const stBLoad = stB ? `${Math.round(stB.current_power_load_kw)} / ${stB.site_power_limit_kw} kW` : '120 / 300 kW';

  // Authoritative Highway Route Waypoints (Indore -> Station A -> Station B -> Bhopal)
  // Perfectly synchronized with backend RoutingProvider.DETAILED_CORRIDOR_WAYPOINTS
  const synchronizedCorridorRoute: [number, number][] = [
    [22.7196, 75.8577],       // Indore Central Hub (km 0)
    [22.7650, 75.9320],      // MR-10 Toll (km 10)
    [22.8010, 76.0120],      // Manglia Bypass (km 18)
    [22.9200, 76.1200],      // Dewas City Bypass (km 38)
    [22.9550, 76.2050],      // Tonk Khurd Highway Crossing (km 48)
    [22.985575, 76.295300],  // ★ EVoyage Station A Plaza & Chargers (km 58)
    [23.0010, 76.4150],      // Gandhigram (km 72)
    [23.0195, 76.5332],      // Ashta Bypass Junction (km 88)
    [23.0650, 76.7200],      // Jawar Toll Plaza (km 108)
    [23.124325, 76.910565], // ★ EVoyage Station B Plaza & Chargers (km 128)
    [23.1800, 77.0500],      // Sehore City Bypass (km 146)
    [23.2100, 77.1850],      // Phanda Toll (km 162)
    [23.2350, 77.3000],      // Bairagarh / Bhopal West (km 176)
    [23.2599, 77.4126]       // Bhopal City Terminal (km 195)
  ];

  const polylineCoords = (trip?.current_route?.waypoints && trip.current_route.waypoints.length > 0)
    ? trip.current_route.waypoints
    : synchronizedCorridorRoute;

  const plannedStation = trip?.demo_state?.planned_station || 'ST-A';
  const hasAlternative = (trip?.alternatives?.length || 0) > 0;

  const isLive = trip && (trip.status === 'RUNNING' || trip.status === 'AT_CHARGER' || trip.status === 'CHARGING' || trip.status === 'COMPLETED');

  // Google Maps Tile URLs:
  // lyrs=m : Standard Google Maps Roadmap
  // lyrs=y : Google Hybrid (Satellite + Roads/Labels)
  // lyrs=p : Google Terrain
  const googleTileUrl = mapStyle === 'satellite'
    ? 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}'
    : mapStyle === 'terrain'
    ? 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}'
    : 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';

  return (
    <div className="w-full h-full relative z-0">

      {/* ── Top-Left: Google Maps Layer Toggle ── */}
      <div className="absolute top-3 left-3 z-[600] flex items-center space-x-1 bg-white/95 backdrop-blur-md px-2 py-1 rounded-xl shadow-md border border-[#B1D3B9] text-xs">
        <Layers className="w-3.5 h-3.5 text-[#659287]" />
        <span className="font-bold text-[#1F2925] pr-1">Google Maps:</span>
        <button
          type="button"
          onClick={() => setMapStyle('roadmap')}
          className={`px-2 py-0.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            mapStyle === 'roadmap'
              ? 'bg-[#659287] text-white'
              : 'text-[#6B7E76] hover:bg-gray-100'
          }`}
        >
          Map
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('satellite')}
          className={`px-2 py-0.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            mapStyle === 'satellite'
              ? 'bg-[#659287] text-white'
              : 'text-[#6B7E76] hover:bg-gray-100'
          }`}
        >
          Satellite
        </button>
        <button
          type="button"
          onClick={() => setMapStyle('terrain')}
          className={`px-2 py-0.5 rounded-lg font-semibold transition-colors cursor-pointer ${
            mapStyle === 'terrain'
              ? 'bg-[#659287] text-white'
              : 'text-[#6B7E76] hover:bg-gray-100'
          }`}
        >
          Terrain
        </button>
      </div>

      {/* ── Top-Right: Status Badge ── */}
      <div className="absolute top-3 right-3 z-[600] pointer-events-none">
        <div className="bg-white/95 backdrop-blur-md border border-[#B1D3B9] px-3 py-1.5 rounded-xl shadow-md text-[11px] font-bold text-[#1F2925] flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Google Maps • NH46 EV Corridor</span>
        </div>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={9}
        scrollWheelZoom={true}
        className="w-full h-full rounded-2xl"
      >
        {/* Google Maps Tiles */}
        <TileLayer
          key={mapStyle}
          attribution='&copy; Google Maps'
          url={googleTileUrl}
          maxZoom={20}
        />

        <MapCenterController center={defaultCenter} zoom={9} />

        {/* User Geolocation Marker (if enabled) */}
        {userCoords && (
          <Marker position={[userCoords.lat, userCoords.lng]} icon={userLocationIcon}>
            <Popup>
              <div className="text-xs font-semibold">Your Detected Location</div>
            </Popup>
          </Marker>
        )}

        {/* ── HIGHWAY CHARGING STATIONS (Dynamic data from Coordinator API) ── */}
        {/* Station A Marker */}
        <Marker
          position={stationAPos}
          icon={createPinIcon(
            trip?.demo_state?.failed_chargers?.includes('CH-A1')
              ? '#EF4444'
              : plannedStation === 'ST-A'
              ? '#659287'
              : '#88BDA4',
            'EVoyage Station A',
            `Dewas Bypass • ${stAQueue} queued`
          )}
        >
          <Popup>
            <div className="text-xs space-y-1">
              <strong className="text-[#1F2925]">EVoyage Station A (Dewas Bypass)</strong>
              <div className="text-[11px] text-[#6B7E76]">NH46 Highway km 58 (Sonkatch corridor)</div>
              <div className="text-[11px]">Bays: 4 Fast Bays (120kW & 60kW)</div>
              <div className="text-[11px] font-bold text-[#659287]">Load: {stALoad}</div>
              <div className="text-[11px] text-amber-700 font-bold">Queue: {stAQueue} EVs waiting</div>
              {trip?.demo_state?.failed_chargers?.includes('CH-A1') && (
                <div className="text-[11px] text-red-600 font-bold">CH-A1 Hardware Fault</div>
              )}
            </div>
          </Popup>
        </Marker>

        {/* Station B Marker */}
        <Marker
          position={stationBPos}
          icon={createPinIcon(
            plannedStation === 'ST-B'
              ? '#659287'
              : hasAlternative
              ? '#D97706'
              : '#88BDA4',
            'EVoyage Station B',
            `Ashta Corridor • ${stBQueue} queued`
          )}
        >
          <Popup>
            <div className="text-xs space-y-1">
              <strong className="text-[#1F2925]">EVoyage Station B (Ashta Corridor)</strong>
              <div className="text-[11px] text-[#6B7E76]">NH46 Highway km 128 (Sehore corridor)</div>
              <div className="text-[11px]">Bays: 4 Ultra-Fast 120kW Bays</div>
              <div className="text-[11px] font-bold text-[#659287]">Load: {stBLoad}</div>
              <div className="text-[11px] text-emerald-700 font-semibold">Queue: {stBQueue} queued • Immediate Plug-in</div>
            </div>
          </Popup>
        </Marker>

        {/* ── Origin & Destination & Polyline (When route is selected or journey is live) ── */}
        {(showRoute || isLive) && (
          <>
            {/* Origin Marker */}
            <Marker position={indorePos} icon={createPinIcon('#2D3A35', originName || 'Indore (Origin)', 'NH46 Start')}>
              <Popup>
                <div className="text-xs">
                  <strong>Corridor Origin Hub</strong>
                  <div>Indore Central (NH46)</div>
                </div>
              </Popup>
            </Marker>

            {/* Destination Marker */}
            <Marker position={bhopalPos} icon={createPinIcon('#2D3A35', destinationName || 'Bhopal (Destination)', 'NH46 End')}>
              <Popup>
                <div className="text-xs">
                  <strong>Corridor Destination Hub</strong>
                  <div>Bhopal City (NH46 End)</div>
                </div>
              </Popup>
            </Marker>

            {/* Clean Synchronized Highway Corridor Route (NH46) */}
            {polylineCoords.length > 0 && (
              <>
                {/* Route casing/shadow for visual crispness */}
                <Polyline
                  positions={polylineCoords}
                  pathOptions={{
                    color: '#2D3A35',
                    weight: 7,
                    opacity: 0.35,
                    lineCap: 'round',
                    lineJoin: 'round'
                  }}
                />
                {/* Main Highway Route Polyline */}
                <Polyline
                  positions={polylineCoords}
                  pathOptions={{
                    color: '#659287',
                    weight: 5,
                    opacity: 0.95,
                    lineCap: 'round',
                    lineJoin: 'round'
                  }}
                />
              </>
            )}
          </>
        )}

        {/* ── User's Active EV Marker (During Live Journey) ── */}
        {isLive && (
          <Marker
            position={[evLat, evLng]}
            icon={createFleetCarIcon(
              trip?.vehicle?.id || 'EV-01',
              trip?.vehicle?.current_soc_percent || 32,
              true,
              trip?.status || 'RUNNING'
            )}
          >
            <Popup>
              <div className="text-xs space-y-1">
                <div className="font-bold text-[#1F2925] flex items-center justify-between">
                  <span>{trip.vehicle.model} (Your EV)</span>
                  <span className="text-[10px] bg-[#E6F2DD] text-[#659287] font-bold px-1.5 py-0.5 rounded">
                    {trip.status}
                  </span>
                </div>
                <div>Battery: <strong className="text-[#659287]">{trip.vehicle.current_soc_percent}%</strong></div>
                <div>Distance: {trip.corridor_progress.progress_km} / 195 km</div>
                <div>Planned Stop: {trip.demo_state.planned_station === 'ST-B' ? 'Station B (Ashta)' : 'Station A (Sonkatch)'}</div>
              </div>
            </Popup>
          </Marker>
        )}

      </MapContainer>
    </div>
  );
};
