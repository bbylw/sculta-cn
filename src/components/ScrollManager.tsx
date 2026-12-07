import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/** 路由切换后回到顶部；带 hash 时滚动到对应标题（等待懒加载页面渲染完成）。 */
export function ScrollManager() {
  const { pathname, hash } = useLocation();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    const sameRoute = prevPathname.current === pathname;
    prevPathname.current = pathname;

    if (!hash) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: 0,
        behavior: sameRoute && !reduce ? "smooth" : ("instant" as ScrollBehavior),
      });
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    let frames = 0;
    let raf = 0;
    const tryScroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      frames += 1;
      if (frames < 30) raf = requestAnimationFrame(tryScroll);
    };
    raf = requestAnimationFrame(tryScroll);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);

  return null;
}
