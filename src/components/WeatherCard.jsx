import { useEffect, useRef } from "react";
import { describeCode } from "../api/UseWeather";

const toUnit = (c, unit) => (unit === "F" ? (c * 9) / 5 + 32 : c);
const fmt = (c, unit) => `${Math.round(toUnit(c, unit))}°${unit}`;

export default function WeatherCard({ city, data, unit, onUnitChange }) {
  const nowRef = useRef(null);
  const { current, hours, nowIndex } = data;
  const [condition, icon] = describeCode(current.weatherCode);

  useEffect(() => {
    nowRef.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [data]);

  return (
    <section className="card">
      <div className="card-head">
        <div className="place">
          <h2>{city.name}, Nepal</h2>
          <p className="condition">{condition}</p>
        </div>
        <div className="head-right">
          <div className="now-block">
            <span className="big-icon">{icon}</span>
            <span className="big-temp">{fmt(current.temperature, unit)}</span>
          </div>
          <div className="unit-toggle" role="group" aria-label="Temperature unit">
            <button
              type="button"
              className={unit === "C" ? "active" : ""}
              aria-pressed={unit === "C"}
              onClick={() => onUnitChange("C")}
            >
              °C
            </button>
            <button
              type="button"
              className={unit === "F" ? "active" : ""}
              aria-pressed={unit === "F"}
              onClick={() => onUnitChange("F")}
            >
              °F
            </button>
          </div>
        </div>
      </div>

      <ul className="stats">
        <li><span>Humidity</span><strong>{Math.round(current.humidity)}%</strong></li>
        <li><span>Wind</span><strong>{current.wind.toFixed(1)} km/h</strong></li>
        <li><span>Pressure</span><strong>{Math.round(current.pressure)} hPa</strong></li>
        <li><span>Dew point</span><strong>{fmt(hours[nowIndex].dewPoint, unit)}</strong></li>
      </ul>

      <h3>Past 12 hours and next 24 hours</h3>
      <div className="strip">
        {hours.map((h, i) => {
          const [label, hourIcon] = describeCode(h.weatherCode);
          const isNow = i === nowIndex;
          return (
            <div
              key={h.ms}
              ref={isNow ? nowRef : null}
              className={`hour ${isNow ? "now" : i < nowIndex ? "past" : ""}`}
              title={label}
            >
              <span className="hour-date">{h.date}</span>
              <span className="hour-time">{isNow ? "Now" : h.time}</span>
              <span className="hour-icon">{hourIcon}</span>
              <span className="hour-temp">{fmt(h.temperature, unit)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}