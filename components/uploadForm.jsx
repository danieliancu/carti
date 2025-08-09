// components/UploadForm.jsx
import { useState, useRef } from "react";

export default function UploadForm({ onResult }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [model, setModel] = useState("");
  const promptRef = useRef();
  const negativeRef = useRef();
  const stepsRef = useRef();
  const guidanceRef = useRef();
  const seedRef = useRef();

  function handleFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("face", file);
      if (model) fd.append("model", model);
      fd.append("prompt", promptRef.current?.value || "");
      fd.append("negative_prompt", negativeRef.current?.value || "");
      fd.append("steps", stepsRef.current?.value || 28);
      fd.append("guidance", guidanceRef.current?.value || 6);
      fd.append("seed", seedRef.current?.value || 12345);

      const r = await fetch("/api/stylize", { method: "POST", body: fd });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.error || "Failed");
      onResult?.(data);
    } catch (err) {
      onResult?.({ error: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="grid" onSubmit={handleSubmit}>
      <div className="card grid" style={{ gap: 16 }}>
        <h2 className="h">Upload face photo</h2>
        <p className="p">One clear face, neutral background works best. JPG/PNG, &lt; 15 MB.</p>
        <input className="input" type="file" accept="image/*" onChange={handleFile} />
        {preview && <img className="thumb" src={preview} alt="preview" />}
      </div>

      <div className="card grid">
        <h3 className="h" style={{ fontSize: 20 }}>Prompt</h3>
        <textarea
          ref={promptRef}
          className="textarea"
          rows={3}
          defaultValue={
            "children's book illustration, cute, clean bold outlines, flat pastel colors, soft lighting, friendly, simple background"
          }
        />
        <label className="p">Negative prompt</label>
        <input ref={negativeRef} className="input" defaultValue="blurry, watermark, extra fingers, deformed, violent, photo" />

        <div className="row">
          <div>
            <label className="p">Steps</label>
            <input ref={stepsRef} className="input" type="number" min={8} max={60} defaultValue={28} />
          </div>
          <div>
            <label className="p">Guidance</label>
            <input ref={guidanceRef} className="input" type="number" step="0.5" min={1} max={12} defaultValue={6} />
          </div>
        </div>

        <div className="row">
          <div>
            <label className="p">Seed</label>
            <input ref={seedRef} className="input" type="number" defaultValue={12345} />
          </div>
          <div>
            <label className="p">Model (optional)</label>
            <input
              className="input"
              placeholder="lucataco/ip-adapter-faceid"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
          </div>
        </div>

        <button className="btn" disabled={!file || loading}>
          {loading ? "Generating…" : "Generate cartoon"}
        </button>
      </div>
    </form>
  );
}