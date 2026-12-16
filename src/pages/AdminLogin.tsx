import { useState } from "react";
import { supabase, supabaseConfigured } from "../lib/supabase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!supabaseConfigured) {
    return (
      <main style={{maxWidth:500,margin:"80px auto",padding:24,fontFamily:"Arial"}}>
        <h1>PIGEON TECHIES</h1>
        <h2>Administrator configuration missing</h2>
        <p>Cloudflare is missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.</p>
        <p>Add both under Production environment variables, then redeploy.</p>
      </main>
    );
  }

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError("Login failed. Check your credentials.");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("user_id", data.user.id)
      .single();

    if (profile?.role !== "admin") {
      await supabase.auth.signOut();
      setError("You are not authorised to access this dashboard.");
      setLoading(false);
      return;
    }

    window.location.href = "/admin";
  }

  return (
    <main style={{maxWidth: 420, margin: "80px auto", padding: 24}}>
      <h1>PIGEON TECHIES</h1>
      <h2>Administrator Login</h2>
      <form onSubmit={login}>
        <input
          type="email"
          placeholder="Administrator email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{display:"block",width:"100%",padding:14,marginBottom:12}}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{display:"block",width:"100%",padding:14,marginBottom:12}}
        />
        <button disabled={loading} style={{width:"100%",padding:14}}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      {error && <p style={{color:"red"}}>{error}</p>}
    </main>
  );
}
