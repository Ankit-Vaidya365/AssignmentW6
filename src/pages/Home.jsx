import { useEffect, useState } from "react";
import useWeather, { CITIES } from "../api/UseWeather";
import WeatherCard from "../components/WeatherCard";

function readUnit() {
  try {
    return localStorage.getItem("unit") === "F" ? "F" : "C";
  } catch {
    return "C";
  }
}

export default function Home() {
  const [cityId, setCityId] = useState("kathmandu");
  const [unit, setUnit] = useState(readUnit);
  const city = CITIES.find((c) => c.id === cityId);
  const { data, loading, error } = useWeather(city);

  useEffect(() => {
    try {
      localStorage.setItem("unit", unit);
    } catch {
      /* storage unavailable */
    }
  }, [unit]);

  return (
    <main className="page">
      <h1>Weather in Nepal</h1>
      <div className="controls">
        <label htmlFor="city">City</label>
        <select id="city" value={cityId} onChange={(e) => setCityId(e.target.value)}>
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading && <p className="note">Loading weather…</p>}
      {error && <p className="note error">Could not load weather: {error}</p>}
      {data && !loading && (
        <WeatherCard city={city} data={data} unit={unit} onUnitChange={setUnit} />
      )}
    </main>
  );
}