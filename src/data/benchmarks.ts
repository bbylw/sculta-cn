export type BenchTable = {
  id: string;
  title: string;
  intro?: string;
  columns: string[];
  /** 需要强调（Sculta 一侧）的列索引。 */
  emphasis: number[];
  /** 右对齐并使用等宽数字的列索引。 */
  numeric: number[];
  rows: string[][];
  footnotes?: string[];
};

export const BENCH_INTRO =
  "所有模型都在原版无头 Blender 5.3.0（bpy）与 Sculta（Sculta-Pipe）之间做正面对比，覆盖 6 个跨类别的精确尺寸任务（flange_plate、pipe_tee、beveled_enclosure、hex_nut、subdiv_mug、pedestal_bowl），并用 trimesh + scipy 独立验证（Chamfer 距离、Hausdorff-99、广义绕数体积 IoU、水密 / 0 非流形检查，以及 16 层平面可切片性）。";

export const CROSS_LAB: BenchTable = {
  id: "cross-lab",
  title: "1. 跨实验室结果 —— 9 个实验室、12 个模型（low 推理档）",
  columns: [
    "模型",
    "bpy 通过（P@1 / P@3）",
    "Sculta 通过（P@1 / P@3）",
    "bpy token（API / 完成）",
    "Sculta token（API / 完成）",
    "bpy 平均 IoU",
    "Sculta 平均 IoU",
    "完成 token 降幅",
  ],
  emphasis: [2, 4, 6, 7],
  numeric: [1, 2, 3, 4, 5, 6, 7],
  rows: [
    [
      "anthropic/claude-opus-5.5",
      "4/6 · 6/6",
      "6/6 · 6/6",
      "15,139 / 9,333",
      "6,140 / 731",
      "0.973",
      "0.980",
      "12.77×",
    ],
    [
      "anthropic/claude-haiku-5.5",
      "4/6 · 5/6",
      "3/6 · 6/6*",
      "36,296 / 25,815",
      "18,159 / 8,474",
      "0.807",
      "0.978",
      "3.05×",
    ],
    [
      "google/gemini-4-neon",
      "4/6 · 6/6",
      "5/6 · 6/6",
      "28,447 / 20,867",
      "12,938 / 7,388",
      "0.970",
      "0.974",
      "2.82×",
    ],
    [
      "google/gemini-4-hydrogen",
      "3/6 · 5/6",
      "5/6 · 6/6",
      "27,794 / 18,297",
      "10,157 / 5,020",
      "0.818",
      "0.989",
      "3.64×",
    ],
    [
      "openai/gpt-6.2-astra",
      "4/6 · 6/6",
      "4/6 · 6/6",
      "9,914 / 5,787",
      "6,798 / 950",
      "0.970",
      "0.978",
      "6.09×",
    ],
    [
      "openai/gpt-6.2-sol",
      "4/6 · 6/6",
      "4/6 · 6/6",
      "10,333 / 6,239",
      "7,126 / 1,243",
      "0.968",
      "0.972",
      "5.02×",
    ],
    [
      "qwen/qwen4-max",
      "2/6 · 4/6",
      "4/6 · 6/6",
      "43,265 / 36,827",
      "19,161 / 12,133",
      "0.651",
      "0.965",
      "3.04×",
    ],
    [
      "z-ai/glm-5.4",
      "5/6 · 6/6",
      "3/6 · 6/6",
      "9,380 / 6,151",
      "11,632 / 2,696",
      "0.960",
      "0.985",
      "2.28×",
    ],
    [
      "x-ai/grok-4.7",
      "5/6 · 6/6",
      "4/6 · 6/6",
      "88,001 / 76,397",
      "30,024 / 14,558",
      "0.966",
      "0.972",
      "5.25×",
    ],
    [
      "deepseek/deepseek-v4.1-flash",
      "1/6 · 1/6",
      "3/6 · 4/6",
      "61,812 / 56,599",
      "37,825 / 29,120",
      "0.167",
      "0.661",
      "1.94×",
    ],
    [
      "tencent/hy4-flash（none）",
      "1/6 · 1/6",
      "3/6 · 5/6",
      "52,799 / 22,079",
      "10,497 / 1,574",
      "0.159",
      "0.924",
      "14.03×",
    ],
    [
      "mistralai/mistral-large-4-0†",
      "0/1 · 1/1",
      "1/1 · 1/1",
      "12,666 / 10,270",
      "1,331 / 664",
      "1.000",
      "1.000",
      "15.47×",
    ],
    [
      "合计（67 组配对试验）",
      "55.2% · 79.1%",
      "67.2% · 95.5%",
      "395,846 / 294,661",
      "171,788 / 84,551",
      "0.768",
      "0.944",
      "3.49×",
    ],
  ],
  footnotes: [
    "* 在后续 v0.2+ 的保环倒角修复之后，claude-haiku-5.5 提升到 6/6（100%）Pass@1（10,920 API token），所有 4 个复测模型均达到 24/24（100%）Pass@2（平均 IoU 0.980）。",
    "† 完成 1 组配对任务（flange_plate：1 次 Sculta 对 3 轮 bpy）之后，模型服务商返回 HTTP 400。",
  ],
};

export const REASONING: BenchTable = {
  id: "reasoning",
  title: "2. 推理强度伸缩（claude-haiku-5.5、gpt-6.2-sol、gemini-4-hydrogen、qwen4-max）",
  columns: [
    "推理档位",
    "配对任务",
    "bpy Pass@3",
    "Sculta Pass@3",
    "bpy API / 成本",
    "Sculta API / 成本",
    "bpy IoU",
    "Sculta IoU",
    "成本降幅",
  ],
  emphasis: [3, 5, 7, 8],
  numeric: [1, 2, 3, 4, 5, 6, 7, 8],
  rows: [
    [
      "none",
      "12",
      "83.3%",
      "91.7%",
      "53,812 / $0.100",
      "22,453 / $0.012",
      "0.792",
      "0.925",
      "8.57×",
    ],
    [
      "low",
      "24",
      "83.3%",
      "100.0%",
      "117,688 / $0.402",
      "54,603 / $0.132",
      "0.811",
      "0.976",
      "3.05×",
    ],
    [
      "medium",
      "24",
      "83.3%",
      "100.0%",
      "178,275 / $0.693",
      "56,488 / $0.202",
      "0.834",
      "0.975",
      "3.44×",
    ],
    [
      "high",
      "24",
      "83.3%",
      "95.8%",
      "269,423 / $1.285",
      "80,107 / $0.326",
      "0.864",
      "0.941",
      "3.95×",
    ],
  ],
};

export const FULL_SUITE: BenchTable = {
  id: "full-suite",
  title: "3. 完整 12 任务套件汇总（4 个模型家族，144 次试验）",
  columns: ["指标", "原版 Blender 5.3（bpy）", "Sculta（Sculta-Pipe）", "收益"],
  emphasis: [2, 3],
  numeric: [1, 2, 3],
  rows: [
    ["Pass@1 / Pass@3", "68.8% / 85.4%", "81.2% / 97.9%", "+12.5 个百分点"],
    ["代码 token 中位数（o200k）", "644", "115", "短 5.60×"],
    ["平均体积 IoU", "0.8421", "0.9814", "+0.1393"],
    [
      "全部 12 个标准网格（构建 + .glb）",
      "~15,600 ms",
      "合计 61.2 ms（5.1 ms / 网格）",
      "12/12 WT=ok NM=0",
    ],
    [
      "模糊测试与确定性",
      "—",
      "11,000 次操作 2.46 s（0.22 ms / 次）",
      "0 panic · 0 NaN · 字节级一致的 .glb",
    ],
  ],
};

export const STRESS_MATRIX: BenchTable = {
  id: "stress-matrix",
  title: "4. Agent 工作流与 100 场景多样压力矩阵（原生 + WASM + trimesh）",
  intro:
    "在 100 个多样化的 3D 模型与装配体上验证，覆盖 um / mm / cm / in / m / ft 尺度、1–30 个零件、7 种导出格式与 7 种渲染视图（bench/stress_matrix_100.py）：",
  columns: ["指标", "基线（main）", "优化后", "收益"],
  emphasis: [2, 3],
  numeric: [1, 2, 3],
  rows: [
    ["通过与跨指令集一致性（原生 = WASM = trimesh）", "—", "100 / 100 PASS", "0 失败，WT=ok NM=0"],
    ["MCP 工具轮次中位数（100 个场景）", "6.0", "1.0", "少 5.0×（融合 eval(out=[])）"],
    ["MCP 响应 token 总量（100 个场景）", "172,711", "82,510", "-52.2%"],
    ["大型场景（≥10 个零件，token 中位数）", "5,531", "1,922", "-64.9%"],
    ["增量编辑（增量优先 observe()，中位数）", "609 tok", "166 tok", "-77.8%"],
    ["单零件 inspect(part=...)（中位数）", "637 tok", "110 tok", "-82.4%"],
    [
      "8 模型 CSG 内核套件（perf_bench，5 次中位数）",
      "24.11 ms",
      "15.25 ms",
      "快 1.58×（subdiv_mug 2.45×）",
    ],
    ["512×512 4 视图棚拍渲染（render_512px）", "4.67 ms", "2.81 ms", "快 1.66×（-39.8%）"],
    [
      "Layer A sculta lint（28 模型 Track D 套件）",
      "—",
      "0% 误报 · 100% 召回",
      "干净 --critique 额外 0 token",
    ],
  ],
};

export const NATIVE_PERF: BenchTable = {
  id: "native-perf",
  title: "5. v0.5.0 原生性能优化（46 轮，Apple Silicon）",
  intro:
    "46 轮底层优化覆盖 Sculta-Pipe 求值器、BVH4 布尔内核、基本体与不变量构建、STEP/GLB 导出器以及软件 PNG/JPEG 渲染器；v0.5.0 在原生与 WASM 上保持确定性的水密几何与逐字节一致的渲染 / 导出结果：",
  columns: ["工作负载", "基线", "v0.5.0", "提升"],
  emphasis: [2, 3],
  numeric: [1, 2, 3],
  rows: [
    ["pipe_macro_128（脚本宏展开）", "1.806 ms", "0.286 ms", "快 6.3×"],
    ["pipe_grid_64（参数化网格脚本）", "0.581 ms", "0.173 ms", "快 3.4×"],
    ["prim_spheres_32（基本体 + 不变量）", "5.229 ms", "1.747 ms", "快 3.0×"],
    ["pipe_edit_loop（增量脚本编辑）", "0.209 ms", "0.082 ms", "快 2.5×"],
    ["sphere48_union（曲面 CSG 布尔）", "4.686 ms", "2.482 ms", "快 1.9×"],
    [
      "step_plate24 / glb_plate24（STEP AP214 / GLB 导出）",
      "—",
      "0.196 ms / 0.315 ms",
      "快 1.5×–1.6×",
    ],
    [
      "增量 16 零件 PNG 预览（256–1024 px，ISO 与 quad）",
      "优化前渲染器",
      "4.905 ms（1024 px quad）",
      "耗时减少 40%–65%",
    ],
  ],
  footnotes: [
    "在 Apple Silicon（macOS）上以交替配对的 release 运行测得；Linux 与 WASM 构建共享可移植的 Rust 优化，但不把 macOS 计时当作 Linux 数据。",
  ],
};

export const BENCH_TABLES = [CROSS_LAB, REASONING, FULL_SUITE, STRESS_MATRIX, NATIVE_PERF];
