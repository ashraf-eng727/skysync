import React from "react";

export default function Forecast({ items }) {
  if (!items || items.length === 0) return null;
  return (
    <section className="forecast card">
      <h3>5-Day Forecast</h3>
      <div className="forecast-grid">
        {items.map((it, idx) => (
          <div className="forecast-item" key={idx}>
            <div className="f-date">{formatDate(it.date)}</div>
            <img
              src={`https://openweathermap.org/img/wn/${it.icon}@2x.png`}
              alt={it.description}
              className="f-icon"
            />
            <div className="f-desc">{capitalize(it.description)}</div>
            <div className="f-temp">{it.temp}°C</div>
            <div className="f-range">H {it.max}° • L {it.min}°</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function formatDate(iso) {
  
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function capitalize(s) {
  return s.split(" ").map(w => w[0]?.toUpperCase() + w.slice(1)).join(" ");
}
