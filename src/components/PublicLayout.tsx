import { Outlet, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { trackSiteView } from "../lib/tracking";

export default function PublicLayout() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isAdDetails = location.pathname.startsWith("/anuncio/");

  useEffect(() => {
    trackSiteView();
  }, [location.pathname]);

  return (
    <div className="h-screen flex flex-col bg-dark text-text overflow-hidden font-sans">
      {/* Header */}
      <header className="border-b border-dark-border bg-dark-light px-4 sm:px-8 py-4 flex-none flex items-center justify-between z-50">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="w-10 h-10 bg-brand rounded flex items-center justify-center transform group-hover:-rotate-12 transition-transform duration-300">
            <span className="font-black text-black text-xl">AC</span>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tighter uppercase text-white">Acervo dos <span className="text-brand">Clássicos</span></h1>
            <p className="text-[10px] uppercase tracking-widest text-text-muted">Peças Genuínas & Restauração</p>
          </div>
        </Link>
        

      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <Outlet />
      </main>

      {/* Footer */}
      {!isAdDetails && (
        <footer className="bg-[#050505] border-t border-dark-border p-4 flex-none flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            <span className="text-[10px] font-bold uppercase tracking-widest text-brand">Acervo dos Clássicos</span>
          </div>
          <div className="text-[10px] text-gray-600">
            &copy; {new Date().getFullYear()} Acervo dos Clássicos • Marketplace Premium de Peças
          </div>
        </footer>
      )}
    </div>
  );
}
