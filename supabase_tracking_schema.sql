-- Execute este script no SQL Editor do seu painel do Supabase

CREATE TABLE IF NOT EXISTS site_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  visitor_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS whatsapp_clicks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  visitor_hash TEXT NOT NULL
);

-- Policies (se você estiver usando Row Level Security no Supabase)
-- Descomente as linhas abaixo se o RLS estiver ativado e você precisar permitir inserções públicas:

-- ALTER TABLE site_views ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Permitir insert público em site_views" ON site_views FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Permitir select autenticado em site_views" ON site_views FOR SELECT USING (auth.role() = 'authenticated');

-- ALTER TABLE whatsapp_clicks ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Permitir insert público em whatsapp_clicks" ON whatsapp_clicks FOR INSERT WITH CHECK (true);
-- CREATE POLICY "Permitir select autenticado em whatsapp_clicks" ON whatsapp_clicks FOR SELECT USING (auth.role() = 'authenticated');
