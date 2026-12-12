/**
 * AirAware Interactive Pollution Map Module
 * Uses Leaflet (no API key required) with a graceful SVG fallback if offline.
 */

import { PRESET_CITIES, getAqiMeta, fetchCityAirQuality, searchCities } from "./data.js";

let mapInstance = null;
let markersLayer = null;
let cityDataCache = new Map();
let selectedMapCity = null;
let onInspectCityCallback = null;

function updateInfoPanel(data) {
  selectedMapCity = data;
  const meta = getAqiMeta(data.current.aqi);

  document.getElementById("mapPanelSource").textContent = data.isLive ? "Live Data" : "Sample Demo Data";
  document.getElementById("mapPanelCity").textContent = data.city;
  document.getElementById("mapPanelCountry").textContent = data.country;

  const aqiEl = document.getElementById("mapPanelAqi");
  aqiEl.textContent = data.current.aqi;
  aqiEl.style.color = meta.color;

  const catEl = document.getElementById("mapPanelCategory");
  catEl.textContent = meta.category;
  catEl.style.backgroundColor = meta.bg;
  catEl.style.color = meta.textColor;

  document.getElementById("mapPanelPm25").textContent = `${data.current.pm25} µg/m³`;
  document.getElementById("mapPanelPm10").textContent = `${data.current.pm10} µg/m³`;
  document.getElementById("mapPanelNo2").textContent = `${data.current.no2} µg/m³`;
  document.getElementById("mapPanelO3").textContent = `${data.current.o3} µg/m³`;
  document.getElementById("mapPanelAdvice").textContent = meta.advice;
}

function createMarkerIcon(aqi) {
  const meta = getAqiMeta(aqi);
  return L.divIcon({
    className: "",
    html: `<div class="custom-aqi-marker" style="background:${meta.color};width:36px;height:36px;">${aqi}</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18]
  });
}

function addOrUpdateMarker(data) {
  if (!mapInstance || !markersLayer) return;

  const marker = L.marker([data.lat, data.lon], {
    icon: createMarkerIcon(data.current.aqi)
  });

  marker.bindTooltip(`${data.city}: AQI ${data.current.aqi}`, {
    direction: "top",
    offset: [0, -16]
  });

  marker.on("click", () => {
    updateInfoPanel(data);
    mapInstance.panTo([data.lat, data.lon], { animate: true });
  });

  marker.addTo(markersLayer);
}

function renderFallbackMap(citiesData) {
  const mapEl = document.getElementById("pollutionMap");
  const fallbackEl = document.getElementById("mapFallback");
  const container = document.getElementById("fallbackSvgContainer");
  if (!fallbackEl || !container) return;

  if (mapEl) mapEl.hidden = true;
  fallbackEl.hidden = false;

  // Simple equirectangular projection for India + global cities
  const width = 760;
  const height = 420;
  const buttonsHtml = citiesData
    .map((d) => {
      const meta = getAqiMeta(d.current.aqi);
      const x = ((d.lon + 180) / 360) * width;
      const y = ((90 - d.lat) / 180) * height;
      return `
        <g class="fallback-pin" data-city="${d.city}" style="cursor:pointer">
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="${meta.color}" stroke="#fff" stroke-width="2.5" />
          <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">${d.current.aqi}</text>
          <text x="${x.toFixed(1)}" y="${(y + 26).toFixed(1)}" text-anchor="middle" fill="#0f291e" font-size="10" font-weight="600">${d.city}</text>
        </g>
      `;
    })
    .join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="background:#e8f6ee;border-radius:12px;">
      <rect width="${width}" height="${height}" fill="#e8f6ee" rx="12" />
      <text x="20" y="30" fill="#065f46" font-size="13" font-weight="700">Global & India AQI Pinboard (Offline Fallback)</text>
      ${buttonsHtml}
    </svg>
  `;

  container.querySelectorAll(".fallback-pin").forEach((pin) => {
    pin.addEventListener("click", () => {
      const name = pin.getAttribute("data-city");
      const found = cityDataCache.get(name);
      if (found) updateInfoPanel(found);
    });
  });
}

export async function initPollutionMap(onInspectCity) {
  onInspectCityCallback = onInspectCity;

  const inspectBtn = document.getElementById("loadInDashboardBtn");
  if (inspectBtn) {
    inspectBtn.addEventListener("click", () => {
      if (selectedMapCity && onInspectCityCallback) {
        onInspectCityCallback({
          name: selectedMapCity.city,
          country: selectedMapCity.country,
          lat: selectedMapCity.lat,
          lon: selectedMapCity.lon
        });
        document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // Fetch initial city markers in parallel
  const initialResults = await Promise.all(
    PRESET_CITIES.map(async (c) => {
      const data = await fetchCityAirQuality(c);
      cityDataCache.set(c.name, data);
      return data;
    })
  );

  // Set default panel to New Delhi
  if (initialResults.length > 0) {
    updateInfoPanel(initialResults[0]);
  }

  // Check if Leaflet loaded properly
  if (typeof L === "undefined") {
    renderFallbackMap(initialResults);
    return;
  }

  const mapContainer = document.getElementById("pollutionMap");
  if (!mapContainer) return;

  mapInstance = L.map("pollutionMap", {
    center: [22.5, 78.9],
    zoom: 5,
    minZoom: 2,
    scrollWheelZoom: false
  });

  const tileLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO',
    subdomains: "abcd",
    maxZoom: 18
  });

  let tileErrors = 0;
  tileLayer.on("tileerror", () => {
    tileErrors++;
    if (tileErrors >= 4) {
      renderFallbackMap(Array.from(cityDataCache.values()));
    }
  });

  tileLayer.addTo(mapInstance);
  markersLayer = L.layerGroup().addTo(mapInstance);

  initialResults.forEach((data) => addOrUpdateMarker(data));

  // Focus buttons
  document.getElementById("focusIndiaBtn")?.addEventListener("click", () => {
    mapInstance?.setView([22.5, 78.9], 5, { animate: true });
  });

  document.getElementById("focusWorldBtn")?.addEventListener("click", () => {
    mapInstance?.setView([20, 15], 2, { animate: true });
  });

  // Map city search
  const handleMapSearch = async () => {
    const input = document.getElementById("mapSearchInput");
    const query = input?.value.trim();
    if (!query) return;

    const matches = await searchCities(query);
    if (matches.length === 0) return;

    const target = matches[0];
    const data = await fetchCityAirQuality(target);
    cityDataCache.set(target.name, data);
    addOrUpdateMarker(data);
    updateInfoPanel(data);
    mapInstance?.setView([target.lat, target.lon], 7, { animate: true });
  };

  document.getElementById("mapSearchBtn")?.addEventListener("click", handleMapSearch);
  document.getElementById("mapSearchInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleMapSearch();
    }
  });
}
