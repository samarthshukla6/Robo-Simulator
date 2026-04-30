"use client";

/**
 * Fetches the MJCF XML and all referenced mesh assets from /public,
 * returning them as a flat filename → Uint8Array map suitable for
 * mujoco-js's in-memory virtual filesystem.
 */
export async function loadMjcfAssets(
  mjcfPath: string
): Promise<Map<string, Uint8Array>> {
  const assets = new Map<string, Uint8Array>();

  // 1. Fetch the MJCF XML
  const xmlResponse = await fetch(mjcfPath);
  if (!xmlResponse.ok) {
    throw new Error(
      `Failed to fetch MJCF at ${mjcfPath}: ${xmlResponse.statusText}`
    );
  }
  const xmlText = await xmlResponse.text();
  const xmlBytes = new TextEncoder().encode(xmlText);
  // mujoco-js expects the root xml filename as the key
  const xmlFilename = mjcfPath.split("/").pop()!;
  assets.set(xmlFilename, xmlBytes);

  // 2. Parse mesh/texture hrefs from the XML
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlText, "text/xml");
  const baseDir = mjcfPath.substring(0, mjcfPath.lastIndexOf("/") + 1);

  const assetRefs: string[] = [];
  doc.querySelectorAll("mesh, texture, hfield").forEach((el) => {
    const file = el.getAttribute("file");
    if (file) assetRefs.push(file);
  });

  // 3. Fetch each asset in parallel
  await Promise.all(
    assetRefs.map(async (file) => {
      const url = `${baseDir}${file}`;
      try {
        const res = await fetch(url);
        if (!res.ok) return; // skip missing optional assets
        const buf = await res.arrayBuffer();
        // Key = basename only (mujoco-js VFS uses flat namespace)
        const basename = file.split("/").pop()!;
        assets.set(basename, new Uint8Array(buf));
      } catch {
        // Non-fatal — MuJoCo will error later if truly required
        console.warn(`[mujoco-loader] Could not fetch asset: ${url}`);
      }
    })
  );

  return assets;
}
