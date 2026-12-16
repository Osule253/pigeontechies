import { useState, type FormEvent, type ChangeEvent } from "react";
import { supabase } from "../lib/supabase";

const packages = [
  { days: 10, price: 100 },
  { days: 20, price: 200 },
  { days: 30, price: 300 },
  { days: 50, price: 500 },
  { days: 100, price: 1000 },
];

export default function Advertise() {
  const [advertiser, setAdvertiser] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [mpesaCode, setMpesaCode] = useState("");
  const [duration, setDuration] = useState(20);
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const selectedPackage = packages.find(p => p.days === duration)!;

  function handleImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Use JPG, PNG or WEBP.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setMessage("");
  }

  async function submitAdvert(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!image) {
      setMessage("Please select an advertisement image.");
      return;
    }

    let destination: string | null = null;

    if (targetUrl.trim()) {
      try {
        const parsed = new URL(targetUrl.trim());
        if (!["http:", "https:"].includes(parsed.protocol)) {
          throw new Error("Invalid URL");
        }
        destination = parsed.toString();
      } catch {
        setMessage("Enter a valid HTTP or HTTPS destination URL.");
        return;
      }
    }

    if (!/^[A-Za-z0-9]{6,20}$/.test(mpesaCode.trim())) {
      setMessage("Enter a valid M-Pesa transaction code.");
      return;
    }

    setLoading(true);

    let imagePath = "";
    let stage = "image upload";

    try {
      const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
      imagePath = `ads/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("newsroom-media")
        .upload(imagePath, image, {
          contentType: image.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      stage = "database submission";

      const { data } = supabase.storage
        .from("newsroom-media")
        .getPublicUrl(imagePath);

      const { error: insertError } = await supabase
        .from("advertisements")
        .insert({
          title: title.trim(),
          description: description.trim(),
          image_url: data.publicUrl,
          target_url: destination,
          advertiser: advertiser.trim(),
          contact_phone: phone.trim(),
          contact_email: email.trim() || null,
          duration_days: duration,
          mpesa_code: mpesaCode.trim().toUpperCase(),
          payment_status: "pending",
          status: "draft",
        });

      if (insertError) throw insertError;

      setMessage("Advertisement submitted successfully. Payment verification is pending. We will review it within 24 hours.");
      setAdvertiser("");
      setTitle("");
      setDescription("");
      setPhone("");
      setEmail("");
      setTargetUrl("");
      setMpesaCode("");
      setDuration(20);
      setImage(null);
      e.currentTarget.reset();
    } catch (error) {
      if (imagePath) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from("newsroom-media")
            .remove([imagePath]);

          if (cleanupError) {
            console.warn("Advertisement image cleanup failed:", cleanupError.message);
          }
        } catch (cleanupError) {
          console.warn("Advertisement image cleanup failed:", cleanupError);
        }
      }

      let detail = "Unknown error";
      if (error && typeof error === "object") {
        const e = error as Record<string, unknown>;
        detail = String(e.message || e.error || JSON.stringify(error));
      } else if (error) {
        detail = String(error);
      }
      setMessage(`Submission failed during ${stage}: ${detail}`);
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "13px",
    marginTop: "7px",
    border: "1px solid #34404d",
    borderRadius: "8px",
    background: "#111821",
    color: "#ffffff",
    boxSizing: "border-box" as const,
    fontSize: "15px",
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#080b10",
      color: "#ffffff",
      padding: "35px 18px",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ maxWidth: "720px", margin: "auto" }}>
        <a href="/news" style={{ color: "#b6f36b", textDecoration: "none" }}>
          ← Back to Newsroom
        </a>

        <header style={{ margin: "35px 0 25px" }}>
          <p style={{ color: "#b6f36b", letterSpacing: "3px" }}>
            PIGEON TECHIES / ADVERTISING
          </p>
          <h1 style={{ fontSize: "clamp(30px, 7vw, 48px)" }}>
            ADVERTISE WITH US.
          </h1>
          <p style={{ color: "#aab3bf", lineHeight: 1.7 }}>
            Promote your business, product, service or event through Pigeon Techies Newsroom.
          </p>
        </header>

        <section style={{
          background: "#111821",
          border: "1px solid #26303a",
          borderRadius: "14px",
          padding: "20px",
          marginBottom: "25px",
        }}>
          <h2 style={{ color: "#b6f36b", marginTop: 0 }}>Advertising packages</h2>
          {packages.map(p => (
            <div key={p.days} style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "11px 0",
              borderBottom: "1px solid #26303a",
            }}>
              <span>{p.days} days</span>
              <strong>KSh {p.price.toLocaleString("en-KE")}</strong>
            </div>
          ))}
          <p style={{ color: "#aab3bf", fontSize: "13px" }}>
            Advertising rate: KSh 10 per day.
          </p>
        </section>

        <form onSubmit={submitAdvert} style={{
          display: "grid",
          gap: "18px",
          background: "#111821",
          border: "1px solid #26303a",
          borderRadius: "14px",
          padding: "22px",
        }}>
          <h2 style={{ margin: 0 }}>Submit your advertisement</h2>

          <label>
            Business / Advertiser name *
            <input required value={advertiser}
              onChange={e => setAdvertiser(e.target.value)} style={inputStyle} />
          </label>

          <label>
            Advertisement title *
            <input required value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={120} style={inputStyle} />
          </label>

          <label>
            Advertisement description *
            <textarea required value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4} maxLength={1000} style={inputStyle} />
          </label>

          <label>
            Advertisement image * (JPG, PNG or WEBP; maximum 5 MB)
            <input required type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImage} style={inputStyle} />
          </label>

          <label>
            Contact phone number *
            <input required type="tel" value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="07XXXXXXXX" style={inputStyle} />
          </label>

          <label>
            Email address (optional)
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="business@example.com" style={inputStyle} />
          </label>

          <label>
            Destination URL (optional)
            <input type="url" value={targetUrl}
              onChange={e => setTargetUrl(e.target.value)}
              placeholder="https://yourwebsite.com" style={inputStyle} />
          </label>

          <label>
            Advertising duration *
            <select value={duration}
              onChange={e => setDuration(Number(e.target.value))}
              style={inputStyle}>
              {packages.map(p => (
                <option key={p.days} value={p.days}>
                  {p.days} days — KSh {p.price.toLocaleString("en-KE")}
                </option>
              ))}
            </select>
          </label>

          <section style={{
            padding: "17px",
            background: "#080b10",
            borderRadius: "9px",
            lineHeight: 1.8,
          }}>
            <h3 style={{ color: "#b6f36b", marginTop: 0 }}>M-Pesa payment</h3>
            <p>Pay <strong>KSh {selectedPackage.price.toLocaleString("en-KE")}</strong> to:</p>
            <p style={{ fontSize: "22px", fontWeight: "bold" }}>0741218948</p>
            <p style={{ color: "#aab3bf", fontSize: "13px" }}>
              Enter the M-Pesa transaction code below after making payment.
              For payment enquiries, contact 0741218948.
            </p>
          </section>

          <label>
            M-Pesa transaction code *
            <input required value={mpesaCode}
              onChange={e => setMpesaCode(e.target.value.toUpperCase())}
              placeholder="e.g. QWE123ABC" maxLength={20} style={inputStyle} />
          </label>

          {message && (
            <p role="status" style={{
              padding: "13px",
              borderRadius: "8px",
              background: "#080b10",
              color: message.startsWith("Advertisement submitted")
                ? "#b6f36b" : "#ff9999",
              overflowWrap: "anywhere",
            }}>
              {message}
            </p>
          )}

          <button disabled={loading} type="submit" style={{
            padding: "16px",
            border: 0,
            borderRadius: "8px",
            background: "#b6f36b",
            color: "#080b10",
            fontWeight: "bold",
            fontSize: "15px",
            cursor: loading ? "wait" : "pointer",
          }}>
            {loading ? "SUBMITTING..." : "SUBMIT ADVERTISEMENT"}
          </button>

          <p style={{ color: "#aab3bf", fontSize: "12px", lineHeight: 1.6 }}>
            Submission does not automatically activate your advertisement.
            Payment is manually verified within 24 hours. Your advert appears
            on Newsroom only after approval.
          </p>
        </form>

        <footer style={{
          color: "#858d99",
          textAlign: "center",
          padding: "30px 0",
          fontSize: "12px",
        }}>
          © {new Date().getFullYear()} PIGEON TECHIES
        </footer>
      </div>
    </main>
  );
}
