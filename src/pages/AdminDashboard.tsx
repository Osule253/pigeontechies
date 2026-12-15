import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Article = {
  id: string;
  title: string;
  status: string;
  created_at: string;
};

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Technology");
  const [coverImage, setCoverImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function loadArticles() {
    const { data, error } = await supabase
      .from("articles")
      .select("id,title,status,created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setArticles(data || []);
  }

  useEffect(() => {
    async function checkAccess() {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        window.location.replace("/admin/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("user_id", user.id)
        .single();

      if (profile?.role !== "admin") {
        await supabase.auth.signOut();
        window.location.replace("/admin/login");
        return;
      }

      await loadArticles();
      setLoading(false);
    }

    checkAccess();
  }, []);

  async function uploadImage(file: File) {
    setUploading(true);
    setMessage("");

    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("newsroom-media")
      .upload(path, file, { upsert: false });

    if (error) {
      setMessage("Image upload failed: " + error.message);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage
      .from("newsroom-media")
      .getPublicUrl(path);

    setCoverImage(data.publicUrl);
    setMessage("Cover image uploaded successfully.");
    setUploading(false);
  }

  async function createArticle(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return window.location.replace("/admin/login");

    const slug = `${title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${Date.now()}`;

    const { error } = await supabase.from("articles").insert({
      title,
      slug,
      excerpt,
      content,
      category,
      cover_image: coverImage || null,
      author_id: user.id,
      status: "draft"
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setTitle("");
    setExcerpt("");
    setContent("");
    setCoverImage("");
    setMessage("Article saved as draft.");
    await loadArticles();
  }

  async function changeStatus(article: Article) {
    const publishing = article.status !== "published";

    const { error } = await supabase
      .from("articles")
      .update({
        status: publishing ? "published" : "draft",
        published_at: publishing ? new Date().toISOString() : null
      })
      .eq("id", article.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(publishing ? "Article published." : "Article unpublished.");
    await loadArticles();
  }

  async function deleteArticle(id: string) {
    if (!window.confirm("Permanently delete this article?")) return;

    const { error } = await supabase
      .from("articles")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Article deleted.");
    await loadArticles();
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.replace("/admin/login");
  }

  if (loading) return <main style={{padding:30}}>Verifying administrator access...</main>;

  return (
    <main style={{maxWidth:1000, margin:"auto", padding:24, fontFamily:"Arial"}}>
      <header style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
        <div>
          <h1>PIGEON TECHIES</h1>
          <p>NEWSROOM ADMINISTRATION</p>
        </div>
        <button onClick={logout}>Sign out</button>
      </header>

      <hr />

      <h2>Create article</h2>

      <form onSubmit={createArticle}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Article headline"
          required
          style={{display:"block",width:"100%",padding:14,marginBottom:12,boxSizing:"border-box"}}
        />

        <input
          value={excerpt}
          onChange={e => setExcerpt(e.target.value)}
          placeholder="Short article summary"
          style={{display:"block",width:"100%",padding:14,marginBottom:12,boxSizing:"border-box"}}
        />

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          style={{display:"block",width:"100%",padding:14,marginBottom:12}}
        >
          <option>Technology</option>
          <option>Cybersecurity</option>
          <option>Business</option>
          <option>Innovation</option>
          <option>Company News</option>
          <option>Advertisements</option>
        </select>

        <label style={{display:"block",marginBottom:12}}>
          Cover photograph (JPG, PNG or WEBP; maximum 5 MB)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={e => {
              const file = e.target.files?.[0];
              if (!file) return;

              if (file.size > 5 * 1024 * 1024) {
                setMessage("Image must be 5 MB or smaller.");
                e.target.value = "";
                return;
              }

              void uploadImage(file);
            }}
            style={{display:"block",width:"100%",padding:12}}
          />
        </label>

        {uploading && <p>Uploading cover image...</p>}

        {coverImage && (
          <img
            src={coverImage}
            alt="Article cover preview"
            style={{width:"100%",maxWidth:400,borderRadius:10,marginBottom:16}}
          />
        )}

        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Write your article..."
          required
          rows={10}
          style={{display:"block",width:"100%",padding:14,marginBottom:12,boxSizing:"border-box"}}
        />

        <button type="submit" style={{padding:"12px 24px"}}>
          Save draft
        </button>
      </form>

      {message && <p>{message}</p>}

      <hr />

      <h2>Manage articles ({articles.length})</h2>

      {articles.map(article => (
        <article key={article.id} style={{padding:16,borderBottom:"1px solid #ddd"}}>
          <strong>{article.title}</strong>
          <p>Status: {article.status}</p>
          <small>{new Date(article.created_at).toLocaleString()}</small>
          <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:12}}>
            <button onClick={() => changeStatus(article)}>
              {article.status === "published" ? "Unpublish" : "Publish"}
            </button>
            <button onClick={() => deleteArticle(article.id)}>
              Delete
            </button>
          </div>
        </article>
      ))}
    </main>
  );
}
