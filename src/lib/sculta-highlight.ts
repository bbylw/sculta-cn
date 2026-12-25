const PRIMS = new Set([
  "box",
  "cyl",
  "cone",
  "sphere",
  "torus",
  "pipe",
  "revolve",
  "extrude2d",
  "loft",
  "sheet",
  "gear",
  "facets",
  "arc_tube",
  "tube",
  "thread",
  "text3d",
  "rect2d",
  "circle2d",
  "ellipse2d",
  "slot2d",
  "regpoly2d",
]);

const OPS = new Set([
  "add",
  "cut",
  "intersect",
  "smooth_add",
  "smooth_cut",
  "smooth_intersect",
  "sadd",
  "scut",
  "sintersect",
  "union2d",
  "cut2d",
  "intersect2d",
  "fillet2d",
  "chamfer2d",
  "offset2d",
  "mirror",
  "array",
  "radial",
  "shell",
  "subsurf",
  "bevel",
  "extrude",
  "inset",
  "grid_on",
  "repair",
  "move",
  "rot",
  "scale",
  "align",
  "on",
  "align_z0",
  "mat",
  "color",
  "smooth",
  "flat",
  "group",
  "inst",
  "pattern_linear",
  "pattern_radial",
  "decimate",
  "solidify",
  "deform",
  "sweep",
  "unwrap",
  "remesh",
  "bisect",
  "load",
  "tangents",
  "vcolor",
  "pivot",
]);

const QUERIES = new Set([
  "clearance",
  "section",
  "section_loops",
  "section_area",
  "features",
  "volume",
  "size_x",
  "size_y",
  "size_z",
  "grounded",
  "connected",
  "swing_clear",
  "slide_clear",
  "chord_tol",
]);

const SELECTORS = new Set([
  "vertical",
  "horizontal",
  "top_rim",
  "bottom_rim",
  "outer_rim",
  "sharp",
  "seam",
  "between",
  "boundary",
  "all",
  "top",
  "bottom",
  "sides",
  "min",
  "center",
  "max",
  "x",
  "y",
  "z",
]);

const KEYWORDS = new Set([
  "def",
  "del",
  "units",
  "pass",
  "range",
  "assert",
  "checkpoint",
  "rollback",
  "undo",
  "import",
]);

const TOKEN =
  /#[^\n]*|\/\/[^\n]*|"[^"\n]*"|'[^'\n]*'|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z0-9_]*|\s+|[|()[\]{},=]|[^\s]/g;

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function nextNonSpace(code: string, from: number): string {
  let i = from;
  while (i < code.length && /\s/.test(code[i]!)) i += 1;
  return code[i] ?? "";
}

function prevNonSpace(code: string, from: number): string {
  let i = from;
  while (i >= 0 && /\s/.test(code[i]!)) i -= 1;
  return code[i] ?? "";
}

function classify(token: string, code: string, start: number, end: number): string | null {
  if (token.startsWith("#") || token.startsWith("//")) return "comment";
  if (token.startsWith('"') || token.startsWith("'")) return "string";
  if (/^\d/.test(token)) return "num";
  if (/^[A-Za-z_]/.test(token)) {
    if (KEYWORDS.has(token)) return "kw";
    if (PRIMS.has(token)) return "prim";
    if (OPS.has(token)) return "op";
    if (QUERIES.has(token)) return "query";
    if (SELECTORS.has(token)) return "sel";
    const prev = prevNonSpace(code, start - 1);
    const next = nextNonSpace(code, end);
    if (next === "=" && (prev === "(" || prev === ",")) return "prop";
    return "ident";
  }
  if (/^\s+$/.test(token)) return null;
  if (/^[|()[\]{},=]$/.test(token)) return "punct";
  return null;
}

/** 把 Sculta-Pipe 源码着色为带 `sculta-token` 类名的 HTML 片段。 */
export function highlightSculta(code: string): string {
  let html = "";
  let last = 0;
  TOKEN.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN.exec(code)) !== null) {
    const token = match[0];
    const start = match.index;
    html += escape(code.slice(last, start));
    const kind = classify(token, code, start, start + token.length);
    html += kind
      ? `<span class="sculta-token sculta-${kind}">${escape(token)}</span>`
      : escape(token);
    last = start + token.length;
  }
  html += escape(code.slice(last));
  return html;
}
