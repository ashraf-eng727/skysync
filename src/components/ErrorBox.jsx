import React from "react";

export default function ErrorBox({ message }) {
  return (
    <div role="alert" className="error-box card">
      <strong>Error:</strong> {message}
    </div>
  );
}
