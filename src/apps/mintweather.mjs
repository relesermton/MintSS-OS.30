/* MintSS OS 3.0 · MintWeather — live forecasts from Open-Meteo (no API key) */

import { h, iconEl } from '../os/ui.mjs';

const KEY = 'mintweather.state';
const PRESETS = [
  { name: 'Tokyo', country: 'Japan', latitude: 35.6895, longitude: 139.6917 },
  { name: 'San Francisco', country: 'United States', latitude: 37.7749, longitude: -122.4194 },
  { name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006 },
  { name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278 },
  { name: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093 },
];

const CONDITIONS = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Rime fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Dense drizzle',
  56: 'Freezing drizzle', 57: 'Freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  66: 'Freezing rain', 67: 'Freezing rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow grains',
  80: 'Light showers', 81: 'Showers', 82: 'Violent showers',
  85: 'Snow showers', 86: 'Snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with heavy hail',
};
const conditionOf = (code) => CONDITIONS[code] || 'Unknown';
const iconFor = (code) => {
  if (code === 0) return 'sun';
  if (code <= 3) return 'cloud';
  if (code >= 95) return 'sparkles';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'cloud';
  if (code >= 71 && code <= 77) return 'cloud';
  return 'cloud';
};

export default {
  id: 'mintweather',
  name: 'MintWeather',
  icon: 'cloud',
  color: '#38bdf8',
  description: 'Live weather forecasts (Open-Meteo)',
  singleton: true,
  width: 680, height: 580, minWidth: 460, minHeight: 420,

  mount(win, os) {
    let state = null;
    try { state = os.storage.get(KEY, null); } catch { state = null; }
    if (!state || typeof state !== 'object') state = {};
    state.location ||= PRESETS[0];
    state.favorites ||= [];
    state.cache ||= null; // { locKey, at, data }
    const persist = () => { try { os.storage.set(KEY, state); } catch { /* ignore */ } };

    const status = h('span', { class: 'muted' }, 'Loading…');
    const mainEl = h('div', { class: 'mwe-main' });
    const hourlyEl = h('div', { class: 'mwe-hourly' });
    const dailyEl = h('div', { class: 'mwe-daily' });
    const favEl = h('div', { class: 'mwe-favs' });
    const searchInput = h('input', { class: 'field', type: 'text', placeholder: 'Search city…', spellcheck: 'false' });
    const resultsEl = h('div', { class: 'mwe-results' });

    const locKey = (l) => `${l.latitude},${l.longitude}`;

    function renderFavorites() {
      favEl.replaceChildren(...PRESETS.map((p) => h('button', {
        class: 'bookmark' + (locKey(p) === locKey(state.location) ? ' active' : ''),
        type: 'button',
        onclick: () => { state.location = p; persist(); load(); },
      }, iconEl('cloud', 10), p.name)));
      for (const f of state.favorites) {
        if (PRESETS.some((p) => locKey(p) === locKey(f))) continue;
        favEl.append(h('button', {
          class: 'bookmark' + (locKey(f) === locKey(state.location) ? ' active' : ''),
          type: 'button',
          onclick: () => { state.location = f; persist(); load(); },
        }, iconEl('check', 10), f.name));
      }
    }

    function render(data, cached) {
      const cur = data.current;
      const loc = state.location;
      mainEl.replaceChildren(
        h('div', { class: 'mwe-now' },
          h('div', { class: 'mwe-now-icon' }, iconEl(iconFor(cur.weather_code), 44)),
          h('div', {},
            h('div', { class: 'mwe-temp' }, `${Math.round(cur.temperature_2m)}°`),
            h('div', { class: 'mwe-cond' }, conditionOf(cur.weather_code)),
            h('div', { class: 'mwe-place' }, `${loc.name}${loc.country ? `, ${loc.country}` : ''}${cached ? ' · cached' : ''}`),
            h('div', { class: 'mwe-meta' }, `Wind ${Math.round(cur.wind_speed_10m)} km/h · ${new Date(cur.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`),
          ),
        ),
      );

      hourlyEl.replaceChildren();
      const times = data.hourly?.time || [];
      const temps = data.hourly?.temperature_2m || [];
      const codes = data.hourly?.weather_code || [];
      const nowIdx = times.findIndex((t) => new Date(t) >= new Date(cur.time));
      const start = Math.max(0, nowIdx);
      for (let i = start; i < Math.min(times.length, start + 24); i++) {
        hourlyEl.append(h('div', { class: 'mwe-hour' },
          h('span', {}, new Date(times[i]).toLocaleTimeString([], { hour: 'numeric' })),
          iconEl(iconFor(codes[i]), 15),
          h('b', {}, `${Math.round(temps[i])}°`)));
      }

      dailyEl.replaceChildren();
      const days = data.daily?.time || [];
      const maxs = data.daily?.temperature_2m_max || [];
      const mins = data.daily?.temperature_2m_min || [];
      const dcodes = data.daily?.weather_code || [];
      const precip = data.daily?.precipitation_probability_max || [];
      const weekMin = Math.min(...mins), weekMax = Math.max(...maxs);
      days.forEach((d, i) => {
        const lo = ((mins[i] - weekMin) / (weekMax - weekMin || 1)) * 100;
        const hi = ((maxs[i] - weekMin) / (weekMax - weekMin || 1)) * 100;
        dailyEl.append(h('div', { class: 'mwe-day' },
          h('span', { class: 'mwe-day-name' }, i === 0 ? 'Today' : new Date(d + 'T12:00').toLocaleDateString([], { weekday: 'short' })),
          iconEl(iconFor(dcodes[i]), 16),
          h('span', { class: 'mwe-day-cond' }, conditionOf(dcodes[i])),
          h('span', {}, `${Math.round(mins[i])}°`),
          h('span', { class: 'mwe-bar' }, h('span', { class: 'mwe-bar-fill', style: `left:${lo}%;width:${Math.max(4, hi - lo)}%` })),
          h('span', {}, `${Math.round(maxs[i])}°`),
          h('span', { class: 'mwe-precip' }, precip[i] != null ? `${precip[i]}%` : ''),
        ));
      });
      status.textContent = `${loc.name} · updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
    }

    async function load() {
      const loc = state.location;
      status.textContent = `Loading ${loc.name}…`;
      renderFavorites();
      const url = 'https://api.open-meteo.com/v1/forecast'
        + `?latitude=${loc.latitude}&longitude=${loc.longitude}`
        + '&current=temperature_2m,weather_code,wind_speed_10m'
        + '&hourly=temperature_2m,weather_code'
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
        + '&timezone=auto&forecast_days=7';
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather service ${res.status}`);
        const data = await res.json();
        state.cache = { key: locKey(loc), at: Date.now(), data };
        persist();
        // current_weather alias for the shape render() expects
        if (data.current_weather && !data.current) {
          data.current = {
            temperature_2m: data.current_weather.temperature,
            weather_code: data.current_weather.weathercode,
            wind_speed_10m: data.current_weather.windspeed,
            time: data.current_weather.time,
          };
        }
        render(data, false);
      } catch (e) {
        if (state.cache && state.cache.key === locKey(loc)) {
          render(state.cache.data, true);
          status.textContent = `${loc.name} · offline — showing cached forecast`;
        } else {
          status.textContent = `Could not load weather (${e.message}). Check your connection.`;
          mainEl.replaceChildren(h('p', { class: 'muted' }, 'No forecast available right now.'));
        }
      }
    }

    async function search() {
      const q = searchInput.value.trim();
      resultsEl.replaceChildren();
      if (!q) return;
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en`);
        const data = await res.json();
        const hits = data.results || [];
        if (!hits.length) { resultsEl.append(h('p', { class: 'muted' }, 'No places found.')); return; }
        for (const hit of hits) {
          resultsEl.append(h('button', {
            class: 'mwe-hit', type: 'button',
            onclick: () => {
              state.location = { name: hit.name, country: hit.country || '', latitude: hit.latitude, longitude: hit.longitude };
              if (!state.favorites.some((f) => locKey(f) === locKey(state.location))) {
                state.favorites.push(state.location);
              }
              persist();
              resultsEl.replaceChildren();
              searchInput.value = '';
              load();
            },
          }, iconEl('cloud', 12), `${hit.name}${hit.admin1 ? `, ${hit.admin1}` : ''}${hit.country ? ` · ${hit.country}` : ''}`));
        }
      } catch (e) {
        resultsEl.append(h('p', { class: 'muted' }, `Search failed (${e.message})`));
      }
    }

    const searchBtn = h('button', { class: 'btn', type: 'button', onclick: search }, iconEl('search', 13), 'Search');
    searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } });

    const geoBtn = h('button', { class: 'btn', type: 'button', onclick: () => {
      if (!navigator.geolocation) { os.notify({ title: 'No geolocation', message: 'This browser cannot share location.', icon: 'alert' }); return; }
      status.textContent = 'Locating…';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          state.location = { name: 'My location', country: '', latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          persist(); load();
        },
        () => { status.textContent = 'Location unavailable — showing saved place.'; },
        { timeout: 8000 },
      );
    } }, iconEl('globe', 13), 'My location');

    win.body.append(h('div', { class: 'app mwe-app' },
      h('div', { class: 'app-toolbar' },
        h('span', { class: 'pill accent' }, iconEl('cloud', 13), 'MintWeather'),
        h('span', { class: 'grow' }), status),
      h('div', { class: 'mwe-search' }, searchInput, searchBtn, geoBtn),
      resultsEl,
      h('div', { class: 'mwe-presets' }, favEl),
      h('div', { class: 'mwe-scroll' },
        mainEl,
        h('h4', { class: 'mwe-h' }, 'Next 24 hours'),
        hourlyEl,
        h('h4', { class: 'mwe-h' }, '7-day forecast'),
        dailyEl,
        h('p', { class: 'mwe-credit' }, 'Forecasts by Open-Meteo (CC BY 4.0). Cached locally when offline.')),
    ));
    load();
  },
};
