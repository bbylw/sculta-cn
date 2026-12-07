import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { ScrollManager } from "./components/ScrollManager";
import { SearchProvider } from "./components/SearchDialog";
import { DocsLayout } from "./components/DocsLayout";
import { DOC_ROUTES } from "./routes";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

const Playground = lazy(() => import("./pages/Playground"));

function PageFallback() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
      <p className="font-mono text-[12px] text-fg-dim">加载中…</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SearchProvider>
        <ScrollManager />
        <div className="flex min-h-screen flex-col">
          <a href="#main-content" className="skip-link visually-hidden">
            跳到主要内容
          </a>
          <Header />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route
                path="/playground"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <Playground />
                  </Suspense>
                }
              />
              {DOC_ROUTES.map((route) => (
                <Route
                  key={route.path}
                  path={route.path}
                  element={
                    <DocsLayout route={route}>
                      <Suspense
                        fallback={<p className="font-mono text-[12px] text-fg-dim">加载中…</p>}
                      >
                        <route.component />
                      </Suspense>
                    </DocsLayout>
                  }
                />
              ))}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
          <Footer />
        </div>
      </SearchProvider>
    </BrowserRouter>
  );
}
