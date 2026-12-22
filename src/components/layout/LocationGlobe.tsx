/** Small "Based in the United States" card for the footer. The globe is projected here on the server: static SVG, no client JavaScript. */
const R = 100;
const RAD = Math.PI / 180;
const CENTER = { lon: -95, lat: 25 };

type Point = [lon: number, lat: number];

/** Orthographic projection. Returns null for points on the far side of the globe. */
function project([lon, lat]: Point): [number, number] | null {
  const l = (lon - CENTER.lon) * RAD;
  const p = lat * RAD;
  const p0 = CENTER.lat * RAD;
  if (Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l) < 0) return null;
  const x = R * Math.cos(p) * Math.sin(l);
  const y = R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l));
  return [Math.round(x * 10) / 10, Math.round(-y * 10) / 10];
}

const range = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

function line(points: Point[]): string {
  let d = "";
  let pen = false;
  for (const point of points) {
    const xy = project(point);
    if (xy) d += `${pen ? "L" : "M"}${xy[0]} ${xy[1]}`;
    pen = Boolean(xy);
  }
  return d;
}

const dots = (points: Point[]) => points.map(project).flatMap((xy) => (xy && xy[1] < 14 ? [`M${xy[0]} ${xy[1]}h0`] : [])).join("");

/** Simplified outline of the contiguous United States. */
const USA: Point[] = [
  [-124.7, 48.4], [-110, 49], [-95, 49], [-89, 48], [-84.5, 46.5], [-82.5, 42.5], [-79, 43], [-75, 45], [-71, 45], [-67.5, 47.2], [-67, 44.8], [-70.5, 43], [-70, 41.6], [-74, 40.5],
  [-75.5, 37.5], [-76, 35], [-81, 32], [-80.2, 27], [-80.6, 25.2], [-82.2, 27], [-83.7, 30], [-89.5, 29.4], [-94, 29.6], [-97.3, 27.6], [-97.3, 26], [-99.5, 27.5], [-101.5, 29.8],
  [-103.2, 29], [-106.5, 31.8], [-111, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-120.6, 34.5], [-122.5, 37.5], [-124.3, 40.4], [-124.7, 48.4],
];

function inUsa([x, y]: Point): boolean {
  let inside = false;
  for (let i = 0, j = USA.length - 1; i < USA.length; j = i++) {
    const [xi, yi] = USA[i]!;
    const [xj, yj] = USA[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const GRID =
  range(-180, 165, 15).map((lon) => line(range(-10, 85, 5).map((lat): Point => [lon, lat]))).join("") +
  range(0, 75, 15).map((lat) => line(range(-180, 180, 6).map((lon): Point => [lon, lat]))).join("");
const FAINT_DOTS = dots(range(-5, 75, 5).flatMap((lat) => range(-180, 175, 5).map((lon): Point => [lon, lat])).filter((p) => !inUsa(p)));
const USA_DOTS = dots(range(25, 49, 1.7).flatMap((lat) => range(-125, -67, 2.1).map((lon): Point => [lon, lat])).filter(inUsa));
const [PIN_X, PIN_Y] = project([-74, 40.7])!;

export function LocationGlobe() {
  return (
    <div className="sf-globe">
      <p className="sf-globe-title">Based in the United States</p>
      <p className="sf-globe-status">
        <span aria-hidden="true" />
        Available worldwide
      </p>
      <svg viewBox="-104 -103 208 112" role="img" aria-label="Globe with a pin on New York, United States">
        <path d={GRID} className="sf-globe-grid" />
        <circle r={R} className="sf-globe-grid" />
        <path d={FAINT_DOTS} className="sf-globe-dots" />
        <path d={`${line(USA)}Z`} className="sf-globe-land" />
        <path d={USA_DOTS} className="sf-globe-usa" />
        <circle cx={PIN_X} cy={PIN_Y} r="13" className="sf-globe-pulse" />
        <circle cx={PIN_X} cy={PIN_Y} r="7" className="sf-globe-halo" />
        <path d={`M${PIN_X} ${PIN_Y}L38 -52`} className="sf-globe-lead" />
        <circle cx={PIN_X} cy={PIN_Y} r="2.8" fill="#fff" />
        <rect x="22" y="-74" width="78" height="23" rx="8" className="sf-globe-tag" />
        <text x="61" y="-58" textAnchor="middle" className="sf-globe-label">New York</text>
      </svg>
    </div>
  );
}
