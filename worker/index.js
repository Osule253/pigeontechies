function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function xmlResponse(xml, status = 200) {
  return new Response(xml, {
    status,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/sitemap.xml") {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", {
        status: 405,
        headers: { Allow: "GET, HEAD" },
      });
    }

    const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL)?.replace(/\/+$/, "");
    const supabaseKey = env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      const missing = [];
      if (!supabaseUrl) missing.push("SUPABASE_URL or VITE_SUPABASE_URL");
      if (!supabaseKey) missing.push("SUPABASE_ANON_KEY or VITE_SUPABASE_ANON_KEY");

      return new Response(
        `Missing Worker runtime bindings: ${missing.join(", ")}`,
        { status: 503 }
      );
    }

    try {
      const now = new Date().toISOString();
      const query = new URLSearchParams();

      query.set("select", "slug,published_at");
      query.set("status", "eq.published");
      query.set("published_at", `lte.${now}`);
      query.set("order", "published_at.desc");

      const response = await fetch(
        `${supabaseUrl}/rest/v1/articles?${query.toString()}`,
        {
          headers: {
            apikey: supabaseKey,
            Authorization: `Bearer ${supabaseKey}`,
          },
        }
      );

      if (!response.ok) {
        return new Response("Unable to retrieve published articles.", {
          status: 502,
        });
      }

      const articles = await response.json();

      if (!Array.isArray(articles)) {
        return new Response("Invalid article response.", { status: 502 });
      }

      const entries = [
        `  <url>
    <loc>https://pigeontechies.com/</loc>
  </url>`,
        `  <url>
    <loc>https://pigeontechies.com/news</loc>
  </url>`,
      ];

      for (const article of articles) {
        if (!article.slug) continue;

        const articleUrl =
          `https://pigeontechies.com/news/${encodeURIComponent(article.slug)}`;

        const lastmod = article.published_at
          ? new Date(article.published_at).toISOString()
          : null;

        entries.push(`  <url>
    <loc>${escapeXml(articleUrl)}</loc>${lastmod ? `
    <lastmod>${escapeXml(lastmod)}</lastmod>` : ""}
  </url>`);
      }

      const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`;

      return xmlResponse(xml);
    } catch {
      return new Response("Sitemap generation failed.", { status: 500 });
    }
  },
};
