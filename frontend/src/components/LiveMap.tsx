import React, { useEffect, useRef, useState, useMemo } from 'react';
import { EV, Station, Charger, Assignment } from '../types';

interface LiveMapProps {
  evs: EV[];
  stations: Station[];
  chargers: Charger[];
  assignments: Assignment[];
  selectedEvId: string | null;
  onSelectEV: (evId: string) => void;
}

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";

const INDORE_COORDS = { lat: 22.7196, lng: 75.8577 };
const BHOPAL_COORDS = { lat: 23.2599, lng: 77.4126 };

// High-fidelity highway waypoints for NH46 Indore -> Bhopal (195 km)
const HIGHWAY_ROUTE_FALLBACK = [
  INDORE_COORDS,
  { lat: 22.7650, lng: 75.9320 }, // MR-10 Toll (km 10)
  { lat: 22.8010, lng: 76.0120 }, // Manglia Bypass (km 18)
  { lat: 22.9200, lng: 76.1200 }, // Dewas City Bypass (km 38)
  { lat: 22.9550, lng: 76.2050 }, // Tonk Khurd Highway Crossing (km 48)
  { lat: 22.985575, lng: 76.295300 }, // Station A (Sonkatch corridor, km 58)
  { lat: 23.0010, lng: 76.4150 }, // Gandhigram (km 72)
  { lat: 23.0195, lng: 76.5332 }, // Ashta Bypass (km 88)
  { lat: 23.0650, lng: 76.7200 }, // Jawar Toll (km 108)
  { lat: 23.124325, lng: 76.910565 }, // Station B (Sehore corridor, km 128)
  { lat: 23.1800, lng: 77.0500 }, // Sehore Bypass (km 146)
  { lat: 23.2100, lng: 77.1850 }, // Phanda Toll (km 162)
  { lat: 23.2350, lng: 77.3000 }, // Bairagarh / Bhopal West (km 176)
  BHOPAL_COORDS
];

// Distinct 5 Car Colors
export const EV_CAR_COLORS: Record<string, { body: string; accent: string; label: string }> = {
  'EV-01': { body: '#EF4444', accent: '#FCA5A5', label: 'Ruby Red' },
  'EV-02': { body: '#0EA5E9', accent: '#7DD3FC', label: 'Electric Blue' },
  'EV-03': { body: '#10B981', accent: '#6EE7B7', label: 'Emerald Green' },
  'EV-04': { body: '#F59E0B', accent: '#FCD34D', label: 'Amber Gold' },
  'EV-05': { body: '#8B5CF6', accent: '#C4B5FD', label: 'Neon Purple' }
};

export const LiveMap: React.FC<LiveMapProps> = ({
  evs,
  stations,
  chargers,
  assignments,
  selectedEvId,
  onSelectEV
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const directionsRendererRef = useRef<any>(null);
  const fallbackPolylineRef = useRef<any>(null);
  const infoWindowRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [routeDistance, setRouteDistance] = useState<string>('~195 km');

  // 1. Load Google Maps JavaScript API
  useEffect(() => {
    if ((window as any).google?.maps) {
      setMapLoaded(true);
      return;
    }

    const scriptId = 'google-maps-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=geometry`;
      script.async = true;
      script.defer = true;
      script.onload = () => setMapLoaded(true);
      script.onerror = () => setLoadError('Google Maps API failed to load.');
      document.head.appendChild(script);
    } else {
      script.addEventListener('load', () => setMapLoaded(true));
    }
  }, []);

  // 2. Initialize Map and Request Real Google Driving Route
  useEffect(() => {
    if (!mapLoaded || !mapContainerRef.current || mapInstanceRef.current) return;

    try {
      const google = (window as any).google;
      const map = new google.maps.Map(mapContainerRef.current, {
        center: { lat: 23.01, lng: 76.62 },
        zoom: 9,
        mapTypeId: 'hybrid',
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: true,
        fullscreenControl: true
      });

      infoWindowRef.current = new google.maps.InfoWindow();
      mapInstanceRef.current = map;

      // Initialize Directions Service for Real Indore -> Bhopal Route
      const directionsService = new google.maps.DirectionsService();
      const directionsRenderer = new google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: true,
        preserveViewport: false,
        polylineOptions: {
          strokeColor: '#659287',
          strokeOpacity: 0.95,
          strokeWeight: 5
        }
      });
      directionsRendererRef.current = directionsRenderer;

      // Query real road directions
      directionsService.route(
        {
          origin: INDORE_COORDS,
          destination: BHOPAL_COORDS,
          waypoints: [
            { location: { lat: 22.985575, lng: 76.295300 }, stopover: false }, // Station A
            { location: { lat: 23.124325, lng: 76.910565 }, stopover: false }  // Station B
          ],
          travelMode: google.maps.TravelMode.DRIVING
        },
        (result: any, status: any) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            directionsRenderer.setDirections(result);
            const route = result.routes[0];
            if (route && route.legs) {
              const totalMeters = route.legs.reduce((sum: number, leg: any) => sum + (leg.distance?.value || 0), 0);
              const km = Math.round(totalMeters / 1000);
              setRouteDistance(`${km} km`);
            }
          } else {
            console.warn('[Directions API] Fallback to highway polyline:', status);
            // Draw Fallback Polyline if Directions API has restrictions
            const polyline = new google.maps.Polyline({
              path: HIGHWAY_ROUTE_FALLBACK,
              geodesic: true,
              strokeColor: '#659287',
              strokeOpacity: 0.95,
              strokeWeight: 5,
              map: map
            });
            fallbackPolylineRef.current = polyline;
          }
        }
      );
    } catch (e) {
      console.error('[Google Map Init Error]', e);
    }
  }, [mapLoaded]);

  // 3. Render Top-Down Small Car SVG and Station Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !(window as any).google?.maps) return;

    const google = (window as any).google;
    const map = mapInstanceRef.current;
    const infoWindow = infoWindowRef.current;

    // Clear old markers
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    // Helper: Top-Down Sleek Car SVG Icon Generator
    const createCarIcon = (
      evId: string,
      soc: number,
      bodyColor: string,
      accentColor: string,
      isSelected: boolean
    ) => {
      const width = isSelected ? 38 : 34;
      const height = isSelected ? 52 : 46;
      const socText = `${Math.round(soc)}%`;

      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width + 30}" height="${height + 18}" viewBox="0 0 ${width + 30} ${height + 18}">
          <!-- Floating Label Badge -->
          <g transform="translate(${(width + 30) / 2}, 9)">
            <rect x="-24" y="-8" width="48" height="14" rx="4" fill="#1E293B" stroke="${isSelected ? '#659287' : bodyColor}" stroke-width="${isSelected ? '2' : '1.2'}" />
            <text x="0" y="2.5" text-anchor="middle" fill="#FFFFFF" font-size="8.5px" font-weight="bold" font-family="sans-serif">${evId} ${socText}</text>
          </g>

          <!-- Top-Down Car Silhouette -->
          <g transform="translate(15, 14)">
            <!-- Car Body Drop Shadow / Glow -->
            ${isSelected ? `<rect x="-1" y="2" width="${width + 2}" height="${height - 2}" rx="7" fill="none" stroke="#659287" stroke-width="2.5" opacity="0.85" />` : ''}

            <!-- 4 Wheels / Tires -->
            <rect x="0" y="7" width="3" height="7" rx="1.5" fill="#0F172A" />
            <rect x="${width - 3}" y="7" width="3" height="7" rx="1.5" fill="#0F172A" />
            <rect x="0" y="${height - 15}" width="3" height="7" rx="1.5" fill="#0F172A" />
            <rect x="${width - 3}" y="${height - 15}" width="3" height="7" rx="1.5" fill="#0F172A" />

            <!-- Main Chassis Base -->
            <rect x="2.5" y="4" width="${width - 5}" height="${height - 8}" rx="6" fill="${bodyColor}" stroke="#FFFFFF" stroke-width="1" />

            <!-- Front Windshield Glass -->
            <path d="M 6 13 L ${width - 6} 13 L ${width - 8} 20 L 8 20 Z" fill="#1E293B" opacity="0.85" />

            <!-- Panoramic Glass Roof / Accent -->
            <rect x="7" y="22" width="${width - 14}" height="10" rx="2" fill="${accentColor}" opacity="0.9" />

            <!-- Rear Windshield Glass -->
            <path d="M 8 34 L ${width - 8} 34 L ${width - 6} 39 L 6 39 Z" fill="#1E293B" opacity="0.85" />

            <!-- Headlights (Glowing Yellow/White) -->
            <rect x="4.5" y="4" width="4" height="2" rx="1" fill="#FEF08A" />
            <rect x="${width - 8.5}" y="4" width="4" height="2" rx="1" fill="#FEF08A" />

            <!-- Taillights (Red) -->
            <rect x="4.5" y="${height - 5}" width="4" height="1.5" rx="0.5" fill="#DC2626" />
            <rect x="${width - 8.5}" y="${height - 5}" width="4" height="1.5" rx="0.5" fill="#DC2626" />

            <!-- Side Mirrors -->
            <rect x="0" y="15" width="2.5" height="2" rx="1" fill="${bodyColor}" />
            <rect x="${width - 2.5}" y="15" width="2.5" height="2" rx="1" fill="${bodyColor}" />
          </g>
        </svg>
      `;

      return {
        url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
        scaledSize: new google.maps.Size(width + 30, height + 18),
        anchor: new google.maps.Point((width + 30) / 2, (height + 18) / 2)
      };
    };

    // Helper: Charging Station Pin SVG
    const createStationIcon = (stationId: string, isOnline: boolean, activeLoad: number, queueLen: number) => {
      const bgColor = isOnline ? '#659287' : '#DC2626';
      const borderCol = isOnline ? '#88BDA4' : '#FCA5A5';
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="44" height="52" viewBox="0 0 44 52">
          <!-- Station Pin Body -->
          <path d="M 22 50 C 22 50, 4 30, 4 18 A 18 18 0 1 1 40 18 C 40 30, 22 50, 22 50 Z" fill="${bgColor}" stroke="${borderCol}" stroke-width="2" />
          
          <!-- Inner Circle -->
          <circle cx="22" cy="18" r="13" fill="#FFFFFF" />

          <!-- Lightning Bolt / Plug Icon -->
          <path d="M 23 8 L 16 19 L 21 19 L 20 27 L 27 16 L 22 16 Z" fill="${bgColor}" />

          <!-- Station ID Tag -->
          <rect x="6" y="29" width="32" height="12" rx="3" fill="#1E293B" stroke="${borderCol}" stroke-width="1" />
          <text x="22" y="38" text-anchor="middle" fill="#FFFFFF" font-size="8px" font-weight="bold" font-family="sans-serif">${stationId} ${queueLen > 0 ? `(Q:${queueLen})` : ''}</text>
        </svg>
      `;

      return {
        url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
        scaledSize: new google.maps.Size(44, 52),
        anchor: new google.maps.Point(22, 50)
      };
    };

    // Helper: Origin / Destination Hub Pin
    const createHubIcon = (label: string, sub: string, color: string) => {
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="42" height="42" viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="18" fill="#1E293B" stroke="${color}" stroke-width="2.5" />
          <text x="50%" y="42%" text-anchor="middle" fill="#FFFFFF" font-size="11px" font-weight="bold" font-family="sans-serif">${label}</text>
          <text x="50%" y="72%" text-anchor="middle" fill="${color}" font-size="8px" font-weight="bold" font-family="sans-serif">${sub}</text>
        </svg>
      `;
      return {
        url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
        scaledSize: new google.maps.Size(42, 42),
        anchor: new google.maps.Point(21, 21)
      };
    };

    // 1. Origin Hub: Indore
    const indoreMarker = new google.maps.Marker({
      position: INDORE_COORDS,
      map: map,
      title: "Indore (Origin Hub)",
      icon: createHubIcon("IND", "ORIGIN", "#88BDA4"),
      zIndex: 50
    });
    indoreMarker.addListener("click", () => {
      infoWindow.setContent(`
        <div style="padding:8px; font-family:Outfit,sans-serif; min-width:150px;">
          <h4 style="margin:0; font-size:13px; color:#659287; font-weight:bold;">Indore Hub (Origin)</h4>
          <p style="margin:4px 0 0; font-size:11px; color:#6B7E76;">Starting point of corridor (0 km) · GPS: 22.7196, 75.8577</p>
        </div>
      `);
      infoWindow.open(map, indoreMarker);
    });
    markersRef.current.push(indoreMarker);

    // 2. Destination Hub: Bhopal
    const bhopalMarker = new google.maps.Marker({
      position: BHOPAL_COORDS,
      map: map,
      title: "Bhopal (Destination Hub)",
      icon: createHubIcon("BHP", "DEST", "#88BDA4"),
      zIndex: 50
    });
    bhopalMarker.addListener("click", () => {
      infoWindow.setContent(`
        <div style="padding:8px; font-family:Outfit,sans-serif; min-width:150px;">
          <h4 style="margin:0; font-size:13px; color:#659287; font-weight:bold;">Bhopal Hub (Destination)</h4>
          <p style="margin:4px 0 0; font-size:11px; color:#6B7E76;">Target destination (195 km) · GPS: 23.2599, 77.4126</p>
        </div>
      `);
      infoWindow.open(map, bhopalMarker);
    });
    markersRef.current.push(bhopalMarker);

    // 3. Charging Stations (ST-A & ST-B)
    stations.forEach((st) => {
      const isOnline = st.status === 'ONLINE';
      const stChargers = chargers.filter((c) => c.station_id === st.id);

      const stMarker = new google.maps.Marker({
        position: { lat: st.latitude, lng: st.longitude },
        map: map,
        title: st.name,
        icon: createStationIcon(st.id, isOnline, st.current_power_load_kw, st.queue_length),
        zIndex: 100
      });

      stMarker.addListener("click", () => {
        const chargerRows = stChargers
          .map((c) => `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; font-size:11px;">
              <span style="font-weight:600;">${c.id} (${c.max_power_kw}kW):</span>
              <span style="color:${c.status === 'AVAILABLE' ? '#659287' : (c.status === 'CHARGING' ? '#2563EB' : '#DC2626')}; font-weight:bold;">
                ${c.status} ${c.current_ev_id ? `[${c.current_ev_id}]` : ''}
              </span>
            </div>
          `)
          .join("");

        infoWindow.setContent(`
          <div style="padding:8px; font-family:Outfit,sans-serif; min-width:210px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h4 style="margin:0; font-size:13px; font-weight:bold; color:#2D3A35;">${st.name}</h4>
              <span style="font-size:10px; font-weight:bold; color:${isOnline ? '#659287' : '#DC2626'}">${st.status}</span>
            </div>
            <p style="margin:4px 0 6px; font-size:11px; color:#6B7E76;">
              Load: <b>${st.current_power_load_kw}</b> / ${st.site_power_limit_kw} kW · Queue: <b>${st.queue_length}</b>
            </p>
            <div style="border-top:1px solid #E5E7EB; padding-top:6px;">
              ${chargerRows}
            </div>
          </div>
        `);
        infoWindow.open(map, stMarker);
      });

      markersRef.current.push(stMarker);
    });

    // 4. EV Fleet Car Markers (5 Distinct Small Cars)
    evs.forEach((ev) => {
      const isSelected = selectedEvId === ev.id;
      const asg = assignments.find((a) => a.ev_id === ev.id);
      const carColor = EV_CAR_COLORS[ev.id] || { body: '#659287', accent: '#88BDA4', label: 'Default' };

      const evMarker = new google.maps.Marker({
        position: { lat: ev.current_latitude, lng: ev.current_longitude },
        map: map,
        title: `${ev.id} (${ev.vehicle_model})`,
        icon: createCarIcon(ev.id, ev.soc_percent, carColor.body, carColor.accent, isSelected),
        zIndex: isSelected ? 999 : 200
      });

      evMarker.addListener("click", () => {
        onSelectEV(ev.id);
        const socColor = ev.soc_percent < 25 ? '#DC2626' : ev.soc_percent < 50 ? '#D97706' : '#659287';
        infoWindow.setContent(`
          <div style="padding:8px; font-family:Outfit,sans-serif; min-width:190px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <h4 style="margin:0; font-size:13px; font-weight:bold; color:${carColor.body};">${ev.id}</h4>
              <span style="font-size:10px; color:#6B7E76;">${ev.vehicle_model}</span>
            </div>
            <div style="margin-top:6px; font-size:11px; line-height:1.5;">
              <div>Battery: <b style="color:${socColor}">${ev.soc_percent}%</b> (${ev.battery_capacity_kwh} kWh)</div>
              <div>State: <b style="color:#2D3A35;">${ev.status}</b></div>
              <div>Assigned: <b>${asg?.station_id || 'ST-A'} · ${asg?.charger_id || 'Queued'}</b></div>
              <div>Deadline: <b>${ev.departure_deadline}</b></div>
            </div>
          </div>
        `);
        infoWindow.open(map, evMarker);
      });

      markersRef.current.push(evMarker);
    });
  }, [mapLoaded, evs, stations, chargers, assignments, selectedEvId, onSelectEV]);

  return (
    <div className="relative w-full h-full min-h-[420px] rounded-lg overflow-hidden border border-[#B1D3B9] bg-[#F7FAF5]">
      {/* Route Badge Overlay */}
      <div className="absolute top-3 left-3 z-[10] bg-white/95 backdrop-blur-sm border border-[#B1D3B9] px-3 py-1.5 rounded-md shadow-sm pointer-events-none">
        <div className="text-[11px] font-bold text-[#659287] uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#659287] animate-pulse"></span>
          Real Route · Indore → Bhopal (NH46)
        </div>
        <div className="text-[10px] text-[#6B7E76] mt-0.5 flex items-center gap-2">
          <span>{routeDistance}</span>
          <span>·</span>
          <span>2 Fast Stations</span>
          <span>·</span>
          <span>5 Active EVs</span>
        </div>
      </div>

      {/* Fleet Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-[10] bg-white/95 backdrop-blur-sm border border-[#B1D3B9] px-2.5 py-1.5 rounded-md shadow-sm flex items-center gap-3 text-[10px]">
        {Object.entries(EV_CAR_COLORS).map(([id, col]) => (
          <button
            key={id}
            onClick={() => onSelectEV(id)}
            className={`flex items-center gap-1 hover:opacity-80 transition-opacity ${selectedEvId === id ? 'font-bold' : 'text-[#6B7E76]'}`}
          >
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: col.body }}></span>
            <span className="font-mono">{id}</span>
          </button>
        ))}
      </div>

      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Loading & Error States */}
      {!mapLoaded && !loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F7FAF5] text-[#2D3A35] space-y-2">
          <div className="w-7 h-7 border-2 border-[#659287] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-[#6B7E76]">Synchronizing Google Maps & Route...</span>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#F7FAF5]/95 p-4 text-center">
          <div className="max-w-sm text-xs text-red-600 bg-red-50 border border-red-200 p-3 rounded-md">
            {loadError}
          </div>
        </div>
      )}
    </div>
  );
};
