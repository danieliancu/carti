// lib/replicate.js
import Replicate from "replicate";

if (!process.env.REPLICATE_API_TOKEN) {
  console.warn("[WARN] Missing REPLICATE_API_TOKEN in .env.local");
}

export const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

export function normalizeOutput(output) {
  if (!output) return [];
  if (Array.isArray(output)) return output;
  if (typeof output === "string") return [output];
  if (output.output) return normalizeOutput(output.output);
  if (output.images) return normalizeOutput(output.images);
  return [];
}
