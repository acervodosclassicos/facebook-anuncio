import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { Package, Eye, MousePointerClick, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalAds: 0,
    totalViews: 0,
    totalClicks: 0,
  });
  const [recentAds, setRecentAds] = useState<any[]>([]);

  useEffect(() => {
    async function loadDashboard() {
      const { count: adsCount } = await supabase.from("ads").select("*", { count: "exact", head: true });
      
      let viewsCount = 0;
      let clicksCount = 0;
      
      try {
        const { count: vCount } = await supabase.from("site_views").select("*", { count: "exact", head: true });
        viewsCount = vCount || 0;
      } catch (e) {
        console.error(e);
      }
      
      try {
        const { count: cCount } = await supabase.from("whatsapp_clicks").select("*", { count: "exact", head: true });
        clicksCount = cCount || 0;
      } catch (e) {
        console.error(e);
      }
      
      setStats({
        totalAds: adsCount || 0,
        totalViews: viewsCount,
        totalClicks: clicksCount,
      });

      const { data } = await supabase
        .from("ads")
        .select(`id, title, status, created_at, category:categories(name)`)
        .order("created_at", { ascending: false })
        .limit(5);

      if (data) setRecentAds(data);
    }
    loadDashboard();
  }, []);

  const conversionRate = stats.totalViews > 0 
    ? ((stats.totalClicks / stats.totalViews) * 100).toFixed(1) 
    : "0";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
        <p className="text-text-muted mt-1">Visão geral do funil de conversão.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-dark-light border border-dark-border rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6" />
            </div>
            <div>
              <p className="text-text-muted text-sm font-medium">Pessoas que abriram os links</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalViews}</h3>
            </div>
          </div>
        </div>

        <div className="bg-dark-light border border-dark-border rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#25D366]/10 text-[#25D366] rounded-xl flex items-center justify-center">
              <MousePointerClick className="w-6 h-6" />
            </div>
            <div>
              <p className="text-text-muted text-sm font-medium">Cliques em "Negociar no WhatsApp"</p>
              <h3 className="text-3xl font-bold text-white">{stats.totalClicks}</h3>
            </div>
          </div>
        </div>
        
        <div className="bg-dark-light border border-dark-border rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-brand/10 text-brand rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-text-muted text-sm font-medium">Conversão</p>
              <h3 className="text-3xl font-bold text-white">{conversionRate}%</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-dark-light border border-dark-border rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-dark-border flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">Últimos Anúncios Publicados</h2>
          <Link to="/admin/ads" className="text-brand hover:text-brand-dark text-sm font-medium">
            Ver todos
          </Link>
        </div>
        <div className="divide-y divide-dark-border">
          {recentAds.map((ad) => (
            <div key={ad.id} className="p-6 flex items-center justify-between">
              <div>
                <h4 className="font-medium text-white">{ad.title}</h4>
                <div className="flex items-center gap-3 mt-1 text-sm text-text-muted">
                  <span>{ad.category?.name}</span>
                  <span>•</span>
                  <span>{new Date(ad.created_at).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                ad.status === 'active' ? 'bg-green-500/10 text-green-500' :
                ad.status === 'sold' ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'
              }`}>
                {ad.status === 'active' ? 'Ativo' : ad.status === 'sold' ? 'Vendido' : 'Pausado'}
              </span>
            </div>
          ))}
          {recentAds.length === 0 && (
            <div className="p-8 text-center text-text-muted">
              Nenhum anúncio publicado ainda.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
