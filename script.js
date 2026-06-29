const STORAGE_KEYS = {
  savedPlaces: "fieldbrief.savedPlaces",
  notes: "fieldbrief.notes",
  lastPlace: "fieldbrief.lastPlace",
};

const WEATHER_CODES = {
  0: ["Clear sky", "\u263c"],
  1: ["Mostly clear", "\u25d4"],
  2: ["Partly cloudy", "\u2601"],
  3: ["Overcast", "\u2601"],
  45: ["Fog", "\u3030"],
  48: ["Rime fog", "\u3030"],
  51: ["Light drizzle", "\u2602"],
  53: ["Drizzle", "\u2602"],
  55: ["Dense drizzle", "\u2602"],
  56: ["Freezing drizzle", "\u2602"],
  57: ["Heavy freezing drizzle", "\u2602"],
  61: ["Light rain", "\u2614"],
  63: ["Rain", "\u2614"],
  65: ["Heavy rain", "\u2614"],
  66: ["Freezing rain", "\u2614"],
  67: ["Heavy freezing rain", "\u2614"],
  71: ["Light snow", "\u2726"],
  73: ["Snow", "\u2726"],
  75: ["Heavy snow", "\u2726"],
  77: ["Snow grains", "\u2726"],
  80: ["Rain showers", "\u2614"],
  81: ["Heavy showers", "\u2614"],
  82: ["Violent showers", "\u2614"],
  85: ["Snow showers", "\u2726"],
  86: ["Heavy snow showers", "\u2726"],
  95: ["Thunderstorm", "\u26a1"],
  96: ["Storm and hail", "\u26a1"],
  99: ["Severe storm", "\u26a1"],
};

const els = {
  searchForm: document.querySelector("#searchForm"),
  cityInput: document.querySelector("#cityInput"),
  locationButton: document.querySelector("#locationButton"),
  statusLine: document.querySelector("#statusLine"),
  savePlaceButton: document.querySelector("#savePlaceButton"),
  savedPlaces: document.querySelector("#savedPlaces"),
  noteForm: document.querySelector("#noteForm"),
  noteTitle: document.querySelector("#noteTitle"),
  noteText: document.querySelector("#noteText"),
  noteTag: document.querySelector("#noteTag"),
  notesList: document.querySelector("#notesList"),
  noteCount: document.querySelector("#noteCount"),
  clearNotesButton: document.querySelector("#clearNotesButton"),
  placeName: document.querySelector("#placeName"),
  placeMeta: document.querySelector("#placeMeta"),
  updatedTime: document.querySelector("#updatedTime"),
  bookmarkButton: document.querySelector("#bookmarkButton"),
  temperature: document.querySelector("#temperature"),
  conditionText: document.querySelector("#conditionText"),
  weatherGlyph: document.querySelector("#weatherGlyph"),
  feelsLike: document.querySelector("#feelsLike"),
  humidity: document.querySelector("#humidity"),
  wind: document.querySelector("#wind"),
  aqiMeter: document.querySelector("#aqiMeter"),
  aqiValue: document.querySelector("#aqiValue"),
  aqiLabel: document.querySelector("#aqiLabel"),
  pmText: document.querySelector("#pmText"),
  uvIndex: document.querySelector("#uvIndex"),
  uvAdvice: document.querySelector("#uvAdvice"),
  sunTimes: document.querySelector("#sunTimes"),
  daylightText: document.querySelector("#daylightText"),
  minMax: document.querySelector("#minMax"),
  rainChance: document.querySelector("#rainChance"),
  timezoneLabel: document.querySelector("#timezoneLabel"),
  hourlyList: document.querySelector("#hourlyList"),
  recommendationGrid: document.querySelector("#recommendationGrid"),
  savedPlaceTemplate: document.querySelector("#savedPlaceTemplate"),
  noteTemplate: document.querySelector("#noteTemplate"),
};

let state = {
  currentPlace: null,
  savedPlaces: readStorage(STORAGE_KEYS.savedPlaces, []),
  notes: readStorage(STORAGE_KEYS.notes, []),
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function setStatus(message) {
  els.statusLine.textContent = message;
}

function formatTemp(value) {
  return `${Math.round(value)}\u00b0`;
}

function formatTime(timeString, options = { hour: "numeric", minute: "2-digit" }) {
  return new Intl.DateTimeFormat("en-IN", options).format(new Date(timeString));
}

function weatherCopy(code) {
  return WEATHER_CODES[code] || ["Changing conditions", "\u273a"];
}

function aqiDescriptor(aqi) {
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Moderate";
  if (aqi <= 150) return "Sensitive groups";
  if (aqi <= 200) return "Unhealthy";
  if (aqi <= 300) return "Very unhealthy";
  return "Hazardous";
}

function uvDescriptor(uv) {
  if (uv < 3) return "Low exposure window";
  if (uv < 6) return "Sunscreen is worth it";
  if (uv < 8) return "Shade matters this afternoon";
  if (uv < 11) return "High UV. Cover up";
  return "Extreme UV. Avoid direct sun";
}

function pickRecommendations({ current, daily, air }) {
  const recs = [];
  const rainChance = daily.precipitation_probability_max?.[0] ?? 0;
  const uv = daily.uv_index_max?.[0] ?? 0;
  const aqi = air?.current?.us_aqi ?? 0;
  const wind = current.wind_speed_10m ?? 0;

  if (rainChance >= 45) {
    recs.push(["Timing", "Rain risk is high. Front-load errands before late afternoon."]);
  } else {
    recs.push(["Timing", "Weather is cooperative. This is a solid day for outdoor blocks."]);
  }

  if (aqi > 100) {
    recs.push(["Air", "Air quality is slipping. Keep long cardio sessions indoors if possible."]);
  } else {
    recs.push(["Air", "Air quality is acceptable for most people outside."]);
  }

  if (uv >= 7 || wind >= 28) {
    recs.push(["Gear", uv >= 7 ? "Carry shade or sunscreen. The sun is doing real work today." : "Wind is up. Secure anything light before heading out."]);
  } else if (current.temperature_2m <= 18) {
    recs.push(["Gear", "It runs cooler than it looks. A light layer will earn its keep."]);
  } else {
    recs.push(["Gear", "No special kit required beyond water and a normal day bag."]);
  }

  return recs.slice(0, 3);
}

function renderSavedPlaces() {
  els.savedPlaces.innerHTML = "";
  if (!state.savedPlaces.length) {
    els.savedPlaces.innerHTML = '<p class="empty-state">No saved places yet.</p>';
    return;
  }

  state.savedPlaces.forEach((place) => {
    const node = els.savedPlaceTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".saved-name").textContent = place.name;
    node.querySelector(".saved-temp").textContent = place.summary;
    node.addEventListener("click", () => loadPlace(place));
    els.savedPlaces.appendChild(node);
  });
}

function renderNotes() {
  els.notesList.innerHTML = "";
  els.noteCount.textContent = `(${state.notes.length})`;

  if (!state.notes.length) {
    els.notesList.innerHTML = '<p class="empty-state">Notes you save here stay in this browser.</p>';
    return;
  }

  state.notes.forEach((note) => {
    const node = els.noteTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector("strong").textContent = note.title;
    node.querySelector("p").textContent = note.text;
    node.querySelector(".note-tag").textContent = `${note.tag} - ${note.place}`;
    node.querySelector("time").textContent = new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(note.createdAt));
    node.querySelector("button").addEventListener("click", () => deleteNote(note.id));
    els.notesList.appendChild(node);
  });
}

function deleteNote(id) {
  state.notes = state.notes.filter((note) => note.id !== id);
  writeStorage(STORAGE_KEYS.notes, state.notes);
  renderNotes();
}

function saveCurrentPlace() {
  if (!state.currentPlace) {
    setStatus("Load a place before saving it.");
    return;
  }

  const summary = `${state.currentPlace.meta} - ${formatTemp(state.currentPlace.current.temperature_2m)}`;
  const saved = {
    name: state.currentPlace.name,
    meta: state.currentPlace.meta,
    latitude: state.currentPlace.latitude,
    longitude: state.currentPlace.longitude,
    summary,
  };

  state.savedPlaces = [saved, ...state.savedPlaces.filter((place) => place.name !== saved.name)].slice(0, 6);
  writeStorage(STORAGE_KEYS.savedPlaces, state.savedPlaces);
  renderSavedPlaces();
  syncBookmarkState();
  setStatus(`${saved.name} saved locally.`);
}

function syncBookmarkState() {
  if (!state.currentPlace) return;
  const isSaved = state.savedPlaces.some(
    (place) => place.name === state.currentPlace.name && place.meta === state.currentPlace.meta
  );
  els.bookmarkButton.classList.toggle("active", isSaved);
  els.bookmarkButton.textContent = isSaved ? "\u2605" : "\u2606";
}

function updateCurrentView(place, forecast, air) {
  const current = forecast.current;
  const daily = forecast.daily;
  const [conditionLabel, glyph] = weatherCopy(current.weather_code);
  const sunrise = daily.sunrise?.[0];
  const sunset = daily.sunset?.[0];
  const daylightHours = sunrise && sunset ? ((new Date(sunset) - new Date(sunrise)) / 3600000).toFixed(1) : null;
  const aqi = air?.current?.us_aqi ?? null;
  const pm25 = air?.current?.pm2_5 ?? null;
  const rain = daily.precipitation_probability_max?.[0] ?? 0;

  state.currentPlace = {
    ...place,
    current,
    meta: place.meta,
  };

  els.placeName.textContent = place.name;
  els.placeMeta.textContent = place.meta;
  els.updatedTime.textContent = `Updated ${new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    day: "numeric",
    month: "short",
  }).format(new Date())}`;
  els.temperature.textContent = Math.round(current.temperature_2m);
  els.conditionText.textContent = conditionLabel;
  els.weatherGlyph.textContent = glyph;
  els.feelsLike.textContent = formatTemp(current.apparent_temperature);
  els.humidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
  els.wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  els.uvIndex.textContent = daily.uv_index_max?.[0]?.toFixed(1) ?? "--";
  els.uvAdvice.textContent = uvDescriptor(daily.uv_index_max?.[0] ?? 0);
  els.sunTimes.textContent = sunrise && sunset ? `${formatTime(sunrise)} / ${formatTime(sunset)}` : "--";
  els.daylightText.textContent = daylightHours ? `${daylightHours} hours of daylight` : "Daylight data pending";
  els.minMax.textContent = `${formatTemp(daily.temperature_2m_min?.[0] ?? 0)} / ${formatTemp(daily.temperature_2m_max?.[0] ?? 0)}`;
  els.rainChance.textContent = `${rain}% chance of rain today`;
  els.timezoneLabel.textContent = forecast.timezone_abbreviation || forecast.timezone || "Local timezone";

  if (aqi !== null) {
    els.aqiMeter.style.setProperty("--aqi", `${Math.min((aqi / 300) * 100, 100)}%`);
    els.aqiValue.textContent = `${Math.round(aqi)}`;
    els.aqiLabel.textContent = aqiDescriptor(aqi);
    els.pmText.textContent = pm25 !== null ? `PM2.5 at ${pm25.toFixed(1)} ug/m3` : "PM2.5 unavailable";
  } else {
    els.aqiMeter.style.setProperty("--aqi", "0%");
    els.aqiValue.textContent = "--";
    els.aqiLabel.textContent = "Unavailable";
    els.pmText.textContent = "Air quality feed unavailable";
  }

  renderHourly(forecast);
  renderRecommendations(pickRecommendations({ current, daily, air }));
  syncBookmarkState();
  writeStorage(STORAGE_KEYS.lastPlace, place);
}

function renderHourly(forecast) {
  els.hourlyList.innerHTML = "";
  const now = Date.now();
  const hours = forecast.hourly.time
    .map((time, index) => ({
      time,
      temperature: forecast.hourly.temperature_2m[index],
      rain: forecast.hourly.precipitation_probability[index],
      weatherCode: forecast.hourly.weather_code[index],
    }))
    .filter((hour) => new Date(hour.time).getTime() >= now)
    .slice(0, 8);

  hours.forEach((hour) => {
    const [, glyph] = weatherCopy(hour.weatherCode);
    const card = document.createElement("article");
    card.className = "hour-card";
    card.innerHTML = `
      <span class="time">${formatTime(hour.time, { hour: "numeric" })}</span>
      <span class="icon">${glyph}</span>
      <strong>${formatTemp(hour.temperature)}</strong>
      <small>${hour.rain}% rain</small>
    `;
    els.hourlyList.appendChild(card);
  });
}

function renderRecommendations(recommendations) {
  els.recommendationGrid.innerHTML = "";
  recommendations.forEach(([label, copy]) => {
    const card = document.createElement("article");
    card.className = "recommendation";
    card.innerHTML = `<span>${label}</span><strong>${copy}</strong>`;
    els.recommendationGrid.appendChild(card);
  });
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }
  return response.json();
}

async function fetchPlaceByName(query) {
  const data = await fetchJson(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
  );
  const place = data.results?.[0];
  if (!place) {
    throw new Error("No matching place found.");
  }

  return {
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    meta: [place.admin1, place.country].filter(Boolean).join(", "),
  };
}

async function fetchWeatherBundle(place) {
  const base = `latitude=${place.latitude}&longitude=${place.longitude}&timezone=auto`;
  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?${base}` +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
    "&hourly=temperature_2m,precipitation_probability,weather_code" +
    "&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&forecast_days=2";
  const airUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?${base}` +
    "&current=us_aqi,pm2_5";

  const [forecast, air] = await Promise.all([fetchJson(forecastUrl), fetchJson(airUrl).catch(() => null)]);
  return { forecast, air };
}

async function loadPlace(place) {
  setStatus(`Loading ${place.name}...`);
  try {
    const { forecast, air } = await fetchWeatherBundle(place);
    updateCurrentView(place, forecast, air);
    setStatus(`Briefing ready for ${place.name}.`);
  } catch (error) {
    setStatus(error.message || "Could not load this place.");
  }
}

async function searchPlace(query) {
  setStatus(`Searching for ${query}...`);
  try {
    const place = await fetchPlaceByName(query);
    await loadPlace(place);
  } catch (error) {
    setStatus(error.message || "Search failed.");
  }
}

function locateMe() {
  if (!navigator.geolocation) {
    setStatus("Geolocation is not available in this browser.");
    return;
  }

  setStatus("Checking your location...");
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      const place = {
        name: "Current location",
        latitude: coords.latitude,
        longitude: coords.longitude,
        meta: `${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}`,
      };
      await loadPlace(place);
    },
    () => {
      setStatus("Location access was denied.");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function handleNoteSave(event) {
  event.preventDefault();
  const title = els.noteTitle.value.trim();
  const text = els.noteText.value.trim();
  const tag = els.noteTag.value;

  if (!title || !text) {
    setStatus("Write both a title and note body.");
    return;
  }

  if (!state.currentPlace) {
    setStatus("Load a place before attaching notes.");
    return;
  }

  state.notes = [
    {
      id: crypto.randomUUID(),
      title,
      text,
      tag,
      place: state.currentPlace.name,
      createdAt: new Date().toISOString(),
    },
    ...state.notes,
  ].slice(0, 18);

  writeStorage(STORAGE_KEYS.notes, state.notes);
  els.noteForm.reset();
  renderNotes();
  setStatus("Note saved locally.");
}

function clearNotes() {
  state.notes = [];
  writeStorage(STORAGE_KEYS.notes, state.notes);
  renderNotes();
  setStatus("All local notes cleared.");
}

function bindEvents() {
  els.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = els.cityInput.value.trim();
    if (!query) {
      setStatus("Enter a place name first.");
      return;
    }
    searchPlace(query);
  });

  els.locationButton.addEventListener("click", locateMe);
  els.savePlaceButton.addEventListener("click", saveCurrentPlace);
  els.bookmarkButton.addEventListener("click", saveCurrentPlace);
  els.noteForm.addEventListener("submit", handleNoteSave);
  els.clearNotesButton.addEventListener("click", clearNotes);
}

function boot() {
  renderSavedPlaces();
  renderNotes();
  bindEvents();

  const lastPlace = readStorage(STORAGE_KEYS.lastPlace, null);
  if (lastPlace) {
    loadPlace(lastPlace);
    return;
  }

  searchPlace("Bengaluru");
}

boot();
