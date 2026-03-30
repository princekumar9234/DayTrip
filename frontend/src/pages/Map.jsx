import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  MapPin, Navigation, Search, X, Loader2, LocateFixed,
  Layers, Star, Utensils, Landmark, Fuel, Building2,
  Hotel, ChevronDown, ArrowLeft, Route, Clock, Car,
  PersonStanding, Bike,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

/* ── Constants ─────────────────────────────── */
const INDIA_CENTER = { lat: 20.5937, lng: 78.9629 };

const NEARBY_TYPES = [
  { id: 'tourist_attraction', label: 'Tourist Spots', icon: Landmark,  color: '#6366f1' },
  { id: 'restaurant',         label: 'Food',          icon: Utensils,  color: '#f59e0b' },
  { id: 'lodging',            label: 'Hotels',        icon: Hotel,     color: '#10b981' },
{ id: 'hospital',           label: 'Hospitals',     icon: Building2,  color: '#ef4444' },
  { id: 'gas_station',        label: 'Fuel',          icon: Fuel,      color: '#8b5cf6' },
];

const TRAVEL_MODES = [
  { id: 'DRIVING',   label: 'Drive',  icon: Car,            time: null },
  { id: 'WALKING',   label: 'Walk',   icon: PersonStanding, time: null },
  { id: 'BICYCLING', label: 'Cycle',  icon: Bike,           time: null },
];

const MAP_STYLES = {
  dark: [
    { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#8a8a9a' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
    { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2d2d4e' }] },
    { featureType: 'administrative.country', elementType: 'labels.text.fill', stylers: [{ color: '#b4b4d4' }] },
    { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#2a2a42' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1a2d1a' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2d2d4e' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3d3d6e' }] },
    { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#6366f1' }] },
    { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2a2a3e' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0d1b2a' }] },
    { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3d5a7a' }] },
  ],
  light: [
    { elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#f5f5f5" }] },
    { featureType: "administrative.land_parcel", elementType: "labels.text.fill", stylers: [{ color: "#bdbdbd" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
    { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
    { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
    { featureType: "road.arterial", elementType: "labels.text.fill", stylers: [{ color: "#757575" }] },
    { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#dadada" }] },
    { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ color: "#616161" }] },
    { featureType: "road.local", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
    { featureType: "transit.line", elementType: "geometry", stylers: [{ color: "#e5e5e5" }] },
    { featureType: "transit.station", elementType: "geometry", stylers: [{ color: "#eeeeee" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#c9c9c9" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#9e9e9e" }] },
  ],
};

/* ─── Main Component ─────────────────────────── */
const Map = () => {
  const { darkMode } = useTheme();
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const mapObj  = useRef(null);
  const markersRef = useRef([]);
  const dirRendererRef = useRef(null);
  const userMarkerRef = useRef(null);
  const autocompleteRef = useRef(null);
  const searchInputRef = useRef(null);

  const [isReady, setIsReady] = useState(false);
  const [apiMissing, setApiMissing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [destination, setDestination] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null); // { distance, duration, mode }
  const [travelMode, setTravelMode] = useState('DRIVING');
  const [activeCategory, setActiveCategory] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [mapLayer, setMapLayer] = useState(darkMode ? 'dark' : 'roadmap'); // Sync with theme
  const [showLayerMenu, setShowLayerMenu] = useState(false);
  const autocompleteService = useRef(null);
  const placesService = useRef(null);
  const dirService = useRef(null);

  // Auto-sync map style with application theme
  useEffect(() => {
    setMapLayer(darkMode ? 'dark' : 'roadmap');
  }, [darkMode]);

  /* ── Init map ──────────────────────────────── */
  useEffect(() => {
    const init = () => {
      if (!window.google?.maps) { setApiMissing(true); return; }
      if (!mapRef.current) return;

      const map = new window.google.maps.Map(mapRef.current, {
        center: INDIA_CENTER,
        zoom: 5,
        mapTypeControl: false,
        streetViewControl: true,
        fullscreenControl: false,
        zoomControl: false,
        styles: MAP_STYLES.dark,
        gestureHandling: 'greedy',
      });

      mapObj.current = map;
      dirRendererRef.current = new window.google.maps.DirectionsRenderer({
        map,
        suppressMarkers: false,
        polylineOptions: { strokeColor: '#6366f1', strokeWeight: 5, strokeOpacity: 0.9 },
      });
      placesService.current = new window.google.maps.places.PlacesService(map);
      dirService.current = new window.google.maps.DirectionsService();
      autocompleteService.current = new window.google.maps.places.AutocompleteService();

      setIsReady(true);
    };

    // Wait briefly if Google Maps loads late
    if (window.google?.maps) {
      init();
    } else {
      const t = setTimeout(init, 1200);
      return () => clearTimeout(t);
    }
  }, []);

  /* ── Apply map layer ───────────────────────── */
  useEffect(() => {
    if (!mapObj.current) return;
    if (mapLayer === 'dark')      { mapObj.current.setMapTypeId('roadmap'); mapObj.current.setOptions({ styles: MAP_STYLES.dark }); }
    if (mapLayer === 'roadmap')   { mapObj.current.setMapTypeId('roadmap'); mapObj.current.setOptions({ styles: MAP_STYLES.light }); }
    if (mapLayer === 'satellite') { mapObj.current.setMapTypeId('satellite'); mapObj.current.setOptions({ styles: [] }); }
  }, [mapLayer]);

  /* ── Get user location ─────────────────────── */
  const getUserLocation = useCallback(() => {
    if (!navigator.geolocation) { setError('Geolocation not supported'); return; }
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCurrentLocation(loc);

        if (mapObj.current) {
          mapObj.current.panTo(loc);
          mapObj.current.setZoom(14);

          // Remove old user marker
          if (userMarkerRef.current) userMarkerRef.current.setMap(null);

          userMarkerRef.current = new window.google.maps.Marker({
            position: loc,
            map: mapObj.current,
            title: 'You are here',
            icon: {
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: '#6366f1',
              fillOpacity: 1,
              strokeColor: '#fff',
              strokeWeight: 3,
            },
            zIndex: 999,
          });
        }
        setIsLoading(false);
      },
      () => { setError('Cannot get your location. Please allow location access.'); setIsLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  /* Auto-get location when map is ready */
  useEffect(() => { if (isReady) getUserLocation(); }, [isReady, getUserLocation]);

  /* ── Autocomplete search ───────────────────── */
  const handleSearchInput = (val) => {
    setSearchQuery(val);
    if (!val.trim() || !autocompleteService.current) { setSuggestions([]); setShowSearchResults(false); return; }

    autocompleteService.current.getPlacePredictions(
      { input: val, componentRestrictions: { country: 'IN' } },
      (preds, status) => {
        if (status === window.google.maps.places.PlacesServiceStatus.OK && preds) {
          setSuggestions(preds.slice(0, 6));
          setShowSearchResults(true);
        } else {
          setSuggestions([]);
        }
      }
    );
  };

  /* ── Select a place from suggestions ──────── */
  const selectPlace = (placeId, description) => {
    setSearchQuery(description);
    setShowSearchResults(false);
    setSuggestions([]);

    if (!placesService.current) return;
    placesService.current.getDetails({ placeId, fields: ['geometry', 'name', 'formatted_address', 'rating', 'photos'] }, (place, status) => {
      if (status !== window.google.maps.places.PlacesServiceStatus.OK || !place?.geometry) return;

      const loc = { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() };
      setDestination({ ...loc, name: place.name, address: place.formatted_address });

      // Add marker
      clearMarkers();
      new window.google.maps.Marker({
        position: loc,
        map: mapObj.current,
        title: place.name,
        animation: window.google.maps.Animation.DROP,
      });

      mapObj.current.panTo(loc);
      mapObj.current.setZoom(15);

      // Auto-route if we have user location
      if (currentLocation) calcRoute(loc, travelMode);
    });
  };

  /* ── Calculate route ───────────────────────── */
  const calcRoute = useCallback((dest, mode) => {
    if (!currentLocation || !dirService.current || !dirRendererRef.current) return;
    setIsLoading(true);

    dirService.current.route(
      {
        origin: currentLocation,
        destination: dest || destination,
        travelMode: window.google.maps.TravelMode[mode || travelMode],
      },
      (result, status) => {
        setIsLoading(false);
        if (status === window.google.maps.DirectionsStatus.OK) {
          dirRendererRef.current.setDirections(result);
          const leg = result.routes[0].legs[0];
          setRouteInfo({ distance: leg.distance.text, duration: leg.duration.text, mode: mode || travelMode });
        } else {
          setError('Could not find a route. Try a different mode.');
        }
      }
    );
  }, [currentLocation, destination, travelMode]);

  /* ── When mode changes, recalculate ─────────── */
  useEffect(() => {
    if (destination && currentLocation) calcRoute(destination, travelMode);
  }, [travelMode]); // eslint-disable-line

  /* ── Nearby search ─────────────────────────── */
  const searchNearby = (type) => {
    if (!mapObj.current || !placesService.current) return;
    setActiveCategory(type);
    setIsLoading(true);
    clearMarkers();

    const center = currentLocation || mapObj.current.getCenter();
    placesService.current.nearbySearch(
      { location: center, radius: 5000, type },
      (results, status) => {
        setIsLoading(false);
        if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
          setNearbyPlaces(results.slice(0, 8));
          results.slice(0, 8).forEach(place => {
            const m = new window.google.maps.Marker({
              position: place.geometry.location,
              map: mapObj.current,
              title: place.name,
              animation: window.google.maps.Animation.DROP,
            });
            m.addListener('click', () => setSelectedPlace(place));
            markersRef.current.push(m);
          });
        } else {
          setNearbyPlaces([]);
          setError('No places found nearby.');
        }
      }
    );
  };

  const clearMarkers = () => {
    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];
  };

  const clearRoute = () => {
    if (dirRendererRef.current) dirRendererRef.current.setDirections({ routes: [] });
    setRouteInfo(null);
    setDestination(null);
    setSearchQuery('');
    clearMarkers();
    setSelectedPlace(null);
    setNearbyPlaces([]);
    setActiveCategory(null);
  };

  /* ── Zoom controls ─────────────────────────── */
  const zoom = (dir) => { if (mapObj.current) mapObj.current.setZoom(mapObj.current.getZoom() + dir); };

  /* ─── API Missing fallback ─────────────────── */
  if (apiMissing) {
    return (
      <div className="min-h-screen bg-mesh flex flex-col items-center justify-center p-8 text-center">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6 mx-auto"
          style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)' }}>
          <MapPin className="w-10 h-10 text-amber-400" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Google Maps Not Available</h2>
        <p className="text-white/40 text-sm mb-6">The Maps API key may not be configured or has an error.</p>
        <button onClick={() => navigate('/')} className="btn-primary">Back to Home</button>
      </div>
    );
  }

  /* ─── Main UI ────────────────────────────────── */
  return (
    <div className="fixed inset-0 flex flex-col">
      {/* ── Map canvas (full screen) ── */}
      <div ref={mapRef} className="flex-1 w-full" />

      {/* ── Top Search Bar ── */}
      <div className="absolute top-0 left-0 right-0 z-30 p-3 lg:top-16">
        <div className="max-w-2xl mx-auto">
          <div className="rounded-2xl shadow-2xl overflow-hidden glass transition-all duration-300"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)' }}>

            {/* Search input row */}
            <div className="flex items-center gap-2 p-3">
              <button
                onClick={() => navigate('/')}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors hover:bg-primary-500/10 border-adaptive"
                style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)' }}
              >
                <ArrowLeft className="w-5 h-5 text-main" />
              </button>

              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dim opacity-50" />
                <input
                  ref={searchInputRef}
                  id="map-search"
                  type="text"
                  value={searchQuery}
                  onChange={e => handleSearchInput(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSearchResults(true)}
                  placeholder="Search places, landmarks..."
                  className="w-full pl-9 pr-8 py-2.5 bg-adaptive text-main text-sm rounded-xl transition-all outline-none"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)' }}
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setSuggestions([]); setShowSearchResults(false); }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-dim hover:text-main">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {isLoading && <Loader2 className="w-5 h-5 text-primary-400 animate-spin flex-shrink-0" />}

              {/* Layer toggle */}
              <div className="relative">
                <button
                  onClick={() => setShowLayerMenu(m => !m)}
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors hover:bg-primary-500/10"
                  style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)' }}
                >
                  <Layers className="w-4 h-4 text-dim" />
                </button>
                {showLayerMenu && (
                  <div className="absolute right-0 top-11 rounded-xl overflow-hidden z-50 min-w-[140px] shadow-2xl animate-fade-scale"
                    style={{ background: 'var(--secondary-bg)', border: '1px solid var(--glass-border)' }}>
                    {[
                      { id: 'dark', label: '🌙 Dark' },
                      { id: 'roadmap', label: '🗺️ Standard' },
                      { id: 'satellite', label: '🛰️ Satellite' },
                    ].map(l => (
                      <button key={l.id} onClick={() => { setMapLayer(l.id); setShowLayerMenu(false); }}
                        className="w-full px-4 py-3 text-left text-sm transition-colors hover:bg-primary-500/10 border-b border-adaptive last:border-0"
                        style={{ color: mapLayer === l.id ? '#818cf8' : 'var(--text-secondary)', fontWeight: mapLayer === l.id ? '600' : '400' }}>
                        {l.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Autocomplete suggestions */}
            {showSearchResults && suggestions.length > 0 && (
              <div className="border-t border-adaptive max-h-52 overflow-y-auto">
                {suggestions.map(s => (
                  <button key={s.place_id} onClick={() => selectPlace(s.place_id, s.description)}
                    className="w-full flex items-start gap-3 px-4 py-3 hover:bg-primary-500/5 transition-colors text-left border-b border-adaptive/30 last:border-0">
                    <MapPin className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-main text-sm font-medium truncate">{s.structured_formatting?.main_text}</p>
                      <p className="text-dim text-xs truncate opacity-60">{s.structured_formatting?.secondary_text}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Category chips */}
            <div className="flex gap-2 px-3 pb-3 overflow-x-auto scrollbar-hide border-t border-adaptive" style={{ paddingTop: '10px' }}>
              {NEARBY_TYPES.map(({ id, label, icon: Icon, color }) => (
                <button
                  key={id}
                  onClick={() => activeCategory === id ? (setActiveCategory(null), clearMarkers(), setNearbyPlaces([])) : searchNearby(id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-all font-medium"
                  style={
                    activeCategory === id
                      ? { background: `${color}25`, border: `1px solid ${color}50`, color }
                      : { background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-secondary)' }
                  }
                >
                  <Icon className="w-3 h-3" />{label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right-side controls ── */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
        {/* Zoom + */}
        <button onClick={() => zoom(1)} className="w-10 h-10 rounded-xl flex items-center justify-center text-main font-bold text-lg hover:bg-primary-500/10 shadow-lg transition-all"
          style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)', backdropFilter: 'blur(10px)' }}>+</button>
        {/* Zoom - */}
        <button onClick={() => zoom(-1)} className="w-10 h-10 rounded-xl flex items-center justify-center text-main font-bold text-lg hover:bg-primary-500/10 shadow-lg transition-all"
          style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)', backdropFilter: 'blur(10px)' }}>−</button>
        {/* Locate */}
        <button onClick={getUserLocation} className="w-10 h-10 rounded-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all"
          style={{ background: 'var(--btn-primary-bg, linear-gradient(135deg, #6366f1, #8b5cf6))', border: 'none', boxShadow: '0 8px 24px rgba(99,102,241,0.4)', color: 'white' }}>
          <LocateFixed className="w-5 h-5" />
        </button>
      </div>

      {/* ── Bottom Panel ── */}
      <div className="absolute bottom-20 lg:bottom-16 left-3 right-3 z-20 max-w-2xl mx-auto space-y-2">

        {/* Route info + travel mode toggle */}
        {destination && (
          <div className="rounded-2xl p-4 shadow-2xl glass transition-all animate-slide-up" style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)' }}>
            {/* Destination row */}
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.25)' }}>
                <MapPin className="w-5 h-5 text-primary-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-main font-semibold text-sm truncate">{destination.name || searchQuery}</p>
                <p className="text-dim text-xs truncate opacity-70">{destination.address}</p>
              </div>
              <button onClick={clearRoute} className="text-dim hover:text-main transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Travel modes */}
            <div className="flex gap-2 mb-3">
              {TRAVEL_MODES.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setTravelMode(id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold flex-1 justify-center transition-all"
                  style={
                    travelMode === id
                      ? { background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', color: '#818cf8' }
                      : { background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-secondary)' }
                  }
                >
                  <Icon className="w-3.5 h-3.5" /> {label}
                </button>
              ))}
            </div>

            {/* Route details */}
            {routeInfo && (
              <div className="flex items-center gap-4 px-4 py-3 rounded-xl" style={{ background: 'rgba(99,102,241,0.08)' }}>
                <div className="flex items-center gap-1.5">
                  <Route className="w-4 h-4 text-primary-400" />
                  <span className="text-main font-semibold text-sm">{routeInfo.distance}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-500" />
                  <span className="text-main font-semibold text-sm">{routeInfo.duration}</span>
                </div>
                <button
                  onClick={() => calcRoute(destination, travelMode)}
                  className="ml-auto text-xs font-bold px-4 py-2 rounded-lg bg-indigo-500 text-white shadow-md hover:bg-indigo-600 transition-all"
                >
                  <Navigation className="w-3.5 h-3.5 inline mr-1" />Go
                </button>
              </div>
            )}
          </div>
        )}

        {/* Nearby places list */}
        {nearbyPlaces.length > 0 && !destination && (
          <div className="rounded-2xl overflow-hidden shadow-2xl glass transition-all" style={{ background: 'var(--card-bg)', border: '1px solid var(--glass-border)' }}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-adaptive/40">
              <p className="text-main font-semibold text-sm">{nearbyPlaces.length} places found nearby</p>
              <button onClick={() => { clearMarkers(); setNearbyPlaces([]); setActiveCategory(null); }} className="text-dim hover:text-main">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {nearbyPlaces.map((place, i) => (
                <button key={i}
                  onClick={() => {
                    mapObj.current.panTo(place.geometry.location);
                    mapObj.current.setZoom(16);
                    setSelectedPlace(place);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-4 hover:bg-primary-500/5 transition-colors text-left border-b border-adaptive last:border-0"
                >
                  <MapPin className="w-4 h-4 text-primary-400 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-main text-sm font-semibold truncate">{place.name}</p>
                    <p className="text-dim text-xs truncate opacity-70">{place.vicinity}</p>
                  </div>
                  {place.rating && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-dim text-xs font-bold">{place.rating}</span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected place card */}
        {selectedPlace && (
          <div className="rounded-2xl p-5 flex items-start gap-3 shadow-2xl glass animate-slide-up"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--primary-500, #6366f1)', borderOpacity: 0.3, backdropFilter: 'blur(20px)' }}>
            <div className="flex-1 min-w-0">
              <p className="text-main font-bold">{selectedPlace.name}</p>
              <p className="text-dim text-xs mt-0.5 opacity-70">{selectedPlace.vicinity}</p>
              {selectedPlace.rating && (
                <div className="flex items-center gap-1 mt-2">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  <span className="text-amber-500 text-xs font-bold">{selectedPlace.rating}</span>
                  <span className="text-dim text-xs opacity-50">({selectedPlace.user_ratings_total} reviews)</span>
                </div>
              )}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <button
                onClick={() => {
                  const loc = { lat: selectedPlace.geometry.location.lat(), lng: selectedPlace.geometry.location.lng(), name: selectedPlace.name, address: selectedPlace.vicinity };
                  setDestination(loc);
                  calcRoute(loc, travelMode);
                  setSelectedPlace(null);
                  setNearbyPlaces([]);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-primary-500 text-white shadow-lg hover:bg-primary-600 transition-all"
              >
                <Navigation className="w-3.5 h-3.5 inline mr-1" />Route
              </button>
              <button onClick={() => setSelectedPlace(null)} className="text-dim hover:text-main mt-1">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Error toast */}
        {error && (
          <div className="rounded-xl px-4 py-3 flex items-center gap-2 text-sm"
            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)}><X className="w-4 h-4" /></button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Map;
