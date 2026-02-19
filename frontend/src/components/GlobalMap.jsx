import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const GlobalMap = ({ attacks }) => {
    const position = [20, 0]; // Center of world

    // Custom Skull Icon using Leaflet DivIcon
    const skullIconHtml = `
      <div class="relative flex items-center justify-center w-8 h-8">
        <div class="absolute w-full h-full bg-cyber-danger/20 rounded-full animate-ping opacity-75"></div>
        <div class="relative z-10 text-cyber-danger drop-shadow-[0_0_5px_rgba(239,68,68,1)]">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="m12.5 17-.5-1-.5 1h1z"/>
                <circle cx="9" cy="12" r="1"/>
                <circle cx="15" cy="12" r="1"/>
                <path d="M8 18v-2h-.5a.5.5 0 0 1-.5-.5v-4a5 5 0 0 1 10 0v4a.5.5 0 0 1-.5.5H16v2"/>
                <path d="M12 18v2"/>
                <path d="M9 22h6"/>
            </svg>
        </div>
      </div>
    `;

    const customIcon = new L.DivIcon({
        className: 'bg-transparent',
        html: skullIconHtml,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -10]
    });

    return (
        <div className="h-full w-full rounded-xl overflow-hidden border border-cyber-700/50 relative z-0">
            <MapContainer
                center={position}
                zoom={2}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%', background: '#020617' }}
                attributionControl={false}
            >
                {/* Dark Theme Map Tiles */}
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />

                {attacks.map((attack, idx) => (
                    attack.geo && (
                        <Marker
                            key={idx}
                            position={[attack.geo.lat, attack.geo.long]}
                            icon={customIcon}
                        >
                            <Popup className="custom-popup">
                                <div className="bg-cyber-900/90 backdrop-blur text-white p-3 rounded-lg shadow-xl border border-cyber-700 text-xs font-mono">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-cyber-danger font-bold uppercase">Threat Detected</span>
                                    </div>
                                    <p className="text-cyber-accent font-bold text-sm mb-1">{attack.src_ip}</p>
                                    <p className="text-cyber-400">{attack.geo.country}</p>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>

            {/* Overlay to give it a blue tint */}
            <div className="absolute inset-0 bg-cyber-900/20 pointer-events-none z-[400]"></div>
        </div>
    );
};

export default GlobalMap;
