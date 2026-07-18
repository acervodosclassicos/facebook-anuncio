import { useEffect, useState } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { 
  LayoutDashboard, 
  PackageSearch, 
  PlusCircle, 
  Tags, 
  BarChart2, 
  Settings, 
  LogOut,
  CarFront
} from "lucide-react";
import { cn } from "../lib/utils";

export default function AdminLayout() {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/admin/login");
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate("/admin/login");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) {
    return <div className="min-h-screen bg-dark flex items-center justify-center text-brand">Carregando...</div>;
  }

  const navItems = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "Novo anúncio", path: "/admin/ads/new", icon: PlusCircle },
    { name: "Todos anúncios", path: "/admin/ads", icon: PackageSearch },
    { name: "Categorias", path: "/admin/categories", icon: Tags },
    { name: "Estatísticas", path: "/admin/stats", icon: BarChart2 },
    { name: "Configurações", path: "/admin/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-dark text-text">
      {/* Sidebar */}
      <aside className="w-64 border-r border-dark-border bg-dark-light hidden md:flex flex-col">
        <div className="h-20 flex items-center px-6 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <CarFront className="text-brand w-6 h-6" />
            <span className="font-bold text-white tracking-tight">Painel Admin</span>
          </div>
        </div>
        
        <nav className="flex-1 py-6 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-brand text-white" 
                    : "text-text-muted hover:text-white hover:bg-dark-border/50"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-dark-border">
          <button 
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-400/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header could go here */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
