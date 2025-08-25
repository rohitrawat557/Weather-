/*
  Simple Realtime Weather App
  - Replace API_KEY with your OpenWeatherMap API key.
  - Uses fetch() and browser geolocation.
  - Units: metric (Celsius)
*/

const API_KEY = '02416014d25165fb616a9feeadf5c44c'; // <-- REPLACE with your OpenWeatherMap API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const searchInput = document.getElementById('searchInput');
const searchBtn   = document.getElementById('searchBtn');
const geoBtn      = document.getElementById('geoBtn');
const statusDiv   = document.getElementById('status');
const resultDiv   = document.getElementById('result');
const sideCard    = document.getElementById('sideCard');
const sideContent = document.getElementById('sideContent');

function setLoading(message = 'Loading...') {
  statusDiv.innerHTML = `<div class="loader" role="status">${escapeHtml(message)}</div>`;
}
function clearStatus(){ statusDiv.innerHTML = ''; }
function setError(message){
  statusDiv.innerHTML = `<div class="error" role="alert">${escapeHtml(message)}</div>`;
}
function escapeHtml(s){ return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

function buildUrl({city=null, lat=null, lon=null}){
  const url = new URL(BASE_URL);
  if (city) url.searchParams.set('q', city);
  if (lat!=null && lon!=null){ url.searchParams.set('lat', lat); url.searchParams.set('lon', lon); }
  url.searchParams.set('units','metric'); 
  url.searchParams.set('appid', API_KEY);
  return url.toString();
}

function renderWeather(data){
  clearStatus();
  sideCard.setAttribute('aria-hidden','false');

  const name = data.name + (data.sys && data.sys.country ? (', ' + data.sys.country) : '');
  const temp = Math.round(data.main.temp);
  const feels = Math.round(data.main.feels_like);
  const desc = data.weather?.[0]?.description || '';
  const icon = data.weather?.[0]?.icon || null;
  const humidity = data.main.humidity;
  const wind = data.wind?.speed || '—';
  const dt = new Date(data.dt * 1000).toLocaleString();
  const iconUrl = icon ? `https://openweathermap.org/img/wn/${icon}@4x.png` : '';

  resultDiv.innerHTML = `
    <div class="weather-card">
      <div class="icon">
        ${iconUrl ? `<img src="${iconUrl}" width="100" height="100" alt="${escapeHtml(desc)}">` : ''}
      </div>
      <div>
        <div style="display:flex;gap:8px;align-items:baseline;">
          <div class="temp">${escapeHtml(temp)}°C</div>
          <div>
            <div style="font-weight:700">${escapeHtml(name)}</div>
            <div class="desc">${escapeHtml(desc)}</div>
          </div>
        </div>
        <div class="meta">
          <div>Feels: <strong>${escapeHtml(feels)}°C</strong></div>
          <div>Humidity: <strong>${escapeHtml(humidity)}%</strong></div>
          <div>Wind: <strong>${escapeHtml(wind)} m/s</strong></div>
        </div>
        <div style="margin-top:10px;color:var(--muted)">Last updated: ${escapeHtml(dt)}</div>
      </div>
    </div>
  `;

  sideContent.innerHTML = `
    <div style="font-size:20px; font-weight:700">${escapeHtml(name)}</div>
    <div style="font-size:36px; font-weight:700; margin-top:6px">${escapeHtml(temp)}°C</div>
    <div class="desc" style="margin-top:4px">${escapeHtml(desc)}</div>
    <div class="small" style="margin-top:8px">Humidity ${escapeHtml(humidity)}% • Wind ${escapeHtml(wind)} m/s</div>
  `;
}

async function fetchWeather(params){
  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    setError('Please set your OpenWeatherMap API key in script.js.');
    return;
  }

  setLoading('Fetching weather...');
  try {
    const url = buildUrl(params);
    const resp = await fetch(url);
    if (!resp.ok) {
      let errText = `${resp.status} ${resp.statusText}`;
      try { const eJson = await resp.json(); if (eJson?.message) errText += ` — ${eJson.message}`; } catch(e){}
      setError('Failed to get weather: ' + errText);
      return;
    }
    const data = await resp.json();
    renderWeather(data);
  } catch (err) {
    setError('Network or unexpected error: ' + err.message);
    console.error(err);
  }
}

searchBtn.addEventListener('click', () => {
  const city = searchInput.value.trim();
  if (!city) { setError('Please type a city name (e.g. "New York").'); return; }
  fetchWeather({city});
});
searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});

geoBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    setError('Geolocation is not supported in this browser.');
    return;
  }
  setLoading('Getting your location…');
  navigator.geolocation.getCurrentPosition(
    pos => fetchWeather({lat: pos.coords.latitude, lon: pos.coords.longitude}),
    err => {
      if (err.code === err.PERMISSION_DENIED) setError('Permission denied. Allow location to use this feature.');
      else setError('Unable to get location: ' + err.message);
    },
    { timeout: 10000 }
  );
});
