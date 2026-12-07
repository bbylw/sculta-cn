export const SITE = {
  name: "Sculta",
  title: "Sculta 中文站",
  version: "0.4.6",
  repo: "https://github.com/wrong-nebula/sculta",
  npm: "https://www.npmjs.com/package/sculta-3d",
  releases: "https://github.com/wrong-nebula/sculta/releases",
  license: "GPL-3.0-or-later",
  licenseUrl: "https://github.com/wrong-nebula/sculta/blob/main/LICENSE",
} as const;

const BLOB = "https://github.com/wrong-nebula/sculta/blob/main/";
const TREE = "https://github.com/wrong-nebula/sculta/tree/main/";
const RAW = "https://raw.githubusercontent.com/wrong-nebula/sculta/main/";

/** 上游仓库中的文件（blob 视图）。 */
export const up = (path: string) => `${BLOB}${path}`;
/** 上游仓库中的目录（tree 视图）。 */
export const upTree = (path: string) => `${TREE}${path}`;
/** 上游仓库中的原始文件地址。 */
export const upRaw = (path: string) => `${RAW}${path}`;
