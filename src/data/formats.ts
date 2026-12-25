/** `sculta convert` 支持的格式分组（与 docs/reference/language-and-formats.md 的格式矩阵同源）。 */
export type FormatEntry = {
  ext: string;
  /** 读入方向 */
  read: boolean;
  /** 写出方向 */
  write: boolean;
  /** 备注：单位、轴向或桥接条件 */
  note: string;
};

export type FormatGroup = {
  name: string;
  /** 英文分组名，用于版式上的小字 */
  latin: string;
  blurb: string;
  formats: FormatEntry[];
};

export const FORMAT_GROUPS: FormatGroup[] = [
  {
    name: "Web、引擎与 Apple AR",
    latin: "Runtime",
    blurb: "PBR 材质、节点层级与 64 字节对齐的 USDZ，可直接进引擎与 Quick Look。",
    formats: [
      { ext: "glb", read: true, write: true, note: "米制缩放 · Y↔Z" },
      { ext: "gltf", read: true, write: true, note: "内嵌 data URI" },
      { ext: "usda", read: true, write: true, note: "metersPerUnit" },
      { ext: "usdz", read: true, write: true, note: "RealityKit" },
      { ext: "x3d", read: true, write: true, note: "Y-up" },
      { ext: "wrl", read: true, write: true, note: "VRML 2.0 / 97" },
    ],
  },
  {
    name: "3D 打印与网格",
    latin: "Mesh",
    blurb: "多对象 OPC ZIP、二进制与 ASCII 双向，孔洞与命名零件都不丢。",
    formats: [
      { ext: "3mf", read: true, write: true, note: "model/@unit" },
      { ext: "stl", read: true, write: true, note: "二进制 / ASCII" },
      { ext: "obj", read: true, write: true, note: "o / g 多零件" },
      { ext: "ply", read: true, write: true, note: "LE / BE / ASCII" },
      { ext: "off", read: true, write: true, note: "COFF / 4OFF" },
      { ext: "amf", read: true, write: true, note: "XML / ZIP" },
    ],
  },
  {
    name: "DCC 与体素",
    latin: "DCC",
    blurb: "纯 Rust 解析 FBX 二进制与 ASCII；体素化后的 .vox 带完整调色板。",
    formats: [
      { ext: "fbx", read: true, write: false, note: "v7100+ · 导出走 Blender 桥" },
      { ext: "dae", read: true, write: true, note: "Collada 1.4 / 1.5" },
      { ext: "vox", read: true, write: true, note: "--voxel-res 4..128" },
      { ext: "blend", read: false, write: true, note: "BLENDER_BIN 桥接" },
    ],
  },
  {
    name: "CAD、2D 矢量与预览",
    latin: "CAD",
    blurb: "解析 B-Rep 的 STEP 导出，2D 轮廓与 3D 实体互相拉伸、切剖面。",
    formats: [
      { ext: "step", read: true, write: true, note: "AP214 · sculta-cad" },
      { ext: "dxf", read: true, write: true, note: "2D↔3D · 3DFACE" },
      { ext: "svg", read: true, write: true, note: "--extrude / --section" },
      { ext: "png", read: false, write: true, note: "quad / iso" },
    ],
  },
];

/** 首屏与格式版上引用的统计口径。 */
export const FORMAT_TOTAL = FORMAT_GROUPS.reduce((sum, group) => sum + group.formats.length, 0);
