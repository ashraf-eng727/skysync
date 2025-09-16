import React from "react";

export default function CurrentWeather({ data }) {
  const iconUrl = `https://openweathermap.org/img/wn/${data.icon}@4x.png`;
  return (
    <section className="current-weather card">
      <div className="cw-left">
        <img src={iconUrl} alt={data.description} className="weather-icon"/>
      </div>
      <div className="cw-right">
        <h2>{data.city}, {data.country}</h2>
        <p className="temp">{data.temp}°C</p>
        <p className="desc">{capitalize(data.description)}</p>
        <div className="meta">
          <span>Feels like: {data.feels_like}°C</span>
          <span>Humidity: {data.humidity}%</span>
        </div>
      </div>
    </section>
  );
}

function capitalize(s) {
  return s.split(" ").map(w => w[0]?.toUpperCase() + w.slice(1)).join(" ");
}
