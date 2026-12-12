/**
 * AirAware Data Layer
 * Integrates Open-Meteo Air Quality, Weather, and Geocoding APIs.
 * Falls back gracefully to clearly labelled Sample Demonstration Data if offline.
 */

export const PRESET_CITIES = [
  { name: "New Delhi", country: "India", lat: 28.6139, lon: 77.209, demoAqi: 184, demoPm25: 98.4, demoPm10: 156.2, demoNo2: 46.5, demoO3: 38.0, demoTemp: 24.5, demoHumidity: 52 },
  { name: "Mumbai", country: "India", lat: 19.076, lon: 72.8777, demoAqi: 112, demoPm25: 40.2, demoPm10: 84.5, demoNo2: 34.1, demoO3: 44.2, demoTemp: 29.8, demoHumidity: 68 },
  { name: "Bengaluru", country: "India", lat: 12.9716, lon: 77.5946, demoAqi: 64, demoPm25: 18.4, demoPm10: 42.0, demoNo2: 21.3, demoO3: 51.0, demoTemp: 24.1, demoHumidity: 60 },
  { name: "Pune", country: "India", lat: 18.5204, lon: 73.8567, demoAqi: 86, demoPm25: 28.9, demoPm10: 63.4, demoNo2: 26.8, demoO3: 48.5, demoTemp: 26.4, demoHumidity: 54 },
  { name: "Hyderabad", country: "India", lat: 17.385, lon: 78.4867, demoAqi: 78, demoPm25: 24.7, demoPm10: 55.1, demoNo2: 24.2, demoO3: 49.0, demoTemp: 27.2, demoHumidity: 49 },
  { name: "Chennai", country: "India", lat: 13.0827, lon: 80.2707, demoAqi: 58, demoPm25: 15.6, demoPm10: 38.2, demoNo2: 19.5, demoO3: 42.1, demoTemp: 30.1, demoHumidity: 74 },
  { name: "Kolkata", country: "India", lat: 22.5726, lon: 88.3639, demoAqi: 148, demoPm25: 55.3, demoPm10: 108.4, demoNo2: 39.0, demoO3: 41.2, demoTemp: 26.8, demoHumidity: 66 },
  { name: "Ahmedabad", country: "India", lat: 23.0225, lon: 72.5714, demoAqi: 132, demoPm25: 48.1, demoPm10: 96.7, demoNo2: 33.4, demoO3: 52.8, demoTemp: 28.5, demoHumidity: 44 },
  { name: "Jaipur", country: "India", lat: 26.9124, lon: 75.7873, demoAqi: 124, demoPm25: 44.6, demoPm10: 102.3, demoNo2: 29.5, demoO3: 50.4, demoTemp: 25.0, demoHumidity: 41 },
  { name: "Lucknow", country: "India", lat: 26.8467, lon: 80.9462, demoAqi: 168, demoPm25: 82.1, demoPm10: 134.8, demoNo2: 41.2, demoO3: 39.5, demoTemp: 23.8, demoHumidity: 58 },
  { name: "London", country: "United Kingdom", lat: 51.5072, lon: -0.1276, demoAqi: 36, demoPm25: 8.7, demoPm10: 16.4, demoNo2: 22.1, demoO3: 54.0, demoTemp: 11.2, demoHumidity: 78 },
  { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503, demoAqi: 42, demoPm25: 10.2, demoPm10: 21.0, demoNo2: 25.4, demoO3: 58.2, demoTemp: 14.5, demoHumidity: 61 },
  { name: "New York", country: "United States", lat: 40.7128, lon: -74.006, demoAqi: 44, demoPm25: 10.8, demoPm10: 20.5, demoNo2: 23.9, demoO3: 49.5, demoTemp: 12.8, demoHumidity: 59 },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198, demoAqi: 48, demoPm25: 11.9, demoPm10: 24.3, demoNo2: 18.6, demoO3: 36.4, demoTemp: 29.4, demoHumidity: 81 },
  { name: "Paris", country: "France", lat: 48.8566, lon: 2.3522, demoAqi: 41, demoPm25: 9.8, demoPm10: 19.2, demoNo2: 24.0, demoO3: 52.3, demoTemp: 10.6, demoHumidity: 75 }
];

export function getAqiMeta(aqi) {
  const val = Number(aqi) || 0;
  if (val <= 50) {
    return {
      category: "Good",
      color: "#16a34a",
      bg: "#dcfce7",
      textColor: "#14532d",
      advice: "Air quality is clean and satisfactory. Enjoy outdoor activities and ventilate indoor spaces freely."
    };
  }
  if (val <= 100) {
    return {
      category: "Moderate",
      color: "#ca8a04",
      bg: "#fef9c3",
      textColor: "#713f12",
      advice: "Acceptable air quality. Unusually sensitive individuals should consider reducing prolonged outdoor exertion."
    };
  }
  if (val <= 150) {
    return {
      category: "Sensitive Groups",
      color: "#ea580c",
      bg: "#ffedd5",
      textColor: "#7c2d12",
      advice: "Children, older adults, and people with asthma or heart conditions should limit heavy outdoor exercise."
    };
  }
  if (val <= 200) {
    return {
      category: "Unhealthy",
      color: "#dc2626",
      bg: "#fee2e2",
      textColor: "#7f1d1d",
      advice: "Everyone may experience respiratory irritation. Wear a well-fitting N95 mask outdoors and limit exertion."
    };
  }
  if (val <= 300) {
    return {
      category: "Very Unhealthy",
      color: "#9333ea",
      bg: "#f3e8ff",
      textColor: "#581c87",
      advice: "Health alert: avoid outdoor physical activity, keep windows closed, and use a HEPA air purifier indoors."
    };
  }
  return {
    category: "Hazardous",
    color: "#881337",
    bg: "#ffe4e6",
    textColor: "#4c0519",
    advice: "Emergency air quality conditions. Stay indoors with filtered air and avoid all non-essential outdoor exposure."
  };
}

/**
 * Search cities using Open-Meteo Geocoding API with fallback to preset list.
 */
export async function searchCities(query) {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const localMatches = PRESET_CITIES.filter((c) =>
    c.name.toLowerCase().includes(trimmed.toLowerCase()) ||
    c.country.toLowerCase().includes(trimmed.toLowerCase())
  );

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4500) });
    if (!res.ok) throw new Error("Geocoding failed");
    const data = await res.json();
    if (!data.results || data.results.length === 0) return localMatches;

    return data.results.map((r) => ({
      name: r.name,
      country: r.country || r.admin1 || "Unknown",
      lat: r.latitude,
      lon: r.longitude
    }));
  } catch {
    return localMatches;
  }
}

/**
 * Build clearly labelled Sample Demonstration Data for offline / API-unavailable fallback.
 */
function buildDemoCityData(city) {
  const baseAqi = city.demoAqi ?? 75;
  const now = new Date();

  const past24h = [];
  for (let i = 23; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600 * 1000);
    const wave = Math.round(Math.sin(i / 3.5) * 14);
    past24h.push({
      time: d.toISOString(),
      label: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      aqi: Math.max(15, baseAqi + wave)
    });
  }

  const next24h = [];
  for (let i = 1; i <= 24; i++) {
    const d = new Date(now.getTime() + i * 3600 * 1000);
    const wave = Math.round(Math.cos(i / 4) * 16 - (i * 0.3));
    next24h.push({
      time: d.toISOString(),
      label: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      aqi: Math.max(15, baseAqi + wave)
    });
  }

  const days5 = [];
  for (let dIdx = 0; dIdx < 5; dIdx++) {
    const d = new Date(now.getTime() + dIdx * 86400 * 1000);
    const avg = Math.max(18, Math.round(baseAqi + Math.sin(dIdx * 1.1) * 18));
    const max = avg + 22;
    days5.push({
      dateLabel: dIdx === 0 ? "Today" : d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }),
      shortDay: dIdx === 0 ? "Today" : d.toLocaleDateString([], { weekday: "short" }),
      avgAqi: avg,
      maxAqi: max
    });
  }

  return {
    city: city.name,
    country: city.country,
    lat: city.lat,
    lon: city.lon,
    isLive: false,
    sourceLabel: "Sample Demo Data (Offline Fallback)",
    updatedAt: "Sample Demonstration",
    current: {
      aqi: baseAqi,
      pm25: city.demoPm25 ?? 24.5,
      pm10: city.demoPm10 ?? 52.0,
      no2: city.demoNo2 ?? 28.0,
      o3: city.demoO3 ?? 45.0,
      temperature: city.demoTemp ?? 25.0,
      humidity: city.demoHumidity ?? 58
    },
    past24h,
    next24h,
    days5
  };
}

/**
 * Fetch live Air Quality + Weather + Forecast from Open-Meteo for any coordinate.
 * Falls back to Sample Demo Data if network/API is unavailable.
 */
export async function fetchCityAirQuality(city) {
  const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=us_aqi,pm10,pm2_5,nitrogen_dioxide,ozone&hourly=us_aqi&past_days=1&forecast_days=5&timezone=auto`;
  const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m&timezone=auto`;

  try {
    const [aqRes, wxRes] = await Promise.all([
      fetch(aqUrl, { signal: AbortSignal.timeout(6000) }),
      fetch(wxUrl, { signal: AbortSignal.timeout(6000) })
    ]);

    if (!aqRes.ok || !wxRes.ok) {
      throw new Error("Open-Meteo API response not OK");
    }

    const aqData = await aqRes.json();
    const wxData = await wxRes.json();

    const times = aqData.hourly?.time || [];
    const aqis = aqData.hourly?.us_aqi || [];

    // Find the index closest to current hour
    const nowMs = Date.now();
    let currentIdx = 24;
    let minDiff = Infinity;
    for (let i = 0; i < times.length; i++) {
      const diff = Math.abs(new Date(times[i]).getTime() - nowMs);
      if (diff < minDiff && aqis[i] != null) {
        minDiff = diff;
        currentIdx = i;
      }
    }

    const past24h = [];
    const startPast = Math.max(0, currentIdx - 23);
    for (let i = startPast; i <= currentIdx; i++) {
      if (aqis[i] == null) continue;
      const d = new Date(times[i]);
      past24h.push({
        time: times[i],
        label: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        aqi: Math.round(aqis[i])
      });
    }

    const next24h = [];
    const endNext = Math.min(times.length - 1, currentIdx + 24);
    for (let i = currentIdx + 1; i <= endNext; i++) {
      if (aqis[i] == null) continue;
      const d = new Date(times[i]);
      next24h.push({
        time: times[i],
        label: d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        aqi: Math.round(aqis[i])
      });
    }

    // Aggregate 5-day outlook from hourly forecast starting at currentIdx
    const dayBuckets = new Map();
    for (let i = currentIdx; i < times.length; i++) {
      if (aqis[i] == null) continue;
      const dateKey = times[i].slice(0, 10);
      if (!dayBuckets.has(dateKey)) {
        dayBuckets.set(dateKey, []);
      }
      dayBuckets.get(dateKey).push(aqis[i]);
    }

    const days5 = [];
    let dayCounter = 0;
    for (const [dateKey, vals] of dayBuckets.entries()) {
      if (dayCounter >= 5) break;
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      const max = Math.round(Math.max(...vals));
      const d = new Date(`${dateKey}T12:00:00`);
      days5.push({
        dateLabel: dayCounter === 0 ? "Today" : d.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }),
        shortDay: dayCounter === 0 ? "Today" : d.toLocaleDateString([], { weekday: "short" }),
        avgAqi: avg,
        maxAqi: max
      });
      dayCounter++;
    }

    const cur = aqData.current || {};
    const wx = wxData.current || {};

    return {
      city: city.name,
      country: city.country,
      lat: city.lat,
      lon: city.lon,
      isLive: true,
      sourceLabel: "Live Data (Open-Meteo)",
      updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      current: {
        aqi: Math.round(cur.us_aqi ?? aqis[currentIdx] ?? 50),
        pm25: Number((cur.pm2_5 ?? 0).toFixed(1)),
        pm10: Number((cur.pm10 ?? 0).toFixed(1)),
        no2: Number((cur.nitrogen_dioxide ?? 0).toFixed(1)),
        o3: Number((cur.ozone ?? 0).toFixed(1)),
        temperature: Number((wx.temperature_2m ?? 25).toFixed(1)),
        humidity: Math.round(wx.relative_humidity_2m ?? 55)
      },
      past24h,
      next24h,
      days5
    };
  } catch {
    return buildDemoCityData(city);
  }
}
