import { supabase } from './supabase';

// Helper para gerar ou recuperar o hash único do visitante (válido por 24h)
export const getVisitorHash = () => {
  let hash = localStorage.getItem('visitor_hash');
  const now = new Date().getTime();
  const expires = localStorage.getItem('visitor_hash_expires');

  if (!hash || !expires || now > parseInt(expires)) {
    hash = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    // Expira em 24 horas
    const nextExpires = now + 24 * 60 * 60 * 1000;
    localStorage.setItem('visitor_hash', hash);
    localStorage.setItem('visitor_hash_expires', nextExpires.toString());
  }
  return hash;
};

// Registrar acesso ao site
export const trackSiteView = async () => {
  const hash = getVisitorHash();
  const lastTracked = localStorage.getItem('last_site_view_track');
  const now = new Date().getTime();
  
  // Registra no máximo 1 vez a cada 24h por usuário
  if (!lastTracked || now > parseInt(lastTracked) + 24 * 60 * 60 * 1000) {
    try {
      await supabase.from('site_views').insert([{ visitor_hash: hash }]);
      localStorage.setItem('last_site_view_track', now.toString());
    } catch (e) {
      console.error("Erro ao registrar visualização", e);
    }
  }
};

// Registrar clique no botão do WhatsApp
export const trackWhatsAppClick = async () => {
  const hash = getVisitorHash();
  const lastTracked = localStorage.getItem('last_wa_click_track');
  const now = new Date().getTime();
  
  // Registra no máximo 1 vez a cada 24h por usuário
  if (!lastTracked || now > parseInt(lastTracked) + 24 * 60 * 60 * 1000) {
    try {
      await supabase.from('whatsapp_clicks').insert([{ visitor_hash: hash }]);
      localStorage.setItem('last_wa_click_track', now.toString());
    } catch (e) {
      console.error("Erro ao registrar clique", e);
    }
  }
};
