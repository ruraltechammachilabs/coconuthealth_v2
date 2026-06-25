import React, { useEffect, useState, useRef, useMemo, Fragment } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { Map as MapIcon, ImageOff, Maximize2, Minimize2, Camera, MapPin, X } from 'lucide-react';

export const CoconutIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {/* Palm leaf backing */}
    <path d="M3 20c8-2 13-8 15-16" strokeWidth="1.5" opacity="0.4" />
    <path d="M7 16c3-1.5 6-3 8-5.5M10 13c3-1 6-2 7.5-4M13 10.5c2.5-.5 5-1.5 6-3" strokeWidth="1.2" opacity="0.4" />
    
    {/* Whole Coconut */}
    <circle cx="8.5" cy="13.5" r="5" fill="currentColor" fillOpacity="0.15" />
    <circle cx="8.5" cy="13.5" r="5" />
    {/* Germination pores */}
    <circle cx="7" cy="12" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="8.5" cy="11.5" r="0.5" fill="currentColor" stroke="none" />
    <circle cx="7.5" cy="13" r="0.5" fill="currentColor" stroke="none" />

    {/* Half Coconut */}
    <circle cx="15.5" cy="9.5" r="4.5" fill="currentColor" fillOpacity="0.1" />
    <circle cx="15.5" cy="9.5" r="4.5" />
    {/* Inner white meat */}
    <circle cx="15.5" cy="9.5" r="3.2" strokeWidth="1.5" fill="currentColor" fillOpacity="0.25" />
    {/* Liquid highlight */}
    <path d="M14 9a1.5 1.5 0 0 0 3 0" strokeWidth="1" opacity="0.6" />
  </svg>
);

export const CoconutTreeIcon: React.FC<{ 
  className?: string; 
  status?: string;
  size?: number;
}> = ({ className, status = 'healthy', size = 24 }) => {
  const statusLower = (status || '').toLowerCase();
  
  // Colors matching the user's new reference image — soft, no harsh black outlines
  let leafFill = '#2fd059';     // Bright green
  let leafStroke = '#1a6b30';   // Dark green (natural leaf edge)
  let trunkFill = '#fcd299';    // Peach
  const trunkStroke = '#a0714a';  // Warm brown for trunk outline
  const trunkStripe = '#7a4f28';  // Darker warm brown for trunk stripes
  let coconutFill = '#c45e1a';   // Terracotta orange/brown
  const coconutStroke = '#7a3e10'; // Deep warm brown for coconut outline
  
  if (statusLower === 'intermediate' || statusLower === 'warning') {
    leafFill = '#f59e0b';        // Warning amber/yellow
    leafStroke = '#92580a';      // Dark amber outline
  } else if (statusLower === 'unhealthy' || statusLower === 'critical') {
    leafFill = '#f87171';        // Critical red/rose
    leafStroke = '#991b1b';      // Dark red outline
  } else if (statusLower === 'processing' || statusLower === 'awaiting data') {
    leafFill = '#94a3b8';        // Processing gray
    leafStroke = '#475569';      // Slate outline
  }

  return (
    <svg 
      className={className} 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Trunk */}
      <path 
        d="M10 22c0 .5.5 1 1.2 1h1.6c.7 0 1.2-.5 1.2-1 .2-3.2-.2-7.2-.5-10.5H10.5c-.3 3.3-.7 7.3-.5 10.5z" 
        fill={trunkFill} 
        stroke={trunkStroke} 
        strokeWidth="1.5" 
        strokeLinejoin="round" 
      />
      {/* Trunk stripes */}
      <path d="M10.8 14.5h2.4" stroke={trunkStripe} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10.6 18h2.8" stroke={trunkStripe} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10.4 21.2h3.2" stroke={trunkStripe} strokeWidth="1.5" strokeLinecap="round" />

      {/* Left Leaf (down-left) */}
      <path 
        d="M10.5 11c-2.5.2-5.5.5-7 2.5-.8 1-.8 2.5 0 3.2.8.8 1.8.2 2.2-.8.5-1.2 1.2-1.5 2-.5.2 1.2.8 1.8 1.5.8.8-1 1.5-1.2 2-2.5" 
        fill={leafFill} 
        stroke={leafStroke} 
        strokeWidth="1.5" 
        strokeLinejoin="round" 
      />

      {/* Top-Left Leaf */}
      <path 
        d="M11.5 9.5c-2-2-4.5-3.5-7.5-2.5-1 .5-1.2 2-.5 2.8.8.8 1.8.2 2.2-.8.5-1.2 1.2-1.2 2 0 .5 1.2 1.5 1.5 2 .5" 
        fill={leafFill} 
        stroke={leafStroke} 
        strokeWidth="1.5" 
        strokeLinejoin="round" 
      />

      {/* Top-Right Leaf */}
      <path 
        d="M12.5 9.5c2-2 4.5-3.5 7.5-2.5 1 .5 1.2 2 .5 2.8-.8.8-1.8.2-2.2-.8-.5-1.2-1.2-1.2-2 0-.5 1.2-1.5 1.5-2 .5" 
        fill={leafFill} 
        stroke={leafStroke} 
        strokeWidth="1.5" 
        strokeLinejoin="round" 
      />

      {/* Right Leaf (down-right) */}
      <path 
        d="M13.5 11c2.5.2 5.5.5 7 2.5.8 1 .8 2.5 0 3.2-.8.8-1.8.2-2.2-.8-.5-1.2-1.2-1.5-2-.5-.2 1.2-.8 1.8-1.5.8-.8-1-1.5-1.2-2-2.5" 
        fill={leafFill} 
        stroke={leafStroke} 
        strokeWidth="1.5" 
        strokeLinejoin="round" 
      />

      {/* Coconuts (Top in back, Bottom-Left and Bottom-Right in front) */}
      <circle cx="12" cy="9.2" r="1.8" fill={coconutFill} stroke={coconutStroke} strokeWidth="1.2" />
      <circle cx="10.8" cy="11.8" r="1.8" fill={coconutFill} stroke={coconutStroke} strokeWidth="1.2" />
      <circle cx="13.5" cy="11.2" r="1.8" fill={coconutFill} stroke={coconutStroke} strokeWidth="1.2" />
    </svg>
  );
};

interface TreeCoordinate {
  lat: number;
  lon: number;
  image?: string;
}

// Define tree location node structure from status endpoint
interface TreeLocation {
  tree_id: string;
  count: number;
  coordinates: TreeCoordinate[];
  status: string;
  total_coconuts: number;
}

interface LeafletMapProps {
  trees: TreeLocation[];
}

// Component to dynamically pan/zoom map when coordinates change
const ChangeMapView: React.FC<{ center: [number, number] }> = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center[0] && center[1]) {
      map.setView(center, 19); // Centered closely on tree zone (increased zoom)
    }
  }, [center, map]);
  return null;
};

// Component to trigger invalidateSize when fullscreen state toggles
const FullscreenSizeAdjuster: React.FC<{ isFullscreen: boolean }> = ({ isFullscreen }) => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [isFullscreen, map]);
  return null;
};

// Haversine formula to compute distance between coordinates in meters
const getDistanceMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000; // Earth's radius in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Helper to group trees that are within 8.0 meters of each other
const findClusters = (treeList: TreeLocation[]): { [key: string]: string[] } => {
  const clusters: { [key: string]: string[] } = {};
  const visited = new Set<string>();

  for (let i = 0; i < treeList.length; i++) {
    const t1 = treeList[i];
    if (visited.has(t1.tree_id)) continue;

    const c1 = t1.coordinates[0];
    if (!c1 || !c1.lat || !c1.lon) continue;

    const currentCluster = [t1.tree_id];
    visited.add(t1.tree_id);

    for (let j = 0; j < treeList.length; j++) {
      if (i === j) continue;
      const t2 = treeList[j];
      if (visited.has(t2.tree_id)) continue;

      const c2 = t2.coordinates[0];
      if (!c2 || !c2.lat || !c2.lon) continue;

      const distance = getDistanceMeters(c1.lat, c1.lon, c2.lat, c2.lon);
      if (distance <= 8.0) { // 8 meters clustering threshold
        currentCluster.push(t2.tree_id);
        visited.add(t2.tree_id);
      }
    }

    if (currentCluster.length > 1) {
      currentCluster.forEach((id) => {
        clusters[id] = currentCluster;
      });
    }
  }
  return clusters;
};

// Map events listener to close/collapse spiderfied groups
const MapEventsHandler: React.FC<{ onMapAction: () => void }> = ({ onMapAction }) => {
  useMapEvents({
    click: () => {
      onMapAction();
    },
    zoomend: () => {
      onMapAction();
    },
    dragstart: () => {
      onMapAction();
    }
  });
  return null;
};

const LeafletMap: React.FC<LeafletMapProps> = ({ trees }) => {
  const defaultCenter: [number, number] = [9.3827, 76.6605];
  const [mapCenter, setMapCenter] = useState<[number, number]>(defaultCenter);

  // Fullscreen image preview modal state
  const [selectedPreviewImage, setSelectedPreviewImage] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Reset zoom states when preview image changes or modal closes
  useEffect(() => {
    setZoomScale(1);
    setPanOffset({ x: 0, y: 0 });
    setIsPanning(false);
  }, [selectedPreviewImage]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const zoomFactor = 0.15;
    let newScale = zoomScale;
    if (e.deltaY < 0) {
      newScale = Math.min(zoomScale + zoomFactor, 5);
    } else {
      newScale = Math.max(zoomScale - zoomFactor, 0.5);
    }
    setZoomScale(newScale);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsPanning(true);
    setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPanning) return;
    setPanOffset({
      x: e.clientX - panStart.x,
      y: e.clientY - panStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  // Update map center to the first tree coordinate if available
  useEffect(() => {
    if (trees.length > 0 && trees[0].coordinates && trees[0].coordinates.length > 0) {
      const firstCoord = trees[0].coordinates[0];
      if (firstCoord.lat && firstCoord.lon) {
        setMapCenter([firstCoord.lat, firstCoord.lon]);
      }
    }
  }, [trees]);

  // Selected marker navigation / cluster states
  const [spiderfiedClusterId, setSpiderfiedClusterId] = useState<string | null>(null);
  const markerRefs = useRef<{ [key: string]: any }>({});

  // Compute clusters for the tree locations list
  const treeClusters = useMemo(() => findClusters(trees), [trees]);

  // Create custom CSS glowing palm tree icons instead of plain dots
  const createCustomIcon = (status: string, count: number = 1) => {
    const statusLower = (status || '').toLowerCase();
    
    // Base colors — soft, natural warm tones without harsh black outlines
    const trunkFill = '#fcd299';       // Light peach/sand
    const trunkStroke = '#a0714a';     // Warm brown outline
    const trunkStripe = '#7a4f28';     // Darker warm brown stripes
    const coconutFill = '#c45e1a';     // Terracotta orange/brown
    const coconutStroke = '#7a3e10';   // Deep warm coconut outline
    
    let leafFill = '#2fd059';       // Healthy green
    let leafStroke = '#1a6b30';     // Dark green leaf outline
    let glowHex = '#10b981';
    let pulseColor = 'bg-emerald-400';
    let cardClass = 'border-emerald-500/90 bg-emerald-950/70 dark:bg-slate-950/90 shadow-[0_0_10px_rgba(16,185,129,0.3)]';

    if (statusLower === 'healthy') {
      leafFill = '#2fd059';
      leafStroke = '#1a6b30';
      glowHex = '#10b981';
      pulseColor = 'bg-emerald-400';
      cardClass = 'border-emerald-500/95 bg-emerald-950/80 dark:bg-slate-950/90 shadow-[0_0_12px_rgba(16,185,129,0.45)]';
    } else if (statusLower === 'intermediate' || statusLower === 'warning') {
      leafFill = '#f59e0b';          // Amber
      leafStroke = '#92580a';
      glowHex = '#f59e0b';
      pulseColor = 'bg-amber-400';
      cardClass = 'border-amber-500/95 bg-amber-950/80 dark:bg-slate-950/90 shadow-[0_0_12px_rgba(245,158,11,0.45)]';
    } else if (statusLower === 'unhealthy' || statusLower === 'critical') {
      leafFill = '#f87171';          // Rose
      leafStroke = '#991b1b';
      glowHex = '#f43f5e';
      pulseColor = 'bg-rose-400';
      cardClass = 'border-rose-500/95 bg-rose-950/80 dark:bg-slate-950/90 shadow-[0_0_12px_rgba(244,63,94,0.45)]';
    } else {
      leafFill = '#94a3b8';          // Gray
      leafStroke = '#475569';
      glowHex = '#94a3b8';
      pulseColor = 'bg-slate-400';
      cardClass = 'border-slate-500/95 bg-slate-900/80 dark:bg-slate-950/90';
    }

    const badgeHtml = count > 1 
      ? `<div class="absolute -top-1 -right-1 bg-cyan-500 text-slate-950 text-[10px] font-black h-4.5 px-1.5 rounded-full flex items-center justify-center border border-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.85)] animate-pulse z-[10]">${count}</div>` 
      : '';

    const stackedRingHtml = count > 1
      ? `<div class="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400 dark:border-cyan-300 animate-spin" style="margin: -3px; animation-duration: 8s;"></div>`
      : '';

    return L.divIcon({
      className: 'custom-marker-icon',
      html: `
        <div class="relative flex items-center justify-center w-10 h-10">
          ${stackedRingHtml}
          <div class="animate-ping absolute inline-flex h-8 w-8 rounded-full opacity-15 ${pulseColor}"></div>
          <div class="relative rounded-full h-10 w-10 border-2 backdrop-blur-[1.5px] flex items-center justify-center transition-all duration-300 hover:scale-115 active:scale-95 ${cardClass}" style="filter: drop-shadow(0 0 5px ${glowHex});">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Trunk -->
              <path 
                d="M10 22c0 .5.5 1 1.2 1h1.6c.7 0 1.2-.5 1.2-1 .2-3.2-.2-7.2-.5-10.5H10.5c-.3 3.3-.7 7.3-.5 10.5z" 
                fill="${trunkFill}" 
                stroke="${trunkStroke}" 
                stroke-width="1.5" 
                stroke-linejoin="round" 
              />
              <!-- Trunk stripes -->
              <path d="M10.8 14.5h2.4" stroke="${trunkStripe}" stroke-width="1.5" stroke-linecap="round" />
              <path d="M10.6 18h2.8" stroke="${trunkStripe}" stroke-width="1.5" stroke-linecap="round" />
              <path d="M10.4 21.2h3.2" stroke="${trunkStripe}" stroke-width="1.5" stroke-linecap="round" />

              <!-- Left Leaf (down-left) -->
              <path 
                d="M10.5 11c-2.5.2-5.5.5-7 2.5-.8 1-.8 2.5 0 3.2.8.8 1.8.2 2.2-.8.5-1.2 1.2-1.5 2-.5.2 1.2.8 1.8 1.5.8.8-1 1.5-1.2 2-2.5" 
                fill="${leafFill}" 
                stroke="${leafStroke}" 
                stroke-width="1.2" 
                stroke-linejoin="round" 
              />

              <!-- Top-Left Leaf -->
              <path 
                d="M11.5 9.5c-2-2-4.5-3.5-7.5-2.5-1 .5-1.2 2-.5 2.8.8.8 1.8.2 2.2-.8.5-1.2 1.2-1.2 2 0 .5 1.2 1.5 1.5 2 .5" 
                fill="${leafFill}" 
                stroke="${leafStroke}" 
                stroke-width="1.2" 
                stroke-linejoin="round" 
              />

              <!-- Top-Right Leaf -->
              <path 
                d="M12.5 9.5c2-2 4.5-3.5 7.5-2.5 1 .5 1.2 2 .5 2.8-.8.8-1.8.2-2.2-.8-.5-1.2-1.2-1.2-2 0-.5 1.2-1.5 1.5-2 .5" 
                fill="${leafFill}" 
                stroke="${leafStroke}" 
                stroke-width="1.2" 
                stroke-linejoin="round" 
              />

              <!-- Right Leaf (down-right) -->
              <path 
                d="M13.5 11c2.5.2 5.5.5 7 2.5.8 1 .8 2.5 0 3.2-.8.8-1.8.2-2.2-.8-.5-1.2-1.2-1.5-2-.5-.2 1.2-.8 1.8-1.5.8-.8-1-1.5-1.2-2-2.5" 
                fill="${leafFill}" 
                stroke="${leafStroke}" 
                stroke-width="1.2" 
                stroke-linejoin="round" 
              />

              <!-- Coconuts (Top in back, Bottom-Left and Bottom-Right in front) -->
              <circle cx="12" cy="9.2" r="1.8" fill="${coconutFill}" stroke="${coconutStroke}" stroke-width="1.2" />
              <circle cx="10.8" cy="11.8" r="1.8" fill="${coconutFill}" stroke="${coconutStroke}" stroke-width="1.2" />
              <circle cx="13.5" cy="11.2" r="1.8" fill="${coconutFill}" stroke="${coconutStroke}" stroke-width="1.2" />
            </svg>
          </div>
          ${badgeHtml}
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -20],
    });
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col justify-end transition-all duration-300 ${
        isFullscreen
          ? 'w-full h-full bg-slate-50 dark:bg-slate-950'
          : 'w-full h-[550px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800/80 shadow-xl dark:shadow-2xl bg-white dark:bg-slate-950'
      }`}
    >
      {/* Top Header Map Badge */}
      <div className="absolute top-4 left-4 z-[1000] px-3.5 py-1.5 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md rounded-xl border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 font-medium text-xs tracking-wider flex items-center gap-2 shadow-lg">
        <MapIcon className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-400" />
        <span>Satellite Telemetry Grid</span>
      </div>

      {/* Fullscreen Toggle Button */}
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 z-[1000] p-2 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700/80 text-slate-700 dark:text-slate-300 transition-all shadow-lg flex items-center justify-center gap-1.5 active:scale-95 rounded-xl"
        title={isFullscreen ? "Minimize Map" : "Maximize Map"}
      >
        {isFullscreen ? (
          <>
            <Minimize2 className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
            <span className="text-xs font-semibold pr-1">Exit Fullscreen</span>
          </>
        ) : (
          <>
            <Maximize2 className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
            <span className="text-xs font-semibold pr-1">Fullscreen Map</span>
          </>
        )}
      </button>

      {/* Map Element */}
      <MapContainer
        center={mapCenter}
        zoom={19}
        maxZoom={22}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
      >
        {/* Google Satellite (Satellite Tiles) */}
        <TileLayer
          attribution="&copy; Google Satellite"
          url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
          maxNativeZoom={18}
          maxZoom={22}
        />
        
        {/* Sync Center */}
        <ChangeMapView center={mapCenter} />

        {/* Adjust Map Canvas on Fullscreen Toggles */}
        <FullscreenSizeAdjuster isFullscreen={isFullscreen} />

        {/* Handle map click/zoom events to collapse clusters */}
        <MapEventsHandler onMapAction={() => setSpiderfiedClusterId(null)} />

        {/* Dynamic Tree Markers */}
        {trees.map((tree) => {
          if (!tree.coordinates || tree.coordinates.length === 0) return null;
          const coord = tree.coordinates[0];
          if (!coord.lat || !coord.lon) return null;

          const treeStatus = tree.status || 'Healthy';
          const treeImg = coord.image;

          const clusterIds = treeClusters[tree.tree_id];
          const isClustered = !!clusterIds;
          const isSpiderfied = spiderfiedClusterId && clusterIds?.includes(spiderfiedClusterId);

          let position: [number, number] = [coord.lat, coord.lon];
          let showPopup = true;
          let markerIcon = createCustomIcon(treeStatus, 1);

          // Get the anchor coordinate of the cluster
          const anchorTreeId = clusterIds?.[0];
          const anchorTree = trees.find(t => t.tree_id === anchorTreeId);
          const anchorCoord = anchorTree?.coordinates[0] || coord;

          if (isClustered) {
            if (isSpiderfied) {
              // Calculate offset position in a circle around anchorCoord
              const idx = clusterIds.indexOf(tree.tree_id);
              const total = clusterIds.length;
              const angle = (2 * Math.PI * idx) / total;
              
              const R_lat = 0.00006; // ~6.6 meters radius
              const R_lon = 0.00006 / Math.cos((anchorCoord.lat * Math.PI) / 180);
              
              const offsetLat = anchorCoord.lat + R_lat * Math.cos(angle);
              const offsetLon = anchorCoord.lon + R_lon * Math.sin(angle);
              position = [offsetLat, offsetLon];
              showPopup = true;
              markerIcon = createCustomIcon(treeStatus, 1);
            } else {
              // Collapsed cluster state
              // Only render the cluster marker if it is the "anchor" of this cluster (to avoid N overlapping markers)
              if (tree.tree_id !== anchorTreeId) {
                return null; 
              }
              showPopup = false; 
              markerIcon = createCustomIcon(treeStatus, clusterIds.length); 
            }
          }

          return (
            <Fragment key={tree.tree_id}>
              {/* Spiderfy connector line */}
              {isSpiderfied && anchorCoord && (
                <Polyline
                  positions={[
                    [anchorCoord.lat, anchorCoord.lon],
                    position
                  ]}
                  pathOptions={{
                    color: '#06b6d4', // Cyan theme color
                    dashArray: '5, 5',
                    weight: 2.5,
                    opacity: 0.85
                  }}
                />
              )}

              {/* Center Anchor marker when spiderfied */}
              {isSpiderfied && tree.tree_id === anchorTreeId && anchorCoord && (
                <Marker
                  position={[anchorCoord.lat, anchorCoord.lon]}
                  icon={L.divIcon({
                    className: 'custom-center-anchor',
                    html: `
                      <div class="relative flex items-center justify-center w-6 h-6 group">
                        <div class="h-5 w-5 rounded-lg bg-slate-900/90 dark:bg-white/90 border border-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.5)] flex items-center justify-center transition-all duration-300 group-hover:scale-110 active:scale-90 text-cyan-400 dark:text-cyan-600">
                          <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                            <circle cx="9" cy="14" r="5" />
                            <circle cx="15" cy="10" r="5" />
                          </svg>
                        </div>
                      </div>
                    `,
                    iconSize: [24, 24],
                    iconAnchor: [12, 12]
                  })}
                  eventHandlers={{
                    click: () => {
                      setSpiderfiedClusterId(null);
                    }
                  }}
                />
              )}

              <Marker
                position={position}
                icon={markerIcon}
                ref={(el) => {
                  if (el) {
                    markerRefs.current[tree.tree_id] = el;
                  } else {
                    delete markerRefs.current[tree.tree_id];
                  }
                }}
                eventHandlers={{
                  click: () => {
                    if (isClustered && !isSpiderfied) {
                      setSpiderfiedClusterId(anchorTreeId || tree.tree_id);
                    }
                  }
                }}
              >
                {showPopup && (
                  <Popup className="custom-popup" maxWidth={280}>
                    <div className="w-64 p-0 text-slate-800 dark:text-slate-100 font-sans leading-relaxed selection:bg-cyan-500/30">
                      {/* Status Ribbon Header */}
                      <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-slate-200 dark:border-slate-800/80">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping"></div>
                          <span className="text-[10px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase font-mono">
                            Tree Health Card
                          </span>
                        </div>
                        <span
                          className={`text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                            treeStatus.toLowerCase() === 'healthy'
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 shadow-[0_0_8px_rgba(52,211,153,0.15)]'
                              : treeStatus.toLowerCase() === 'intermediate'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(251,191,36,0.15)]'
                              : treeStatus.toLowerCase() === 'unhealthy'
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/30 shadow-[0_0_8px_rgba(251,113,133,0.15)]'
                              : 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/30 shadow-[0_0_8px_rgba(148,163,184,0.15)]'
                          }`}
                        >
                          {treeStatus}
                        </span>
                      </div>

                      {/* Main Metric Cards */}
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        {/* Mapped Coconuts */}
                        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 p-2.5 rounded-xl flex flex-col justify-between">
                          <div className="flex items-center gap-1 text-[9px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                            <CoconutIcon className="h-3 w-3 text-cyan-600 dark:text-cyan-400 shrink-0" />
                            <span>Coconuts</span>
                          </div>
                          <span className="text-lg font-extrabold text-cyan-600 dark:text-cyan-400 mt-1">{tree.total_coconuts}</span>
                        </div>

                        {/* Captured Images */}
                        <div className="bg-slate-50 dark:bg-[#121b2e] border border-slate-200 dark:border-slate-800/80 p-2.5 rounded-xl flex flex-col justify-between">
                          <div className="flex items-center gap-1 text-[9px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-mono">
                            <Camera className="h-3 w-3 text-indigo-550 dark:text-indigo-400" />
                            <span>Captures</span>
                          </div>
                          <span className="text-lg font-bold text-slate-700 dark:text-slate-100 mt-1">{tree.count}</span>
                        </div>
                      </div>

                      {/* GPS Coordinates Bar */}
                      <div className="bg-slate-50 dark:bg-[#121b2e] border border-slate-200 dark:border-slate-800/50 px-3 py-2 rounded-xl flex items-center gap-2 mb-3 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                        <div className="flex justify-between w-full">
                          <span>LAT: {coord.lat.toFixed(6)}</span>
                          <span>LON: {coord.lon.toFixed(6)}</span>
                        </div>
                      </div>

                      {/* Image Thumbnail wrapper */}
                      {treeImg ? (
                        <div
                          onClick={() => setSelectedPreviewImage(treeImg)}
                          className={`relative group rounded-xl overflow-hidden border bg-slate-100 dark:bg-slate-950 h-32 flex items-center justify-center cursor-pointer transition-all duration-300 shadow-md ${
                            treeStatus.toLowerCase() === 'healthy'
                              ? 'border-emerald-500/20 dark:border-emerald-500/30 hover:border-emerald-400/50 hover:shadow-emerald-500/5'
                              : treeStatus.toLowerCase() === 'intermediate'
                              ? 'border-amber-500/20 dark:border-amber-500/30 hover:border-amber-400/50 hover:shadow-amber-500/5'
                              : treeStatus.toLowerCase() === 'unhealthy'
                              ? 'border-rose-500/20 dark:border-rose-500/30 hover:border-rose-400/50 hover:shadow-rose-500/5'
                              : 'border-slate-300 dark:border-slate-800 hover:border-slate-400/50'
                          }`}
                        >
                          <img
                            src={treeImg}
                            alt="Palm Node Detections"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                              const fallback = document.getElementById(`fallback-${tree.tree_id}`);
                              if (fallback) fallback.style.display = 'flex';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          
                          {/* Zoom Indicator overlay */}
                          <div className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                            <span className="text-[9px] bg-slate-950/90 backdrop-blur-sm border border-slate-800/80 text-cyan-400 font-bold px-2 py-1 rounded-lg shadow-lg flex items-center gap-1.5 uppercase tracking-wider font-mono">
                              <Maximize2 className="h-3.5 w-3.5 animate-pulse" /> Zoom Image
                            </span>
                          </div>

                          {/* JS Image error fallback */}
                          <div
                            id={`fallback-${tree.tree_id}`}
                            className="hidden absolute inset-0 flex flex-col items-center justify-center text-slate-500 text-[10px] space-y-1"
                          >
                            <ImageOff className="h-5 w-5 text-slate-600" />
                            <span>Failed to load image</span>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 py-6 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 text-[10px] space-y-1">
                          <ImageOff className="h-5 w-5 text-slate-400 dark:text-slate-600" />
                          <span>No processed image available</span>
                        </div>
                      )}
                    </div>
                  </Popup>
                )}
              </Marker>
            </Fragment>
          );
        })}
      </MapContainer>

      {/* Floating indicator when spiderfied */}
      {spiderfiedClusterId && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] flex items-center gap-2.5 px-4 py-2 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-md rounded-2xl border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.15)] animate-fade-in text-xs text-slate-100">
          <div className="h-2 w-2 rounded-full bg-cyan-400 animate-ping"></div>
          <span className="font-mono font-medium tracking-wide">
            Viewing Cluster ({treeClusters[spiderfiedClusterId]?.length} trees expanded)
          </span>
          <button
            type="button"
            onClick={() => setSpiderfiedClusterId(null)}
            className="ml-2 px-2.5 py-1 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-lg text-[10px] transition-all active:scale-95 uppercase tracking-wide"
          >
            Collapse
          </button>
        </div>
      )}

      {/* Fullscreen Image Preview Modal */}
      {selectedPreviewImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 animate-fade-in"
          onClick={() => setSelectedPreviewImage(null)}
        >
          <div
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button and interactive controls */}
            <div className="absolute -top-16 left-0 right-0 flex justify-between items-center px-1">
              <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950/40 border border-cyan-800/30 px-3 py-1.5 rounded-xl shadow-lg">
                Scroll Wheel: Zoom ({zoomScale.toFixed(2)}x) • Drag: Pan
              </span>
              <button
                type="button"
                onClick={() => setSelectedPreviewImage(null)}
                className="p-2 text-slate-400 hover:text-white bg-slate-900/80 hover:bg-slate-800/80 border border-slate-700/50 rounded-xl transition-all active:scale-95 flex items-center gap-1.5 px-3 py-2 shadow-lg"
              >
                <X className="h-4 w-4" />
                <span className="text-xs font-semibold">Close Preview</span>
              </button>
            </div>

            {/* Main Preview Image */}
            <div
              className="overflow-hidden rounded-2xl border border-slate-800/80 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-slate-900 flex items-center justify-center p-1.5 cursor-grab active:cursor-grabbing max-h-[80vh] max-w-full"
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              <img
                src={selectedPreviewImage}
                alt="Fullscreen Detection Preview"
                draggable={false}
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
                  transition: isPanning ? 'none' : 'transform 0.1s ease-out',
                }}
                className="max-h-[75vh] max-w-full rounded-xl object-contain select-none pointer-events-none"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeafletMap;
