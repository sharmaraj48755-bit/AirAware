/**
 * AirAware Main Application Controller
 */

import { PRESET_CITIES, getAqiMeta, searchCities, fetchCityAirQuality } from "./data.js";
import { renderDashboardTrendChart, renderForecast24hChart, renderForecast5dChart } from "./charts.js";
import { initPollutionMap } from "./map.js";

let activeCity = PRESET_CITIES[0]; // Default: New Delhi

function initIcons() {
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

function initNavigation() {
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  const links = document.querySelectorAll(".nav-link");

  mobileBtn?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    mobileBtn.setAttribute("aria-expanded", String(isOpen));
  });

  links.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      mobileBtn?.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll spy for active nav link
  const sections = document.querySelectorAll("main section[id]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          links.forEach((l) => {
            l.classList.toggle("active", l.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

function setPollutantBar(barId, value, maxRef) {
  const bar = document.getElementById(barId);
  if (!bar) return;
  const pct = Math.min(100, Math.max(6, Math.round((value / maxRef) * 100)));
  bar.style.width = `${pct}%`;

  if (pct < 35) bar.style.backgroundColor = "#16a34a";
  else if (pct < 65) bar.style.backgroundColor = "#ca8a04";
  else if (pct < 85) bar.style.backgroundColor = "#ea580c";
  else bar.style.backgroundColor = "#dc2626";
}

function renderDashboard(data) {
  const meta = getAqiMeta(data.current.aqi);

  // Hero floating pill
  const heroCity = document.getElementById("heroPillCity");
  const heroAqi = document.getElementById("heroPillAqi");
  if (heroCity && heroAqi) {
    heroCity.textContent = data.city;
    heroAqi.textContent = `AQI ${data.current.aqi} • ${meta.category}`;
  }

  // Data source badge (Live vs Sample Demo)
  const sourceBadge = document.getElementById("dashboardSourceBadge");
  if (sourceBadge) {
    sourceBadge.classList.toggle("is-demo", !data.isLive);
    sourceBadge.innerHTML = data.isLive
      ? `<i data-lucide="radio"></i><span>${data.sourceLabel}</span>`
      : `<i data-lucide="alert-circle"></i><span>${data.sourceLabel}</span>`;
  }

  document.getElementById("dashCityName").textContent = data.city;
  document.getElementById("dashCityMeta").textContent = `${data.country} • Updated ${data.updatedAt}`;

  const catBadge = document.getElementById("dashAqiCategory");
  catBadge.textContent = meta.category;
  catBadge.style.backgroundColor = meta.bg;
  catBadge.style.color = meta.textColor;

  const aqiValEl = document.getElementById("dashAqiValue");
  aqiValEl.textContent = data.current.aqi;
  aqiValEl.style.color = meta.color;

  const ringEl = document.getElementById("aqiRing");
  ringEl.style.borderColor = meta.color;
  ringEl.style.backgroundColor = meta.bg;

  document.getElementById("dashTemp").textContent = `${data.current.temperature} °C`;
  document.getElementById("dashHumidity").textContent = `${data.current.humidity} %`;
  document.getElementById("dashHealthText").textContent = meta.advice;

  document.getElementById("dashPm25").innerHTML = `${data.current.pm25} <small>µg/m³</small>`;
  document.getElementById("dashPm10").innerHTML = `${data.current.pm10} <small>µg/m³</small>`;
  document.getElementById("dashNo2").innerHTML = `${data.current.no2} <small>µg/m³</small>`;
  document.getElementById("dashO3").innerHTML = `${data.current.o3} <small>µg/m³</small>`;

  setPollutantBar("barPm25", data.current.pm25, 120);
  setPollutantBar("barPm10", data.current.pm10, 200);
  setPollutantBar("barNo2", data.current.no2, 100);
  setPollutantBar("barO3", data.current.o3, 140);

  const obsTag = document.getElementById("dashObservationTag");
  if (obsTag) {
    obsTag.textContent = data.isLive ? "Observed (24h)" : "Demo Trend (24h)";
  }

  renderDashboardTrendChart(data.past24h);
}

function renderForecast(data) {
  document.getElementById("forecastCityLabel").textContent = `${data.city}, ${data.country}`;

  const forecastBadge = document.getElementById("forecastSourceBadge");
  if (forecastBadge) {
    forecastBadge.innerHTML = data.isLive
      ? `<i data-lucide="trending-up"></i><span>Open-Meteo Forecast Model</span>`
      : `<i data-lucide="info"></i><span>Sample Demo Forecast</span>`;
  }

  // Analyze 24h trend direction
  const next = data.next24h;
  if (next.length >= 2) {
    const startAqi = next[0].aqi;
    const endAqi = next[next.length - 1].aqi;
    const diff = endAqi - startAqi;

    let trendTitle = "Stable Air Quality";
    let trendDesc = `Projected to stay near ${endAqi} AQI over the next 24 hours.`;
    let iconName = "minus";

    if (diff <= -10) {
      trendTitle = "Improving Dispersion";
      trendDesc = `Expected to drop by ~${Math.abs(diff)} AQI points as atmospheric mixing increases.`;
      iconName = "trending-down";
    } else if (diff >= 10) {
      trendTitle = "Gradual Accumulation";
      trendDesc = `Expected to rise by ~${diff} AQI points due to calmer wind conditions.`;
      iconName = "trending-up";
    }

    document.getElementById("trend24hLabel").textContent = trendTitle;
    document.getElementById("trend24hDesc").textContent = trendDesc;
    document.getElementById("trend24hIcon").innerHTML = `<i data-lucide="${iconName}"></i>`;

    // Best outdoor window
    let bestPoint = next[0];
    for (const pt of next) {
      if (pt.aqi < bestPoint.aqi) bestPoint = pt;
    }
    document.getElementById("bestWindowLabel").textContent = `${bestPoint.label} (~${bestPoint.aqi} AQI)`;
    document.getElementById("bestWindowDesc").textContent = `Lowest forecasted pollution window in the next 24 hours.`;
  }

  // 5-day peak
  const peakDay = data.days5.reduce((acc, d) => (d.maxAqi > acc.maxAqi ? d : acc), data.days5[0]);
  if (peakDay) {
    document.getElementById("trend5dPeak").textContent = `${peakDay.maxAqi} AQI (${peakDay.shortDay})`;
    document.getElementById("trend5dDesc").textContent = `Highest projected daily peak across the 5-day outlook.`;
  }

  // 5-day breakdown cards
  const strip = document.getElementById("forecastDaysStrip");
  if (strip) {
    strip.innerHTML = data.days5
      .map((d) => {
        const meta = getAqiMeta(d.avgAqi);
        return `
          <div class="card forecast-day-card">
            <div class="day-name">${d.dateLabel}</div>
            <span class="aqi-category-badge" style="background:${meta.bg};color:${meta.textColor};">${meta.category}</span>
            <div class="day-aqi" style="color:${meta.color};">${d.avgAqi}</div>
            <small class="muted-text">Peak: ${d.maxAqi} AQI</small>
          </div>
        `;
      })
      .join("");
  }

  renderForecast24hChart(data.next24h);
  renderForecast5dChart(data.days5);
  initIcons();
}

async function loadCity(city) {
  activeCity = city;
  const data = await fetchCityAirQuality(city);
  renderDashboard(data);
  renderForecast(data);
}

function initDashboardControls() {
  const locationSelect = document.getElementById("locationSelect");
  const searchInput = document.getElementById("citySearchInput");
  const searchBtn = document.getElementById("citySearchBtn");
  const suggestionsList = document.getElementById("searchSuggestions");
  const refreshBtn = document.getElementById("refreshDataBtn");

  locationSelect?.addEventListener("change", (e) => {
    const selected = PRESET_CITIES.find((c) => c.name === e.target.value);
    if (selected) loadCity(selected);
  });

  refreshBtn?.addEventListener("click", () => {
    loadCity(activeCity);
  });

  let debounceTimer = null;
  searchInput?.addEventListener("input", () => {
    clearTimeout(debounceTimer);
    const query = searchInput.value.trim();
    if (query.length < 2) {
      suggestionsList.hidden = true;
      return;
    }

    debounceTimer = setTimeout(async () => {
      const results = await searchCities(query);
      if (results.length === 0) {
        suggestionsList.hidden = true;
        return;
      }

      suggestionsList.innerHTML = results
        .map(
          (r, idx) => `
            <li role="option" data-idx="${idx}">
              <strong>${r.name}</strong>
              <span class="muted-text">${r.country}</span>
            </li>
          `
        )
        .join("");

      suggestionsList.hidden = false;

      suggestionsList.querySelectorAll("li").forEach((li) => {
        li.addEventListener("click", () => {
          const item = results[Number(li.getAttribute("data-idx"))];
          if (item) {
            searchInput.value = item.name;
            suggestionsList.hidden = true;
            loadCity(item);
          }
        });
      });
    }, 280);
  });

  const executeSearch = async () => {
    const query = searchInput?.value.trim();
    if (!query) return;
    suggestionsList.hidden = true;
    const results = await searchCities(query);
    if (results.length > 0) {
      loadCity(results[0]);
    }
  };

  searchBtn?.addEventListener("click", executeSearch);
  searchInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      executeSearch();
    }
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      if (suggestionsList) suggestionsList.hidden = true;
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  initIcons();
  initNavigation();
  initDashboardControls();

  await loadCity(activeCity);
  initPollutionMap((cityObj) => {
    loadCity(cityObj);
  });
});
