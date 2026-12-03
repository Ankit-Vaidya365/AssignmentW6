
import { useEffect, useState } from "react";
import { fetchWeatherApi } from "openmeteo";

const API_URL = "https://api.open-meteo.com/v1/forecast";
const TIME_ZONE = "Asia/Kathmandu";

export const PAST_HOURS = 12;
export const FORECAST_HOURS = 24;

export const CITIES = [
  { id: "kathmandu", name: "Kathmandu", lat: 27.7172, lon: 85.324 },
  { id: "pokhara", name: "Pokhara", lat: 28.2096, lon: 83.9856 },
  { id: "lalitpur", name: "Lalitpur", lat: 27.6588, lon: 85.3247 },
  { id: "biratnagar", name: "Biratnagar", lat: 26.4525, lon: 87.2718 },
  { id: "birgunj", name: "Birgunj", lat: 27.0104, lon: 84.8779 },
  { id: "bharatpur", name: "Bharatpur", lat: 27.6833, lon: 84.4333 },
  { id: "butwal", name: "Butwal", lat: 27.7006, lon: 83.4483 },
  { id: "dhangadhi", name: "Dhangadhi", lat: 28.6833, lon: 80.6 },
];

// WMO weather code -> [description, icon]
const CODES = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Dense drizzle", "🌦️"],
  56: ["Freezing drizzle", "🌧️"],
  57: ["Freezing drizzle", "🌧️"],
  61: ["Light rain", "🌧️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"],
  67: ["Freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "🌨️"],
  75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌦️"],
  82: ["Violent showers", "⛈️"],
  85: ["Snow showers", "🌨️"],
  86: ["Snow showers", "🌨️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm, hail", "⛈️"],
  99: ["Thunderstorm, hail", "⛈️"],
};

export function describeCode(code) {
  return CODES[code] || ["Unknown", "❔"];
}

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const dateFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  month: "2-digit",
  day: "2-digit",
});

async function fetchCityWeather(city) {
  const params = {
    latitude: city.lat,
    longitude: city.lon,
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "weather_code",
      "wind_speed_10m",
      "surface_pressure",
    ],
    hourly: [
      "temperature_2m",
      "weather_code",
      "wind_speed_10m",
      "relative_humidity_2m",
      "dew_point_2m",
    ],
    timezone: TIME_ZONE,
    past_hours: PAST_HOURS,
    forecast_hours: FORECAST_HOURS,
  };

  const [response] = await fetchWeatherApi(API_URL, params);

  const current = response.current();
  const hourly = response.hourly();

  const start = Number(hourly.time());
  const end = Number(hourly.timeEnd());
  const step = hourly.interval();
  const count = (end - start) / step;

  const temp = hourly.variables(0).valuesArray();
  const code = hourly.variables(1).valuesArray();
  const wind = hourly.variables(2).valuesArray();
  const humidity = hourly.variables(3).valuesArray();
  const dew = hourly.variables(4).valuesArray();

  const nowMs = Number(current.time()) * 1000;
  const hours = [];

  for (let i = 0; i < count; i++) {
    const ms = (start + i * step) * 1000;

    hours.push({
      ms,
      time: timeFmt.format(ms),
      date: dateFmt.format(ms).replace("/", "-"),
      temperature: temp[i],
      weatherCode: code[i],
      wind: wind[i],
      humidity: humidity[i],
      dewPoint: dew[i],
    });
  }

  // The current hour is the last hour that has already started.
  let nowIndex = 0;

  hours.forEach((h, i) => {
    if (h.ms <= nowMs) {
      nowIndex = i;
    }
  });

  return {
    current: {
      temperature: current.variables(0).value(),
      humidity: current.variables(1).value(),
      weatherCode: current.variables(2).value(),
      wind: current.variables(3).value(),
      pressure: current.variables(4).value(),
    },
    hours,
    nowIndex,
  };
}

export default function useWeather(city) {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    setState((s) => ({
      ...s,
      loading: true,
      error: null,
    }));

    fetchCityWeather(city)
      .then((data) => {
        if (!cancelled) {
          setState({
            data,
            loading: false,
            error: null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            data: null,
            loading: false,
            error: err.message,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [city]); // CITIES entries are constants, so this runs only when the city changes.

  return state;
}
