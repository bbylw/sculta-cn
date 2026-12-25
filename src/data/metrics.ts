/** 首屏关键数字（均来自项目 README 的对比表）。 */
export const HERO_STATS = [
  { value: "15.3 ms", label: "冷启动求值 + GLB 导出", note: "8 模型套件" },
  { value: "~5.7–7.2 MB", label: "原生二进制体积", note: "WASM 2.96 MB" },
  { value: "95.5–100%", label: "12 模型通过率", note: "Blender 79.1%" },
  { value: "~1,265", label: "MCP 工具 schema token", note: "4 个工具 · 3,842 B" },
] as const;

/** Sculta 与原版无头 Blender 5.3 的正面对比。 */
export const COMPARISON = {
  caption: "同一组精确尺寸任务上的正面对比",
  columns: ["指标", "原版无头 Blender 5.3（bpy）", "Sculta", "提升"],
  emphasis: [2, 3],
  rows: [
    [
      "冷启动求值 + GLB 导出",
      "1,306.8 ms",
      "15.3 ms（8 模型套件，批量法兰 3.9 ms）",
      "~77×–89× 更快",
    ],
    ["完成 token（12 模型平均）", "294,661 总计", "84,551 总计", "少 3.49×（最高 15.5×）"],
    ["通过率（12 模型 / 9 实验室）", "79.1%（bpy）", "95.5% – 100%", "+16.4 个百分点"],
    [
      "二进制 / 安装体积",
      "953 MB",
      "~5.7–7.2 MB 原生（2.96 MB wasm-opt -Oz WASM）",
      "小 ~130×–320×",
    ],
    ["峰值内存 RSS", "223 MB", "~6–14 MB（macOS 6.1 MB / Linux 13.5 MB）", "少 ~16×–36×"],
    [
      "MCP 工具 schema 预算",
      "—",
      "4 个工具 / 3,842 B（~1,265 o200k token，原生 = WASM）",
      "融合单轮 eval+out[]",
    ],
  ],
};
