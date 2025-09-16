import React from "react";

export default function Loader() {
  return (
    <div className="loader-wrapper">
      <div className="loader" aria-hidden />
      <div className="loader-text">Loading...</div>
    </div>
  );
}
