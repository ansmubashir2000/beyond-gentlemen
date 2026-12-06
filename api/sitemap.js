// Auto-updating sitemap: home page + every product (with image). New products appear without any code change.
const { listProducts, esc } = require("./_fs");
const ORIGIN = "https://beyondgentlemen.vercel.app";

module.exports = async (req, res) => {
  let products = [];
  try { products = await listProducts(); } catch {}
  const urls = [`  <url>\n    <loc>${ORIGIN}/</loc>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`];
  for (const p of products) {
    if (!p.name) continue;
    const imgs = (Array.isArray(p.images) && p.images.length ? p.images : p.imageUrl ? [p.imageUrl] : []).filter(Boolean).slice(0, 3);
    const last = p.updated ? `\n    <lastmod>${esc(String(p.updated).slice(0, 10))}</lastmod>` : "";
    urls.push(
      `  <url>\n    <loc>${ORIGIN}/?product=${esc(encodeURIComponent(p.id))}</loc>${last}\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>` +
        imgs.map((u) => `\n    <image:image><image:loc>${esc(u)}</image:loc></image:image>`).join("") +
        `\n  </url>`
    );
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join("\n")}\n</urlset>\n`;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.end(xml);
};
