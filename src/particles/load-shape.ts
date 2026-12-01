const INT16_MAX = 32767;

/** Fetches a baked shape and returns unit-sphere positions as a flat xyz Float32Array. */
export async function loadShape(url: string, pointCount: number, signal: AbortSignal): Promise<Float32Array> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Failed to load shape ${url}: HTTP ${res.status}`);
  const quantised = new Int16Array(await res.arrayBuffer());
  if (quantised.length !== pointCount * 3) {
    throw new Error(`Shape ${url} has ${quantised.length / 3} points, expected ${pointCount}`);
  }
  const positions = new Float32Array(quantised.length);
  for (let i = 0; i < quantised.length; i++) positions[i] = quantised[i] / INT16_MAX;
  return positions;
}
