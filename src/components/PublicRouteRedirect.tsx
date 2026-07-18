import { Navigate } from "react-router-dom";
import { Package } from "lucide-react";

export default function PublicRouteRedirect() {
  const savedSlug = sessionStorage.getItem("current_ad");
  if (savedSlug) {
    return <Navigate to={`/anuncio/${savedSlug}`} replace />;
  }
  
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <Package className="w-16 h-16 text-dark-border mb-4" />
      <h2 className="text-2xl font-bold text-white mb-2">Acervo dos Clássicos</h2>
      <p className="text-text-muted mb-6">Acesse o link direto do anúncio para visualizar a peça.</p>
    </div>
  );
}
