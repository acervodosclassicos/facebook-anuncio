import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "../lib/supabase";
import type { Ad, AdImage } from "../types";
import { formatCurrency, cn } from "../lib/utils";
import { CheckCircle2, ChevronLeft, ChevronRight, MessageCircle, Package, Truck, Clock } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { trackWhatsAppClick } from "../lib/tracking";

export default function AdDetails() {
  const { slug } = useParams<{ slug: string }>();
  const [ad, setAd] = useState<Ad | null>(null);
  const [relatedAds, setRelatedAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (slug) {
      sessionStorage.setItem("current_ad", slug);
    }
    
    async function fetchAd() {
      if (!slug) return;
      
      const { data } = await supabase
        .from("ads")
        .select(`*, category:categories(*), images:ad_images(*)`)
        .eq("slug", slug)
        .eq("status", "active")
        .single();

      if (data) {
        // Sort images by position
        if (data.images) {
          data.images.sort((a: AdImage, b: AdImage) => a.position - b.position);
        }
        setAd(data as Ad);
        
        // Register view
        await supabase.from("stats").insert([{ ad_id: data.id, type: "view", source: "direct" }]);

        // Fetch related ads
        const { data: related } = await supabase
          .from("ads")
          .select(`*, images:ad_images(url)`)
          .eq("category_id", data.category_id)
          .eq("status", "active")
          .neq("id", data.id)
          .limit(4);
          
        if (related) setRelatedAds(related as Ad[]);
      }
      setLoading(false);
    }
    
    fetchAd();
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (loading) {
    return <div className="min-h-screen bg-dark flex items-center justify-center text-brand">Carregando...</div>;
  }

  if (!ad) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <Package className="w-16 h-16 text-dark-border mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Anúncio não encontrado</h2>
        <p className="text-text-muted mb-6">Esta peça pode ter sido vendida ou o link é inválido.</p>
        <Link to="/" className="bg-brand text-white px-6 py-3 rounded-xl font-medium hover:bg-brand-dark transition-colors">
          Voltar ao início
        </Link>
      </div>
    );
  }

  const handleWhatsAppClick = async () => {
    // Register click stat in specific ad
    await supabase.from("stats").insert([{ ad_id: ad.id, type: "whatsapp_click", source: "direct" }]);
    
    // Register global unique click
    await trackWhatsAppClick();
    
    const message = `Olá. Vi o anúncio '${ad.title}' no site Acervo dos Clássicos e gostaria de fazer uma cotação.`;
    const phone = "5518981959696"; 
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <>
      <Helmet>
        <title>{`${ad.title} | Acervo dos Clássicos`}</title>
        <meta name="description" content={ad.description?.substring(0, 160) || "Peças premium para clássicos."} />
        {/* Real OG tags are handled by the server, but we put them here for client-side navigation as a fallback */}
        <meta property="og:title" content={`${ad.title} | Acervo dos Clássicos`} />
        {ad.images?.[0] && <meta property="og:image" content={ad.images[0].url} />}
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 w-full h-full flex flex-col py-4 md:py-6 overflow-hidden">
        {/* Gallery */}
        <div className="flex-1 min-h-0 flex flex-col mb-4 space-y-4">
          <div className="relative bg-dark-card rounded-xl border border-dark-border overflow-hidden flex-1" ref={emblaRef}>
            <div className="flex h-full">
              {ad.images?.map((img, idx) => (
                <div key={img.id} className="flex-[0_0_100%] min-w-0 h-full relative">
                  <img 
                    src={img.url} 
                    alt={ad.title}
                    className="w-full h-full object-contain bg-black"
                  />
                  {idx === 0 && (
                    <div className="absolute bottom-4 left-4 border border-brand bg-black/80 px-3 py-1 rounded text-[10px] text-brand font-bold uppercase pointer-events-none tracking-widest">
                      Capa do Anúncio
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {ad.images && ad.images.length > 1 && (
              <>
                <button 
                  onClick={() => emblaApi?.scrollPrev()}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur hover:bg-black/80 transition-colors border border-white/10"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => emblaApi?.scrollNext()}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 text-white flex items-center justify-center backdrop-blur hover:bg-black/80 transition-colors border border-white/10"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
          
          {/* Thumbnails */}
          {ad.images && ad.images.length > 1 && (
            <div className="flex-none flex justify-center space-x-3 overflow-x-auto pb-2 hide-scrollbar">
              {ad.images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => emblaApi?.scrollTo(idx)}
                  className={cn(
                    "flex-shrink-0 w-16 h-16 rounded overflow-hidden border transition-all",
                    selectedIndex === idx ? "border-brand" : "border-transparent opacity-50 hover:opacity-100"
                  )}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="flex-none mt-auto pb-2 flex flex-col gap-3">
          <button
            onClick={handleWhatsAppClick}
            className="w-full bg-[#25D366] text-white py-5 rounded-xl flex items-center justify-center gap-3 hover:bg-[#1ebd57] transition-transform active:scale-95 shadow-[0_0_20px_rgba(37,211,102,0.2)]"
          >
            <MessageCircle className="w-7 h-7" />
            <span className="text-lg md:text-xl uppercase tracking-wide font-black">Negociar no WhatsApp</span>
          </button>
          <div className="text-center text-[10px] text-text-muted/60 uppercase tracking-widest font-mono">
            Todos direitos reservados Acervo dos Clássicos 2026
          </div>
        </div>
      </div>
    </>
  );
}
