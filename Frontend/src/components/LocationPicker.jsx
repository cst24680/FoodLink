import React, { useState, useCallback, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Box, Typography, Button, TextField, CircularProgress, Paper, List, ListItemButton, ListItemText, InputAdornment } from '@mui/material';
import { MyLocation as MyLocationIcon, Search as SearchIcon } from '@mui/icons-material';
import 'leaflet/dist/leaflet.css';

const defaultCenter = [9.9816, 76.2999]; // Ernakulam District center
const NOMINATIM_UA = 'FoodLink-App/1.0';

// Restrict map to Ernakulam District bounds
const ERNAKULAM_BOUNDS = L.latLngBounds(
    [9.5, 76.0],   // Southwest corner
    [10.3, 76.7]   // Northeast corner
);

const createIcon = () =>
    new L.Icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
    });

function FlyTo({ position }) {
    const map = useMap();
    useEffect(() => {
        if (position && position[0] != null && position[1] != null) {
            map.flyTo(position, 15, { duration: 0.5 });
        }
    }, [position, map]);
    return null;
}

function MapClickHandler({ onLocationSelect, setGeocoding }) {
    useMapEvents({
        click(e) {
            onLocationSelect(e.latlng.lat, e.latlng.lng, true);
            setGeocoding(true);
        },
    });
    return null;
}

async function reverseGeocode(lat, lng) {
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
            { headers: { 'Accept-Language': 'en', 'User-Agent': NOMINATIM_UA } }
        );
        const data = await res.json();
        return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    } catch {
        return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
}

async function searchLocation(query) {
    if (!query || query.trim().length < 2) return [];
    try {
        const res = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query.trim())}&limit=5&addressdetails=0&viewbox=76.0,9.5,76.7,10.3&bounded=1`,
            { headers: { 'Accept-Language': 'en', 'User-Agent': NOMINATIM_UA } }
        );
        const data = await res.json();
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

export default function LocationPicker({ label = 'Pin location', value = {}, onChange, height = 280 }) {
    const { address = '', lat, lng } = value;
    const [position, setPosition] = useState(
        lat != null && lng != null ? [lat, lng] : null
    );
    const [geocoding, setGeocoding] = useState(false);
    const [manualAddress, setManualAddress] = useState(address);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchDebounceRef = useRef(null);
    const searchWrapperRef = useRef(null);

    const handleLocationSelect = useCallback(
        async (latitude, longitude, shouldGeocode = false) => {
            setPosition([latitude, longitude]);
            let addr = manualAddress || '';
            if (shouldGeocode) {
                setGeocoding(true);
                addr = await reverseGeocode(latitude, longitude);
                setGeocoding(false);
                setManualAddress(addr);
            }
            onChange({ address: addr || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`, lat: latitude, lng: longitude });
        },
        [onChange, manualAddress]
    );

    const handleUseMyLocation = () => {
        if (!navigator.geolocation) return;
        setGeocoding(true);
        navigator.geolocation.getCurrentPosition(
            async (pos) => {
                const { latitude, longitude } = pos.coords;
                const addr = await reverseGeocode(latitude, longitude);
                setGeocoding(false);
                setPosition([latitude, longitude]);
                setManualAddress(addr);
                onChange({ address: addr, lat: latitude, lng: longitude });
            },
            () => setGeocoding(false),
            { enableHighAccuracy: true }
        );
    };

    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            setShowSuggestions(false);
            return;
        }
        if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
        searchDebounceRef.current = setTimeout(async () => {
            setSearching(true);
            const results = await searchLocation(searchQuery);
            setSearchResults(results);
            setShowSuggestions(results.length > 0);
            setSearching(false);
            searchDebounceRef.current = null;
        }, 400);
        return () => {
            if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
        };
    }, [searchQuery]);

    const handleSelectSearchResult = useCallback(
        (item) => {
            const lat = parseFloat(item.lat);
            const lng = parseFloat(item.lon);
            const addr = item.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
            setPosition([lat, lng]);
            setManualAddress(addr);
            setSearchQuery('');
            setSearchResults([]);
            setShowSuggestions(false);
            onChange({ address: addr, lat, lng });
        },
        [onChange]
    );

    useEffect(() => {
        function handleClickOutside(e) {
            if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <Box>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                {label}
            </Typography>
            <Box ref={searchWrapperRef} sx={{ position: 'relative', mb: 1 }}>
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Search place or address…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => searchResults.length > 0 && setShowSuggestions(true)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                {searching ? <CircularProgress size={20} /> : <SearchIcon fontSize="small" color="action" />}
                            </InputAdornment>
                        ),
                    }}
                    sx={{ mb: 1 }}
                />
                {showSuggestions && searchResults.length > 0 && (
                    <Paper
                        elevation={3}
                        sx={{
                            position: 'absolute',
                            top: '100%',
                            left: 0,
                            right: 0,
                            zIndex: 1300,
                            maxHeight: 220,
                            overflow: 'auto',
                        }}
                    >
                        <List dense disablePadding>
                            {searchResults.map((item, idx) => (
                                <ListItemButton
                                    key={idx}
                                    onClick={() => handleSelectSearchResult(item)}
                                >
                                    <ListItemText
                                        primary={item.display_name}
                                        primaryTypographyProps={{ variant: 'body2' }}
                                    />
                                </ListItemButton>
                            ))}
                        </List>
                    </Paper>
                )}
            </Box>
            <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Address (click map to set or use current location)"
                    value={manualAddress || address}
                    onChange={(e) => {
                        setManualAddress(e.target.value);
                        onChange({ ...value, address: e.target.value });
                    }}
                />
                <Button
                    variant="outlined"
                    size="small"
                    startIcon={geocoding ? <CircularProgress size={16} /> : <MyLocationIcon />}
                    onClick={handleUseMyLocation}
                    disabled={geocoding}
                >
                    My location
                </Button>
            </Box>
            <Box sx={{ height, borderRadius: 2, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
                <MapContainer
                    center={position || defaultCenter}
                    zoom={position ? 15 : 11}
                    style={{ height: '100%', width: '100%' }}
                    maxBounds={ERNAKULAM_BOUNDS}
                    maxBoundsViscosity={1.0}
                    minZoom={10}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {position && <Marker position={position} icon={createIcon()} />}
                    <FlyTo position={position} />
                    <MapClickHandler onLocationSelect={handleLocationSelect} setGeocoding={setGeocoding} />
                </MapContainer>
            </Box>
            {geocoding && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    Getting address…
                </Typography>
            )}
        </Box>
    );
}
