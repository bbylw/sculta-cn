import presetsJson from "./presets.json";

export type Preset = {
  id: string;
  title: string;
  summary: string;
  unit: string;
  code: string;
};

/** 试玩页与首页示例共用的预设脚本（已用真实引擎验证：零警告；除 camera 在 visual 档外，general 档 lint 均干净）。 */
export const PRESETS = presetsJson as Preset[];

export const PRESET_BY_ID = new Map(PRESETS.map((preset) => [preset.id, preset]));

/** 预渲染资源路径（由 scripts/prepare-assets.mjs 生成）。 */
export const renderUrl = (id: string, view: "quad" | "iso" | "svg") =>
  view === "svg" ? `/renders/${id}.svg` : `/renders/${id}-${view}.png`;
