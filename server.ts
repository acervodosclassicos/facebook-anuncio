import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { generateOgImage } from "./src/lib/og-image";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Supabase for server-side dynamic meta tags
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

  // Load font for Satori
  let fontBuffer: ArrayBuffer | null = null;
  try {
    const fs = await import('fs');
    // For production, we could load a local file, but fetching is easy if it's reliable.
    // Or we can just use a local font if we download it.
    // Let's fetch from a reliable CDN
    const fontResponse = await fetch('https://github.com/rsms/inter/raw/master/docs/font-files/Inter-Regular.woff');
    if (fontResponse.ok) {
      fontBuffer = await fontResponse.arrayBuffer();
    }
  } catch (e) {
    console.error("Failed to load font", e);
  }

  // Rate Limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 500, // Limit each IP to 500 requests per `window`
  });
  app.use(limiter);

  // Security Headers
  app.use(
    helmet({
      contentSecurityPolicy: false, // Vite uses inline scripts in dev
      crossOriginEmbedderPolicy: false,
    })
  );

  // GET /robots.txt
  app.get('/robots.txt', (req, res) => {
    const baseUrl = `https://${req.get('host')}`;
    res.type('text/plain');
    res.send(`User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml`);
  });

  // GET /sitemap.xml
  app.get('/sitemap.xml', async (req, res) => {
    const baseUrl = `https://${req.get('host')}`;
    let urls = `<url><loc>${baseUrl}</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`;
    
    if (supabase) {
      try {
        const { data: ads } = await supabase.from('ads').select('slug, updated_at').eq('status', 'active');
        if (ads) {
          ads.forEach(ad => {
            urls += `<url><loc>${baseUrl}/anuncio/${ad.slug}</loc><lastmod>${new Date(ad.updated_at).toISOString()}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`;
          });
        }
      } catch (e) {
        console.error("Sitemap generation error", e);
      }
    }
    
    res.type('application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  });

  // GET /api/og/:slug
  app.get('/api/og/:slug', async (req, res) => {
    if (!supabase || !fontBuffer) return res.status(500).send("Server config or font missing");
    try {
      const slug = req.params.slug;
      const { data: ad } = await supabase
        .from('ads')
        .select(`*, images:ad_images(url), category:categories(name)`)
        .eq('slug', slug)
        .single();
      
      if (!ad) return res.status(404).send("Not found");
      
      const pngBuffer = await generateOgImage(ad, fontBuffer);
      
      res.setHeader('Content-Type', 'image/jpeg'); // We can serve it as jpeg or png depending on the actual buffer
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(Buffer.from(pngBuffer));
    } catch (e) {
      console.error("OG Image error:", e);
      res.status(500).send("Error generating image");
    }
  });

  // Dynamic Open Graph handler for ads
  const handleDynamicOg = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const match = req.path.startsWith("/anuncio/") ? [req.path, req.path.split("/")[2]] : null;
    if (!match || !supabase) {
      return next();
    }
    const slug = match[1];
    try {
      const { data: ad } = await supabase
        .from('ads')
        .select(`
          *, 
          images:ad_images(url),
          category:categories(name)
        `)
        .eq('slug', slug)
        .eq('status', 'active')
        .single();
      
      if (!ad) {
        return next();
      }

      const baseUrl = `https://${req.get('host')}`;
      const url = `${baseUrl}/anuncio/${ad.slug}`;
      
      // Use our dynamic OG image endpoint. Add updated_at as query to bust cache on update
      const ogImageUrl = `${baseUrl}/api/og/${ad.slug}?v=${new Date(ad.updated_at).getTime()}`;
      const title = `${ad.title} | Acervo dos Clássicos`;
      const description = ad.description?.substring(0, 160) || "Peças originais com nota fiscal para o seu clássico.";
      const price = ad.show_price && ad.price ? ad.price : 0;

      // Schema.org JSON-LD for Product / AutoPartsStore
      const schemaOrg = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": ad.title,
        "image": ad.images?.map((img: any) => img.url) || [],
        "description": ad.description,
        "sku": ad.id,
        "offers": {
          "@type": "Offer",
          "url": url,
          "priceCurrency": "BRL",
          "price": price,
          "availability": "https://schema.org/InStock",
          "itemCondition": "https://schema.org/UsedCondition"
        },
        "brand": {
          "@type": "Brand",
          "name": ad.category?.name || "Peça Automotiva"
        }
      };

      (req as any).adData = {
        title,
        description,
        ogImageUrl,
        url,
        schemaOrg: JSON.stringify(schemaOrg)
      };
      
      next();
    } catch (err) {
      next();
    }
  };

  app.use(handleDynamicOg);

  const injectMetaTags = async (req: express.Request, template: string) => {
    const adData = (req as any).adData;
    if (adData) {
      const metaTags = `
        <title>${adData.title}</title>
        <meta name="description" content="${adData.description}" />
        <meta name="keywords" content="${adData.title.split(' ').join(', ')}, peças, clássicos, originais" />
        <meta name="author" content="Acervo dos Clássicos" />
        <meta name="theme-color" content="#050505" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="${adData.url}" />
        
        <!-- Open Graph / Facebook / WhatsApp -->
        <meta property="og:type" content="product" />
        <meta property="og:site_name" content="Acervo dos Clássicos" />
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:url" content="${adData.url}" />
        <meta property="og:title" content="${adData.title}" />
        <meta property="og:description" content="${adData.description}" />
        <meta property="og:image" content="${adData.ogImageUrl}" />
        <meta property="og:image:secure_url" content="${adData.ogImageUrl}" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:alt" content="${adData.title}" />
        
        <!-- Twitter -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="${adData.url}" />
        <meta name="twitter:title" content="${adData.title}" />
        <meta name="twitter:description" content="${adData.description}" />
        <meta name="twitter:image" content="${adData.ogImageUrl}" />

        <!-- Schema.org JSON-LD -->
        <script type="application/ld+json">
          ${adData.schemaOrg}
        </script>
      `;
      // Replace existing title and meta tags if necessary, or just inject before </head>
      // The safest is injecting right before </head> since Open Graph will override
      return template.replace('</head>', `${metaTags}</head>`);
    }
    return template;
  };

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    
    app.use(async (req, res, next) => {
      if (req.method !== 'GET') {
        return vite.middlewares(req, res, next);
      }
      
      const adData = (req as any).adData;
      if (adData) {
        try {
          const fs = await import('fs');
          let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
          template = await vite.transformIndexHtml(req.originalUrl, template);
          const html = await injectMetaTags(req, template);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
          return;
        } catch (e) {
          vite.ssrFixStacktrace(e as Error);
          next(e);
          return;
        }
      }
      
      vite.middlewares(req, res, next);
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, { index: false }));
    
    app.get('*', async (req, res) => {
      const fs = await import('fs');
      let template = fs.readFileSync(path.join(distPath, 'index.html'), 'utf-8');
      
      const html = await injectMetaTags(req, template);
      res.status(200).set({ 'Content-Type': 'text/html' }).send(html);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
