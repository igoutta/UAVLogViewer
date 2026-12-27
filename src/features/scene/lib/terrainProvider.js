import { CesiumTerrainProvider, EllipsoidTerrainProvider } from "cesium";

// ArduPilot SRTM quantized-mesh terrain (scripts/terrain). The app's own origin comes first:
// plot.ardupilot.org serves its tileset there, the dev server proxies to it, and a Docker
// container serves a mounted one (works offline).
export const LOCAL_TERRAIN_URL = "/quantized/";
// Copies of the app without a tileset use ArduPilot's when online. ArduPilot allows it and
// enables CORS for it (https://github.com/ArduPilot/UAVLogViewer/pull/468).
export const PUBLIC_TERRAIN_URL = "https://plot.ardupilot.org/quantized/";

async function tryTerrainProvider(url) {
    try {
        const provider = await CesiumTerrainProvider.fromUrl(url);
        // Without a layer.json (404) Cesium does not fail: it takes the server for an old one, which
        // had none, and then there is no globe. What tilesets have is in that file.
        if (!provider.availability) {
            throw new Error("no layer.json with the available tiles");
        }
        return provider;
    } catch (e) {
        console.warn(`quantized terrain unavailable at ${url}:`, e);
        return null;
    }
}

export async function loadTerrainProvider(online) {
    const local = await tryTerrainProvider(LOCAL_TERRAIN_URL);
    if (local) {
        return local;
    }
    const remote = online ? await tryTerrainProvider(PUBLIC_TERRAIN_URL) : null;
    if (remote) {
        return remote;
    }
    // Fall back to the ellipsoid so the 3D view still works.
    console.warn("no quantized terrain available, using ellipsoid");
    return new EllipsoidTerrainProvider();
}
