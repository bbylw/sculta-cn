import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "sculta-cn-theme";

function readOverride(): Theme | null {
  try {
    const stored = localStorage.getItem(KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null;
  }
}

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
  const [override, setOverride] = useState<Theme | null>(() => readOverride());
  const [systemTheme, setSystemTheme] = useState<Theme>(() => getSystemTheme());

  const theme: Theme = override ?? systemTheme;

  // 监听系统配色方案变化（Modern Web Guidance: dark-mode）
  useEffect(() => {
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // 监听跨标签页 localStorage 同步（Modern Web Guidance: dark-mode-toggle）
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      setOverride(event.newValue === "light" || event.newValue === "dark" ? event.newValue : null);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // 同步 <meta name="color-scheme">、theme-color 与 DOM 属性
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;

    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute("content", override ?? "light dark");
    }

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "dark" ? "#0a0c10" : "#f4f5f7");
    }
  }, [override, theme]);

  // 两态系统感知切换：若目标主题与系统一致则清除覆盖，否则显式写入覆盖值
  const toggle = useCallback(() => {
    const target: Theme = theme === "dark" ? "light" : "dark";
    if (target === systemTheme) {
      setOverride(null);
      try {
        localStorage.removeItem(KEY);
      } catch {
        /* 隐私模式下忽略 */
      }
    } else {
      setOverride(target);
      try {
        localStorage.setItem(KEY, target);
      } catch {
        /* 隐私模式下忽略 */
      }
    }
  }, [systemTheme, theme]);

  return { theme, toggle };
}
