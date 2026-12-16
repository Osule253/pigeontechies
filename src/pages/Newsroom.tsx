import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { ArrowLeft, Calendar, Newspaper, RefreshCw } from "lucide-react";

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

export default function Newsroom() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadArticles() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("articles")
      .select("id,title,slug,excerpt,content,cover_image,category,published_at")
      .eq("status", "published")
      .not("published_at", "is", null)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false });

    if (error) {
      setError("Unable to load articles. Please try again.");
    } else {
      setArticles(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadArticles();
  }, []);

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080b10",
      color: "#f5f5f5",
      fontFamily: "Arial, sans-serif",
      padding: "30px 6%",
    }}>
      <a href="/" style={{color:"#b6f36b",textDecoration:"none"}}>
        <ArrowLeft size={16} style={{verticalAlign:"middle"}} /> Back to Pigeon Techies
      </a>

      <header style={{padding:"65px 0 35px",borderBottom:"1px solid #26303a"}}>
        <p style={{color:"#b6f36b",letterSpacing:3,fontSize:12}}>
          PIGEON TECHIES / MEDIA
        </p>
        <h1 style={{fontSize:"clamp(40px,8vw,76px)",margin:"12px 0"}}>
          THE NEWSROOM<span style={{color:"#b6f36b"}}>.</span>
        </h1>
        <p style={{color:"#a5aab3",maxWidth:600,lineHeight:1.7}}>
          Technology, cybersecurity, innovation, digital business and updates
          from Pigeon Techies.
        </p>
      </header>

      <section style={{padding:"35px 0"}}>
        <h2 style={{display:"flex",alignItems:"center",gap:10}}>
          <Newspaper color="#b6f36b" /> Latest stories
        </h2>

        {loading && <p>Loading newsroom...</p>}

        {error && (
          <div>
            <p>{error}</p>
            <button onClick={loadArticles}>
              <RefreshCw size={15} /> Retry
            </button>
          </div>
        )}

        {!loading && !error && articles.length === 0 && (
          <p style={{color:"#a5aab3",padding:"35px 0"}}>
            No stories published yet. Check back soon.
          </p>
        )}

        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",
          gap:25,
          marginTop:25
        }}>
          {articles.map(article => (
            <article key={article.id} style={{
              background:"#111821",
              border:"1px solid #26303a",
              borderRadius:12,
              overflow:"hidden"
            }}>
              {article.cover_image && (
                <img
                  src={article.cover_image}
                  alt={article.title}
                  style={{width:"100%",height:260,objectFit:"contain",display:"block",background:"#080b10"}}
                />
              )}

              <div style={{padding:22}}>
                <p style={{color:"#b6f36b",fontSize:12,letterSpacing:2}}>
                  {article.category.toUpperCase()}
                </p>

                <h3 style={{fontSize:23,lineHeight:1.3}}>
                  {article.title}
                </h3>

                <p style={{color:"#a5aab3",lineHeight:1.7}}>
                  {article.excerpt || article.content.slice(0,180)}
                </p>

                <p style={{color:"#858d99",fontSize:12}}>
                  <Calendar size={13} style={{verticalAlign:"middle"}} />
                  {" "}
                  {article.published_at
                    ? new Date(article.published_at).toLocaleDateString()
                    : ""}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer style={{
        borderTop:"1px solid #26303a",
        padding:"25px 0",
        color:"#858d99",
        fontSize:12
      }}>
        © {new Date().getFullYear()} PIGEON TECHIES. ALL RIGHTS RESERVED.
      </footer>
    </main>
  );
}
