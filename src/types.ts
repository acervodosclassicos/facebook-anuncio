export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface AdImage {
  id: string;
  ad_id: string;
  url: string;
  position: number;
}

export interface Ad {
  id: string;
  title: string;
  slug: string;
  description: string;
  price?: number;
  show_price: boolean;
  compatible_vehicles?: string;
  status: 'active' | 'sold' | 'paused';
  category_id: string;
  created_at: string;
  updated_at: string;
  
  category?: Category;
  images?: AdImage[];
}

export interface Stat {
  id: string;
  ad_id: string;
  type: 'view' | 'whatsapp_click';
  source: 'facebook' | 'google' | 'whatsapp' | 'direct';
  created_at: string;
}
