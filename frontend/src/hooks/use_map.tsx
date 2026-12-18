"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { LatLng, LeafletMap, Marker as LeafletMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { StationDTO } from "../api";

type MapHookReturnType = {
    mapContainerRef: RefObject<HTMLDivElement | null>;
    loading: boolean;
    error: string | undefined;
};

type MapHookProps = {
    stations: StationDTO[];
    addMarkerAction?: (latlng: LatLng) => void;
    clickMarkerAction?: (stationId: string) => void;
};

export const useMap = ({ stations, addMarkerAction, clickMarkerAction }: MapHookProps): MapHookReturnType => {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = useRef<LeafletMap | null>(null);
    const selectedMarkerRef = useRef<LeafletMarker | null>(null);
    const addMarkerActionRef = useRef(addMarkerAction);
    const clickMarkerActionRef = useRef(clickMarkerAction);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | undefined>();

    useEffect(() => {
        addMarkerActionRef.current = addMarkerAction;
    }, [addMarkerAction]);

    useEffect(() => {
        clickMarkerActionRef.current = clickMarkerAction;
    }, [clickMarkerAction])

    useEffect(() => {
        if (!mapContainerRef.current || mapInstanceRef.current) return;

        let isMounted = true;
        let invalidateTimer: ReturnType<typeof setTimeout> | undefined;

        const initMap = async () => {
            setLoading(true);
            try {
                const { LeafletMap, TileLayer, LayerGroup, Marker, Icon } = await import("leaflet");

                if (!isMounted || !mapContainerRef.current) return;

                const customIcon = new Icon({
                    iconUrl: "/pin.png",
                    iconSize: [50, 50],
                    iconAnchor: [25, 50],
                    popupAnchor: [0, -50],
                });

                const map = new LeafletMap(mapContainerRef.current).setView([50.0121, 20.9858], 13);

                if (addMarkerActionRef.current !== undefined) {
                    map.on("click", (e) => {
                        const latlng = e.latlng;
                        if (selectedMarkerRef.current) {
                            selectedMarkerRef.current.setLatLng(latlng);
                        } else {
                            selectedMarkerRef.current = new Marker(latlng, { icon: customIcon }).addTo(map);
                        }
                        addMarkerActionRef.current?.(latlng);
                    });
                }

                new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
                }).addTo(map);

                const markersLayer = new LayerGroup();
                stations.forEach((station) => {
                    const popupContent = document.createElement("div");
                    const title = document.createElement("strong");
                    title.textContent = station.name;
                    const divider = document.createElement("hr");
                    const latLine = document.createElement("p");
                    latLine.textContent = `Szerokość geo.: ${station.lat}`;
                    const lngLine = document.createElement("p");
                    lngLine.textContent = `Długość geo.: ${station.lng}`;
                    const elevLine = document.createElement("p");
                    elevLine.textContent = `Wysokość n.p.m.: ${station.elevation}`;
                    popupContent.append(title, divider, latLine, lngLine, elevLine);

                    const marker = new Marker([station.lat, station.lng], { icon: customIcon })
                        .addTo(markersLayer)
                        .bindPopup(popupContent);
                    if(clickMarkerActionRef.current !== undefined){
                        marker.on('click', () => {
                            clickMarkerActionRef.current?.(station.id);
                        })
                    }
                });
                markersLayer.addTo(map);

                mapInstanceRef.current = map;

                invalidateTimer = setTimeout(() => {
                    if (isMounted) {
                        map.invalidateSize();
                    }
                }, 150);
            } catch (e) {
                console.error(e);
                if (isMounted) setError("Wystąpił problem z mapą.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        initMap();

        return () => {
            isMounted = false;
            if (invalidateTimer) clearTimeout(invalidateTimer);
            selectedMarkerRef.current = null;
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [stations]);

    return {
        mapContainerRef,
        loading,
        error,
    };
};
