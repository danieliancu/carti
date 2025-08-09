// pages/api/stylize.js
import formidable from "formidable";
import fs from "node:fs/promises";
import Replicate from "replicate";

export const config = {
  api: { bodyParser: false }, // necesar pentru formidable
};

// Funcție pentru a extrage primul fișier valid
function pickFirstFile(files) {
  if (!files) return null;
  const keys = ["image", "face", "file", "photo", "upload"];
  for (const k of keys) {
    const v = files[k];
    if (!v) continue;
    return Array.isArray(v) ? v[0] : v;
  }
  const first = Object.values(files)[0];
  return Array.isArray(first) ? first[0] : first || null;
}

export default async function handler(req, res) {
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  try {
    if (!process.env.REPLICATE_API_TOKEN) {
      return res
        .status(500)
        .json({ error: "Missing REPLICATE_API_TOKEN in environment" });
    }

    const replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    });

    // Parse form-data
    const form = formidable({
      multiples: false,
      keepExtensions: true,
      maxFileSize: 15 * 1024 * 1024,
    });

    const { fields, files } = await new Promise((resolve, reject) => {
      form.parse(req, (err, flds, fls) =>
        err ? reject(err) : resolve({ fields: flds, files: fls })
      );
    });

    if (process.env.NODE_ENV !== "production") {
      console.log("[cartoonify] fields:", fields);
      console.log("[cartoonify] files keys:", files ? Object.keys(files) : []);
    }

    // Obține imaginea din upload sau din base64
    let imageBuffer = null;
    const picked = pickFirstFile(files);
    const filePath = picked?.filepath || picked?.path || picked?.tempFilePath;
    if (filePath) {
      imageBuffer = await fs.readFile(filePath);
    }
    if (!imageBuffer && fields.image_base64) {
      const base64 = String(fields.image_base64).replace(
        /^data:\w+\/\w+;base64,/,
        ""
      );
      imageBuffer = Buffer.from(base64, "base64");
    }
    if (!imageBuffer) {
      return res.status(400).json({
        error: "Missing image. Send as 'image' file field or 'image_base64'.",
      });
    }

    // Rulează modelul Cartoonify
    const output = await replicate.run("flux-kontext-apps/cartoonify", {
      input: { input_image: imageBuffer },
    });

    // Normalizează rezultatul (poate fi string sau array)
    const images = Array.isArray(output) ? output : [output];
    if (!images.length) {
      return res.status(500).json({ error: "No image returned from model" });
    }

    return res.status(200).json({
      images,
      model: "flux-kontext-apps/cartoonify",
    });
  } catch (err) {
    console.error("/api/stylize error:", err);
    return res.status(500).json({ error: err?.message || "Unknown error" });
  }
}
