export type Segment = string | { code: string } | { strong: string };
export type RichText = Segment[];

export const c = (code: string): Segment => ({ code });
export const b = (strong: string): Segment => ({ strong });

export type Feature = {
  id: string;
  index: string;
  title: string;
  tags: string[];
  body: RichText[];
};

export const FEATURES: Feature[] = [
  {
    id: "language",
    index: "01",
    title: "声明式 Sculta-Pipe 语言",
    tags: ["管道语言", "语义选择器", "2D 草图"],
    body: [
      [
        "用管道把基本体与操作串起来（",
        c("box | bevel | shell | cut"),
        "），用语义选择器（",
        c("vertical"),
        "、",
        c("top_rim"),
        "、",
        c("between(top, sides)"),
        "）指定边与面 —— 不再依赖脆弱的整数顶点索引。",
      ],
      [
        "语言支持比较、条件表达式（",
        c("a if cond else b"),
        "）、带过滤的推导式（",
        c("[e for i in range(n) if cond]"),
        "）、",
        c("deform"),
        " 剪切与变换提示，宏与表达式走编译后的快速路径。",
      ],
      [
        "2D 参数草图（",
        c("rect2d"),
        "、",
        c("circle2d"),
        "、",
        c("slot2d"),
        "、",
        c("regpoly2d"),
        "、逐角半径的 ",
        c("fillet2d"),
        "）可直接做平面布尔，再 ",
        c("extrude2d"),
        " 沿任意坐标平面（",
        c('plane="xy"|"xz"|"yz"'),
        "）拉伸成实体，孔洞嵌套自动处理；",
        c("map_surface"),
        " 把滚花、格纹、筋条等平面细节贴合到曲面上。",
      ],
    ],
  },
  {
    id: "kernel",
    index: "02",
    title: "纯 Rust 水密内核",
    tags: ["f64 多面体", "BVH4 布尔", "SDF 融合", "repair"],
    body: [
      [
        "双精度多面体网格、BVH4 加速的局部化布尔（可复用的分割缓冲、紧凑三角形焊接、经过认证的操作数不变量，多孔图案自动分批并回退）、保环倒角、shell / solidify 与折痕感知 Catmull-Clark 细分。",
      ],
      [
        c("smooth_add"),
        " / ",
        c("smooth_cut"),
        " / ",
        c("smooth_intersect"),
        " 把任意布尔做成 C¹ 平滑过渡，仍然保证水密、零非流形边。",
      ],
      [
        c("repair()"),
        " 与 ",
        c("--repair"),
        " 做拓扑级修补：焊接顶点、拆 T 型接点、剪非流形、修绕向并封洞，不破坏 CAD 硬边。",
      ],
    ],
  },
  {
    id: "contracts",
    index: "03",
    title: "assert 空间与运动学契约",
    tags: ["assert", "clearance", "swing_clear", "lint"],
    body: [
      [
        c("assert"),
        " 直接写在脚本里（",
        c("== != < <= > >="),
        "）：失败时自动回滚，给出精确差值，并以退出码 ",
        c("3"),
        " 结束。",
      ],
      [
        c("clearance"),
        "、",
        c("swing_clear"),
        "、",
        c("slide_clear"),
        "、",
        c("grounded"),
        "、",
        c("connected"),
        " 把装配间隙、摆动扫掠、落地与连通性变成可判定的条件。",
      ],
      [
        c("features(part)"),
        " 提取平面、孔、凸台、对称与壁厚分位；",
        c("sculta lint"),
        " 输出接触图（INTERSECTING / CONTACT / NEAR_GAP / DISJOINT），干净构建零 token。",
        c("--profile general|mechanical|print|visual"),
        " 切换阈值档位，",
        c("visual"),
        " 档允许小型紧固件嵌入而不报阻塞警告。",
      ],
    ],
  },
  {
    id: "render",
    index: "04",
    title: "零 GPU 渲染与诊断模式",
    tags: ["SSAO-lite", "四种模式", "矢量蓝图"],
    body: [
      [
        "内置棚拍渲染器：",
        c("quad"),
        " 四视图或单视图，带 PBR 着色与 ISO 地面接触阴影；增量场景失效、缓存的法线 / 拓扑 / 绘制命令、64 位整数三角形光栅化与固定 Huffman 纯 Rust PNG 压缩，1024 px 四视图约 4.9 ms（Apple Silicon）。",
      ],
      [
        c("--mode shaded|section|wire|scale"),
        " 提供剖面斜线、网格线框与带标尺的正交视图，便于审图、验收与教学；原生构建可选启用 ",
        c("--features jpeg"),
        " 输出更小的 JPEG 预览（质量 85、4:2:0），WASM 保持 PNG。",
      ],
      [
        c("sculta draw"),
        " 输出 1200×900 带尺寸标注的矢量 SVG 或 PDF 工程蓝图，可以直接进图纸流程。",
      ],
    ],
  },
  {
    id: "formats",
    index: "05",
    title: "20 种格式的通用转换器",
    tags: ["单次多输出", "单位与轴向", "2D ↔ 3D"],
    body: [
      [
        c("sculta convert"),
        " 一条命令在 20 种格式之间转换：glTF、USD、FBX、3MF、STEP、DXF、SVG、VOX……全部零新增依赖。",
      ],
      [
        "自动换算单位（",
        c("--from-unit"),
        " / ",
        c("--to-unit"),
        "）与 Y↔Z 轴（",
        c("--from-up"),
        " / ",
        c("--to-up"),
        "），保留命名零件与组，",
        c("-o a,b,c"),
        " 单次多输出。",
      ],
      [
        "2D 轮廓可拉伸为水密实体（",
        c("--extrude"),
        "，自动孔洞嵌套），3D 也能切出激光 / CNC 用的 2D 路径（",
        c("--section"),
        "）。",
      ],
    ],
  },
  {
    id: "server",
    index: "06",
    title: "可选无头服务器",
    tags: ["HTTP/1.1", "scratch 镜像", "零影响"],
    body: [
      [
        "独立的 ",
        c("sculta-server"),
        " crate：HTTP/1.1 worker、静态二进制、小于 5 MB 的 scratch Dockerfile，对 CLI、MCP 与 npm 包零影响。",
      ],
    ],
  },
];
