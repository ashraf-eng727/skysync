import React, { useState } from "react";

export default function SearchBar({ onChange, onSearch, placeholder = "Search city (e.g., New York)" }) {
  const [value, setValue] = useState("");

  function handleChange(e) {
    const v = e.target.value;
    setValue(v);
    if (onChange) onChange(v);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim()) {
      
      if (onSearch) onSearch("");
      return;
    }
    if (onSearch) onSearch(value.trim());
  }

  return (
    <form className="searchbar" onSubmit={handleSubmit}>
      <input
        aria-label="Search city"
        placeholder={placeholder}
        value={value}
        onChange={handleChange}
        className="search-input"
      />
      <button type="submit" className="search-btn">Search</button>
    </form>
  );
}
