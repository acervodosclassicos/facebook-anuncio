import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Save, ImagePlus, X, AlertCircle, UploadCloud } from "lucide-react";
import type { Category } from "../../types";

function slugify(text: string) {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

export default function NewAd() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    show_price: true,
    compatible_vehicles: "",
    category_id: "",
    status: "active",
  });
  
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");

  useEffect(() => {
    supabase.from("categories").select("*").order("name").then(({ data }) => {
      if (data) {
        setCategories(data);
        if (data.length > 0) {
          setFormData((prev) => ({ ...prev, category_id: data[0].id }));
        }
      }
    });
  }, []);

  const processFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 1000;
          const MAX_HEIGHT = 1000;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.7)); // compress to 0.7 jpeg
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setLoading(true);
    try {
      const newImages = [];
      for (let i = 0; i < files.length; i++) {
        const base64 = await processFile(files[i]);
        newImages.push(base64);
      }
      setImageUrls((prev) => [...prev, ...newImages].slice(0, 10)); // max 10 fotos
    } catch (err) {
      setError("Erro ao processar as imagens.");
    } finally {
      setLoading(false);
    }
    e.target.value = '';
  };

  const handleAddImage = () => {
    if (newImageUrl.trim() && imageUrls.length < 10) {
      setImageUrls((prev) => [...prev, newImageUrl.trim()]);
      setNewImageUrl("");
    }
  };

  const handleRemoveImage = (index: number) => {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const slug = slugify(formData.title);
      
      // 1. Insert Ad
      const { data: ad, error: adError } = await supabase
        .from("ads")
        .insert([{
          title: formData.title,
          slug: `${slug}-${Math.floor(Math.random() * 10000)}`, // unique slug
          description: formData.description,
          price: formData.price ? parseFloat(formData.price) : null,
          show_price: formData.show_price,
          compatible_vehicles: formData.compatible_vehicles,
          category_id: formData.category_id,
          status: formData.status
        }])
        .select()
        .single();

      if (adError) throw adError;

      // 2. Insert Images
      if (imageUrls.length > 0) {
        const imageInserts = imageUrls.map((url, index) => ({
          ad_id: ad.id,
          url,
          position: index
        }));
        
        // chunk in case of large payload
        const { error: imgError } = await supabase.from("ad_images").insert(imageInserts);
        if (imgError) throw imgError;
      }

      navigate("/admin/ads");
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro ao salvar o anúncio.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">Novo Anúncio</h1>
        <p className="text-text-muted mt-1">Publique uma nova peça em menos de 2 minutos.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-500 rounded-xl p-4 text-sm flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-dark-light border border-dark-border rounded-2xl p-6 md:p-8 space-y-6">
          <h2 className="text-xl font-bold text-white mb-6">Informações Principais</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-muted mb-2">Título do Anúncio</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-dark border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
                placeholder="Ex: Volante Original Omega CD 1993"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-2">Categoria</label>
              <select
                required
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full bg-dark border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center gap-3">
              <input
                type="checkbox"
                id="show_price"
                checked={formData.show_price}
                onChange={(e) => {
                  setFormData({ ...formData, show_price: e.target.checked });
                  if (!e.target.checked) {
                    setFormData(prev => ({ ...prev, price: "" }));
                  }
                }}
                className="w-5 h-5 rounded border-dark-border text-brand focus:ring-brand bg-dark"
              />
              <label htmlFor="show_price" className="text-sm font-medium text-text">
                Definir e exibir preço para este anúncio
              </label>
            </div>

            {formData.show_price && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-text-muted mb-2">Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required={formData.show_price}
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full md:w-1/2 bg-dark border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
                  placeholder="Ex: 1500.00"
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-muted mb-2">Descrição Completa</label>
              <textarea
                required
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-dark border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
                placeholder="Detalhes sobre a peça, estado de conservação, etc."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-text-muted mb-2">Veículos Compatíveis</label>
              <input
                type="text"
                value={formData.compatible_vehicles}
                onChange={(e) => setFormData({ ...formData, compatible_vehicles: e.target.value })}
                className="w-full bg-dark border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
                placeholder="Ex: Omega GLS 1993, 1994, 1995"
              />
            </div>
          </div>
        </div>

        <div className="bg-dark-light border border-dark-border rounded-2xl p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Fotos da Peça</h2>
            <span className="text-sm text-text-muted">{imageUrls.length}/10 adicionadas</span>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1 flex items-center justify-center border-2 border-dashed border-dark-border rounded-xl p-6 hover:border-brand/50 transition-colors bg-dark relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <div className="text-center">
                <UploadCloud className="w-8 h-8 text-text-muted mx-auto mb-2" />
                <p className="text-sm font-medium text-white">Clique para fazer upload</p>
                <p className="text-xs text-text-muted mt-1">PNG, JPG até 10 fotos</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px bg-dark-border flex-1"></div>
            <span className="text-xs text-text-muted uppercase font-bold tracking-widest">ou adicione por link</span>
            <div className="h-px bg-dark-border flex-1"></div>
          </div>

          <div className="flex gap-2 mb-6">
            <input
              type="url"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              className="flex-1 bg-dark border border-dark-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              placeholder="Cole a URL da imagem aqui..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddImage();
                }
              }}
            />
            <button
              type="button"
              onClick={handleAddImage}
              className="bg-dark-border hover:bg-dark-border/80 text-white px-6 rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              <ImagePlus className="w-5 h-5" />
              Adicionar
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {imageUrls.map((url, index) => (
              <div key={index} className="relative group aspect-square rounded-xl overflow-hidden bg-dark border border-dark-border">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            {imageUrls.length === 0 && (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-dark-border rounded-xl text-text-muted">
                Nenhuma foto adicionada ainda.
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate("/admin/ads")}
            className="px-6 py-3 rounded-xl font-medium text-white hover:bg-dark-border transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-brand hover:bg-brand-dark text-white px-8 py-3 rounded-xl font-medium transition-colors flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            {loading ? "Publicando..." : "Publicar Anúncio"}
          </button>
        </div>
      </form>
    </div>
  );
}
