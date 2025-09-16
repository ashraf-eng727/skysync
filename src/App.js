import React, { useState, useEffect, useRef, useCallback } from "react";
import SearchBar from "./components/SearchBar";
import CurrentWeather from "./components/CurrentWeather";
import Forecast from "./components/Forecast";
import Loader from "./components/Loader";
import ErrorBox from "./components/ErrorBox";
import "./App.css";

const API_KEY = process.env.REACT_APP_API_KEY; 

export default function App() {
  const [city, setCity] = useState("");
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  
  const mountedRef = useRef(true);
  useEffect(() => {
    return () => {
      mountedRef.current = false;
      if (searchRef.current) clearTimeout(searchRef.current);
    };
  }, []);

 
  const searchRef = useRef(null);

  const fetchWeather = useCallback(async (cityName) => {
    if (!cityName) return; 
    if (!API_KEY) {
      setError("No API key provided. Set REACT_APP_OWM_API_KEY in .env");
      return;
    }

    setError(null);
    setLoading(true);
    setCurrent(null);
    setForecast([]);

    try {
     
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&units=metric&appid=${API_KEY}`
      );
      if (!currentRes.ok) {
        if (currentRes.status === 404) throw new Error("City not found. Please check the city name.");
        throw new Error("API error fetching current weather");
      }
      const currentData = await currentRes.json();

    
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cityName)}&units=metric&appid=${API_KEY}`
      );
      if (!forecastRes.ok) {
        if (forecastRes.status === 404) throw new Error("City not found. Please check the city name.");
        throw new Error("API error fetching forecast");
      }
      const forecastData = await forecastRes.json();

      const daily = processForecastList(forecastData.list);

      if (!mountedRef.current) return;

      setCurrent({
        city: currentData.name,
        country: currentData.sys.country,
        temp: Math.round(currentData.main.temp),
        feels_like: Math.round(currentData.main.feels_like),
        humidity: currentData.main.humidity,
        description: currentData.weather[0].description,
        icon: currentData.weather[0].icon
      });

      setForecast(daily);
    } catch (err) {
      console.error(err);
      if (!mountedRef.current) return;
      setError(err.message || "Failed to fetch weather");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  const handleSearch = (searchCity) => {
    const trimmed = (searchCity || "").trim();
    setCity(trimmed);

    if (!trimmed) {
      if (searchRef.current) clearTimeout(searchRef.current);
      setCurrent(null);
      setForecast([]);
      setError(null);
      setLoading(false);
      return;
    }

    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => {
      fetchWeather(trimmed);
    }, 600);
  };

  const handleImmediateSearch = (searchCity) => {
    const trimmed = (searchCity || "").trim();
    setCity(trimmed);
    if (searchRef.current) clearTimeout(searchRef.current);

    if (!trimmed) {
      setCurrent(null);
      setForecast([]);
      setError(null);
      setLoading(false);
      return;
    }
    fetchWeather(trimmed);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>SkySync</h1>
        <SearchBar
          onChange={handleSearch}
          onSearch={handleImmediateSearch}
          placeholder="Search city (e.g., New York)" 
        />
      </header>

      <main className="app-main">
        {loading && <Loader />}

        {error && <ErrorBox message={error} />}

        {!loading && !error && !current && (
          <div className="logo-wrapper">
           
            <img
              src={`${process.env.PUBLIC_URL}/images/logo1.jpg`}
              alt="App logo"
              className="app-logo justify-content"
              width="500px"
              height="500px"
            />
          </div>
        )}

        {!loading && !error && current && (
          <>
            <CurrentWeather data={current} />
            <Forecast items={forecast} />
          </>
        )}
      </main>

      <footer className="app-footer">
        <small>Live data from OpenWeatherMap • Units: °C</small>
      </footer>
    </div>
  );
}

function processForecastList(list) {
  const groups = {};
  list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const ymd = date.toISOString().split("T")[0];
    if (!groups[ymd]) groups[ymd] = [];
    groups[ymd].push({ ...item, date });
  });

  const days = Object.keys(groups).sort();
  const results = [];

  for (let i = 0; i < days.length; i++) {
    const day = days[i];
    const items = groups[day];

    const targetHour = 12;
    let chosen = items.reduce((prev, cur) => {
      const prevDiff = Math.abs(prev.date.getUTCHours() - targetHour);
      const curDiff = Math.abs(cur.date.getUTCHours() - targetHour);
      return curDiff < prevDiff ? cur : prev;
    }, items[0]);

    results.push({
      date: day,
      temp: Math.round(chosen.main.temp),
      min: Math.round(Math.min(...items.map(it => it.main.temp_min))),
      max: Math.round(Math.max(...items.map(it => it.main.temp_max))),
      description: chosen.weather[0].description,
      icon: chosen.weather[0].icon
    });

    if (results.length >= 5) break;
  }

  return results;
}
