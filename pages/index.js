// pages/index.js
import { useState } from "react";
import UploadForm from "../components/UploadForm";

export default function Home() {
  const [result, setResult] = useState(null);

  return (
    <div className="container">
      <div className="card" style={{ marginBottom: 16 }}>
        <h1 className="h">SDXL + IP-Adapter (Replicate) Demo</h1>
        <p className="p">
          Upload a face photo and get a children-book cartoon that preserves identity. Uses Replicate's SDXL + IP-Adapter
          under the hood. You can tweak prompt, guidance, steps and seed.
        </p>
        <span className="badge">Server-side API · Safe for keys</span>
      </div>

      <UploadForm onResult={setResult} />

      {result && (
        <div className="card" style={{ marginTop: 16 }}>
          <h3 className="h" style={{ fontSize: 22, marginBottom: 12 }}>Result</h3>
          {result.error && <p className="p">Error: {result.error}</p>}
          {result.images?.length > 0 && (
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))" }}>
              {result.images.map((src, i) => (
                <a key={i} href={src} target="_blank" rel="noreferrer">
                  <img className="result" src={src} alt={`result-${i}`} />
                </a>
              ))}
            </div>
          )}
          <div className="footer">
            <div>Model: <span className="kbd">{result.model}</span></div>
            <div>Seed: <span className="kbd">{result.seed}</span> · Steps: <span className="kbd">{result.steps}</span> · Guidance: <span className="kbd">{result.guidance}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}