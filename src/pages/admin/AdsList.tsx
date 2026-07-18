import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Link } from "react-router-dom";
import { PlusCircle, Search, Edit2, ExternalLink, Image as ImageIcon } from "lucide-react";
import type { Ad } from "../../types";

export default function AdsList() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAds();
  }, []);

  async function fetchAds() {
    setLoading(true);
    const { data } = await supabase
      .from("ads")
      .select(`*, category:categories(name), images:ad_images(url)`)
      .order("created_at", { ascending: false });

    if (data) setAds(data as Ad[]);
    setLoading(false);
  }

  const filteredAds = ads.filter(
    (ad) =>
      ad.title.toLowerCase().includes(search.toLowerCase()) ||
      ad.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Todos os Anúncios</h1>
          <p className="text-text-muted mt-1">Gerencie seu estoque de peças.</p>
        </div>
        <Link
          to="/admin/ads/new"
          className="bg-brand hover:bg-brand-dark text-white px-6 py-3 rounded-xl font-medium transition-colors flex items-center gap-2"
        >
          <PlusCircle className="w-5 h-5" />
          Novo Anúncio
        </Link>
      </div>

      <div className="bg-dark-light border border-dark-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-dark-border">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Buscar anúncios..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-dark border border-dark-border rounded-xl py-2 px-4 pl-10 text-white focus:outline-none focus:border-brand"
            />
            <Search className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-text-muted">
            <thead className="text-xs uppercase bg-dark text-text-muted">
              <tr>
                <th className="px-6 py-4 font-medium border-b border-dark-border">Peça</th>
                <th className="px-6 py-4 font-medium border-b border-dark-border">Categoria</th>
                <th className="px-6 py-4 font-medium border-b border-dark-border">Status</th>
                <th className="px-6 py-4 font-medium border-b border-dark-border">Data</th>
                <th className="px-6 py-4 font-medium border-b border-dark-border text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-brand">
                    Carregando anúncios...
                  </td>
                </tr>
              ) : filteredAds.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
                    Nenhum anúncio encontrado.
                  </td>
                </tr>
              ) : (
                filteredAds.map((ad) => (
                  <tr key={ad.id} className="border-b border-dark-border hover:bg-dark/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-dark overflow-hidden flex items-center justify-center border border-dark-border shrink-0">
                          {ad.images && ad.images.length > 0 ? (
                            <img src={ad.images[0].url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-dark-border" />
                          )}
                        </div>
                        <div className="font-medium text-white line-clamp-1">{ad.title}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{ad.category?.name}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          ad.status === "active"
                            ? "bg-green-500/10 text-green-500"
                            : ad.status === "sold"
                            ? "bg-red-500/10 text-red-500"
                            : "bg-yellow-500/10 text-yellow-500"
                        }`}
                      >
                        {ad.status === "active" ? "Ativo" : ad.status === "sold" ? "Vendido" : "Pausado"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(ad.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/anuncio/${ad.slug}`}
                          target="_blank"
                          className="p-2 text-text-muted hover:text-white hover:bg-dark border border-transparent hover:border-dark-border rounded-lg transition-colors"
                          title="Ver anúncio"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          className="p-2 text-text-muted hover:text-brand hover:bg-dark border border-transparent hover:border-dark-border rounded-lg transition-colors"
                          title="Editar (Em breve)"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
