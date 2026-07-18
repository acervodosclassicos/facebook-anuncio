-- Supabase Schema for Acervo dos Clássicos

-- Categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO categories (name, slug) VALUES
('Omega', 'omega'),
('Opala', 'opala'),
('Chevrolet C10', 'chevrolet-c10'),
('Chevrolet S10', 'chevrolet-s10'),
('Linha Quadrada', 'linha-quadrada'),
('Corcel', 'corcel'),
('Fusca', 'fusca'),
('Chevette', 'chevette'),
('Caravan', 'caravan'),
('Veraneio', 'veraneio'),
('Outros', 'outros');

-- Ads
CREATE TABLE ads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price DECIMAL(10, 2),
  show_price BOOLEAN DEFAULT false,
  compatible_vehicles TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'sold', 'paused')),
  category_id UUID REFERENCES categories(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ad Images
CREATE TABLE ad_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ad_id UUID REFERENCES ads(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stats (Views & Clicks)
CREATE TABLE stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ad_id UUID REFERENCES ads(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('view', 'whatsapp_click')),
  source TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Security: Row Level Security (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public can view active ads" ON ads FOR SELECT USING (status = 'active');
CREATE POLICY "Public can view active ad images" ON ad_images FOR SELECT USING (
  EXISTS (SELECT 1 FROM ads WHERE ads.id = ad_images.ad_id AND ads.status = 'active')
);
CREATE POLICY "Public can insert stats" ON stats FOR INSERT WITH CHECK (true);

-- Allow authenticated admins to do everything
CREATE POLICY "Admins can manage categories" ON categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage ads" ON ads FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage ad images" ON ad_images FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins can manage stats" ON stats FOR ALL USING (auth.role() = 'authenticated');
