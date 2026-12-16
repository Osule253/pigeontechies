import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronUp,
  Copy,
  Newspaper,
  RefreshCw,
  Search,
  Share2,
} from "lucide-react";

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image: string | null;
  category: string;
  published_at: string | null;
};

const SITE = "https://pigeontechies.com";

const buttonStyle: React.CSSProperties = {
  border: "1px solid #354252",
  background: "#17212c",
  color: "#f5f5f5",
  padding: "10px 15px",
  borderRadius: 7,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  textDecoration: "none",
  fontSize: 13,
};

function formatDate(date: string | null) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function updateMeta(name: string, content: string, property = false) {
  const attribute = property ? "property" : "name";
  let element = document.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${name}"]`
  );

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.content = content;
}

function updateSEO(article: Article | null, detail: boolean) {
  const title = detail && article
    ? `${article.title} | Pigeon Techies Newsroom`
    : "Newsroom | Pigeon Techies";

  const description = detail && article
    ? (article.excerpt || article.content.slice(0, 155))
    : "Read the latest technology, cybersecurity, innovation and digital business stories from Pigeon Techies.";

  const url = detail && article
    ? `${SITE}/news/${encodeURIComponent(article.slug)}`
    : `${SITE}/news`;

  const image = article?.cover_image || `${SITE}/logo.png`;

  document.title = title;

  updateMeta("description", description);
  updateMeta("og:type", detail ? "article" : "website", true);
  updateMeta("og:title", title, true);
  updateMeta("og:description", description, true);
  updateMeta("og:url", url, true);
  updateMeta("og:image", image, true);
  updateMeta("twitter:card", "summary_large_image");
  updateMeta("twitter:title", title);
  updateMeta("twitter:description", description);
  updateMeta("twitter:image", image);

  let canonical = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]'
  );

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }

  canonical.href = url;

  const oldSchema = document.getElementById("newsroom-article-schema");
  if (oldSchema) oldSchema.remove();

  if (detail && article) {
    const schema = document.createElement("script");
    schema.id = "newsroom-article-schema";
    schema.type = "application/ld+json";
    schema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: article.title,
      description,
      image: image,
      datePublished: article.published_at,
      author: {
        "@type": "Organization",
        name: "Pigeon Techies",
      },
      publisher: {
        "@type": "Organization",
        name: "Pigeon Techies",
        logo: {
          "@type": "ImageObject",
          url: `${SITE}/logo.png`,
        },
      },
      mainEntityOfPage: url,
    });

    document.head.appendChild(schema);
  }
}

export default function Newsroom() {
  const path = window.location.pathname;
  const detailSlug = path.startsWith("/news/")
    ? decodeURIComponent(path.slice("/news/".length).replace(/\/$/, ""))
    : "";

  const detail = Boolean(detailSlug);

  const [articles, setArticles] = useState<Article[]>([]);
  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      if (detail) {
        const { data, error: queryError } = await supabase
          .from("articles")
          .select("id,title,slug,excerpt,content,cover_image,category,published_at")
          .eq("slug", detailSlug)
          .eq("status", "published")
          .not("published_at", "is", null)
          .lte("published_at", new Date().toISOString())
          .maybeSingle();

        if (!active) return;

        if (queryError || !data) {
          setArticle(null);
          setError("This story could not be found or is no longer available.");
          setLoading(false);
          return;
        }

        const selected = data as Article;
        setArticle(selected);

        const { data: relatedData } = await supabase
          .from("articles")
          .select("id,title,slug,excerpt,content,cover_image,category,published_at")
          .eq("status", "published")
          .eq("category", selected.category)
          .neq("id", selected.id)
          .not("published_at", "is", null)
          .lte("published_at", new Date().toISOString())
          .order("published_at", { ascending: false })
          .limit(3);

        if (active) {
          setRelated((relatedData || []) as Article[]);
          setLoading(false);
        }
      } else {
        const { data, error: queryError } = await supabase
          .from("articles")
          .select("id,title,slug,excerpt,content,cover_image,category,published_at")
          .eq("status", "published")
          .not("published_at", "is", null)
          .lte("published_at", new Date().toISOString())
          .order("published_at", { ascending: false });

        if (!active) return;

        if (queryError) {
          setError("Unable to load articles. Please try again.");
        } else {
          setArticles((data || []) as Article[]);
        }

        setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [detail, detailSlug]);

  useEffect(() => {
    updateSEO(article, detail);
  }, [article, detail]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(articles.map(a => a.category).filter(Boolean)))],
    [articles]
  );

  const filteredArticles = useMemo(() => {
    const term = search.trim().toLowerCase();

    return articles.filter(item => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSearch =
        !term ||
        item.title.toLowerCase().includes(term) ||
        (item.excerpt || "").toLowerCase().includes(term) ||
        item.content.toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [articles, category, search]);

  async function copyLink(slug?: string) {
    const url = slug
      ? `${SITE}/news/${encodeURIComponent(slug)}`
      : window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  function share(platform: "whatsapp" | "facebook" | "x") {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(article?.title || "Pigeon Techies Newsroom");

    const links = {
      whatsapp: `https://wa.me/?text=${title}%20${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      x: `https://twitter.com/intent/tweet?text=${title}&url=${url}`,
    };

    window.open(links[platform], "_blank", "noopener,noreferrer");
  }

  function toggleExpanded(id: string) {
    setExpanded(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  }

  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: "#080b10",
    color: "#f5f5f5",
    fontFamily: "Arial, sans-serif",
    padding: "30px 6%",
  };

  function ArticleCard({ item }: { item: Article }) {
    const isExpanded = expanded.includes(item.id);

    return (
      <article style={{
        background: "#111821",
        border: "1px solid #26303a",
        borderRadius: 12,
        overflow: "hidden",
      }}>
        {item.cover_image && (
          <a href={`/news/${encodeURIComponent(item.slug)}`}>
            <img
              src={item.cover_image}
              alt={item.title}
              loading="lazy"
              style={{
                width: "100%",
                height: 260,
                objectFit: "contain",
                display: "block",
                background: "#080b10",
              }}
            />
          </a>
        )}

        <div style={{ padding: 22 }}>
          <p style={{ color: "#b6f36b", fontSize: 12, letterSpacing: 2 }}>
            {item.category.toUpperCase()}
          </p>

          <h2 style={{ fontSize: 23, lineHeight: 1.3 }}>
            <a
              href={`/news/${encodeURIComponent(item.slug)}`}
              style={{ color: "#f5f5f5", textDecoration: "none" }}
            >
              {item.title}
            </a>
          </h2>

          <p style={{ color: "#a5aab3", lineHeight: 1.7 }}>
            {item.excerpt || item.content.slice(0, 180)}
          </p>

          {isExpanded && (
            <div style={{
              color: "#c5cbd3",
              lineHeight: 1.8,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}>
              {item.content}
            </div>
          )}

          <p style={{ color: "#858d99", fontSize: 12 }}>
            <Calendar size={13} style={{ verticalAlign: "middle" }} />
            {" "}{formatDate(item.published_at)}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            <button
              style={buttonStyle}
              onClick={() => toggleExpanded(item.id)}
            >
              {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {isExpanded ? "Show less" : "Quick preview"}
            </button>

            <a
              href={`/news/${encodeURIComponent(item.slug)}`}
              style={buttonStyle}
            >
              READ FULL STORY
            </a>

            <button style={buttonStyle} onClick={() => copyLink(item.slug)}>
              <Copy size={14} /> Copy link
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <main style={pageStyle}>
      <a href="/" style={{
        color: "#b6f36b",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
      }}>
        <ArrowLeft size={16} /> Back to Pigeon Techies
      </a>

      <header style={{
        padding: "55px 0 35px",
        borderBottom: "1px solid #26303a",
      }}>
        <p style={{ color: "#b6f36b", letterSpacing: 3, fontSize: 12 }}>
          PIGEON TECHIES / MEDIA
        </p>

        <h1 style={{
          fontSize: "clamp(38px,8vw,72px)",
          margin: "12px 0",
          overflowWrap: "anywhere",
        }}>
          {detail ? "THE STORY" : "THE NEWSROOM"}
          <span style={{ color: "#b6f36b" }}>.</span>
        </h1>

        <p style={{ color: "#a5aab3", maxWidth: 650, lineHeight: 1.7 }}>
          Technology, cybersecurity, innovation, digital business and updates
          from Pigeon Techies.
        </p>
      </header>

      {loading && <p style={{ padding: 30 }}>Loading newsroom...</p>}

      {!loading && error && (
        <section style={{ padding: "35px 0" }}>
          <p style={{ color: "#f5a3a3" }}>{error}</p>
          <button style={buttonStyle} onClick={() => window.location.reload()}>
            <RefreshCw size={15} /> Retry
          </button>
          {detail && (
            <p><a href="/news" style={{ color: "#b6f36b" }}>Return to all stories</a></p>
          )}
        </section>
      )}

      {!loading && !error && !detail && (
        <section style={{ padding: "35px 0" }}>
          <h2 style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Newspaper color="#b6f36b" /> Latest stories
          </h2>

          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            margin: "22px 0",
          }}>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#111821",
              border: "1px solid #26303a",
              borderRadius: 8,
              padding: "0 12px",
              flex: "1 1 220px",
            }}>
              <Search size={17} color="#a5aab3" />
              <input
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search stories..."
                aria-label="Search stories"
                style={{
                  width: "100%",
                  minWidth: 0,
                  padding: "13px 0",
                  background: "transparent",
                  color: "#fff",
                  border: 0,
                  outline: "none",
                }}
              />
            </div>

            <select
              value={category}
              onChange={event => setCategory(event.target.value)}
              aria-label="Filter by category"
              style={{
                flex: "0 1 210px",
                minWidth: 150,
                padding: 12,
                borderRadius: 8,
                border: "1px solid #26303a",
                background: "#111821",
                color: "#fff",
              }}
            >
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <p style={{ color: "#858d99", fontSize: 13 }}>
            {filteredArticles.length} {filteredArticles.length === 1 ? "story" : "stories"} found
          </p>

          {articles.length === 0 && (
            <p style={{ color: "#a5aab3", padding: "25px 0" }}>
              No stories published yet. Check back soon.
            </p>
          )}

          {articles.length > 0 && filteredArticles.length === 0 && (
            <p style={{ color: "#a5aab3", padding: "25px 0" }}>
              No stories match your search. Try another keyword or category.
            </p>
          )}

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))",
            gap: 25,
            marginTop: 25,
          }}>
            {filteredArticles.map(item => (
              <ArticleCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}

      {!loading && !error && detail && article && (
        <article style={{ maxWidth: 900, margin: "35px auto" }}>
          <p style={{ color: "#b6f36b", fontSize: 12, letterSpacing: 2 }}>
            {article.category.toUpperCase()}
          </p>

          <h2 style={{
            fontSize: "clamp(30px,6vw,54px)",
            lineHeight: 1.15,
            overflowWrap: "anywhere",
          }}>
            {article.title}
          </h2>

          <p style={{ color: "#858d99", fontSize: 13 }}>
            <Calendar size={14} style={{ verticalAlign: "middle" }} />
            {" "}{formatDate(article.published_at)}
          </p>

          {article.cover_image && (
            <img
              src={article.cover_image}
              alt={article.title}
              style={{
                width: "100%",
                maxHeight: 520,
                objectFit: "contain",
                background: "#111821",
                borderRadius: 12,
                margin: "20px 0",
              }}
            />
          )}

          {article.excerpt && (
            <p style={{
              color: "#c5cbd3",
              fontSize: 19,
              lineHeight: 1.7,
              fontWeight: 600,
            }}>
              {article.excerpt}
            </p>
          )}

          <div style={{
            color: "#d1d5db",
            fontSize: 17,
            lineHeight: 1.9,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            marginTop: 25,
          }}>
            {article.content}
          </div>

          <div style={{
            borderTop: "1px solid #26303a",
            borderBottom: "1px solid #26303a",
            padding: "22px 0",
            margin: "35px 0",
          }}>
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Share2 size={18} color="#b6f36b" /> Share this story
            </h3>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              <button style={buttonStyle} onClick={() => share("whatsapp")}>
                WhatsApp
              </button>
              <button style={buttonStyle} onClick={() => share("facebook")}>
                Facebook
              </button>
              <button style={buttonStyle} onClick={() => share("x")}>
                X
              </button>
              <button style={buttonStyle} onClick={() => copyLink()}>
                <Copy size={14} /> {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
          </div>

          {related.length > 0 && (
            <section>
              <h2>Related stories</h2>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))",
                gap: 18,
              }}>
                {related.map(item => (
                  <a
                    key={item.id}
                    href={`/news/${encodeURIComponent(item.slug)}`}
                    style={{
                      color: "#f5f5f5",
                      background: "#111821",
                      border: "1px solid #26303a",
                      borderRadius: 10,
                      padding: 18,
                      textDecoration: "none",
                    }}
                  >
                    <p style={{ color: "#b6f36b", fontSize: 11 }}>
                      {item.category.toUpperCase()}
                    </p>
                    <strong>{item.title}</strong>
                    <p style={{ color: "#a5aab3", lineHeight: 1.6, fontSize: 13 }}>
                      {item.excerpt || item.content.slice(0, 110)}
                    </p>
                    <span style={{ color: "#b6f36b", fontSize: 12 }}>
                      READ STORY →
                    </span>
                  </a>
                ))}
              </div>
            </section>
          )}

          <p style={{ marginTop: 35 }}>
            <a href="/news" style={{ color: "#b6f36b" }}>
              <ArrowLeft size={14} style={{ verticalAlign: "middle" }} /> Back to all stories
            </a>
          </p>
        </article>
      )}

      <footer style={{
        borderTop: "1px solid #26303a",
        padding: "25px 0",
        color: "#858d99",
        fontSize: 12,
        marginTop: 35,
      }}>
        © {new Date().getFullYear()} PIGEON TECHIES. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
