import { useEffect, useState } from "react";
import {
  Shield, Download, Globe, Smartphone, Terminal,
  ExternalLink, CheckCircle2, LoaderCircle, AlertCircle
} from "lucide-react";
import "./security-toolkit.css";

type Release = {
  tag_name: string;
  name: string;
  published_at: string;
  body: string;
  html_url: string;
  assets: {
    name: string;
    browser_download_url: string;
    size: number;
    download_count: number;
    digest?: string | null;
  }[];
};

const API =
  "https://api.github.com/repos/Osule253/pigeon-security-toolkit/releases/latest";

const FALLBACK =
  "https://github.com/Osule253/pigeon-security-toolkit/releases/latest/download/app-release.apk";

function formatSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ReleaseNotes({ body }: { body: string }) {
  const lines = [...new Set(
    body.split("\n").map(line => line.trim()).filter(Boolean)
  )];

  if (!lines.length) {
    return (
      <p className="security-copy">
        View GitHub releases for the latest changes.
      </p>
    );
  }

  return (
    <div className="security-notes-content">
      {lines.map((line, index) => {
        const cleanLine = line
          .replace(/\*\*/g, "")
          .replace(/^#+\s*/, "")
          .replace(/^\s*[-*]\s+/, "");

        const parts = cleanLine.split(/(https?:\/\/[^\s)]+)/g);

        return (
          <p key={`${index}-${cleanLine.slice(0, 20)}`}>
            {parts.map((part, partIndex) =>
              /^https?:\/\//.test(part) ? (
                <a
                  key={partIndex}
                  href={part}
                  target="_blank"
                  rel="noreferrer"
                >
                  {part}
                </a>
              ) : (
                part
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

export default function SecurityToolkit() {
  const [release, setRelease] = useState<Release | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(API)
      .then(response => {
        if (!response.ok) throw new Error("Release unavailable");
        return response.json();
      })
      .then((data: Release) => setRelease(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const apk = release?.assets.find(
    asset => asset.name.toLowerCase() === "app-release.apk"
  );

  const downloadUrl = apk?.browser_download_url || FALLBACK;
  const version = release?.tag_name || "Latest release";

  const releaseDate = release?.published_at
    ? new Date(release.published_at).toLocaleDateString()
    : "See GitHub releases";

  return (
    <div className="security-page">
      <header className="security-nav">
        <a href="/" className="security-brand">
          <span className="security-brand-icon">
            <Shield size={23} />
          </span>
          PIGEON <b>TECHIES</b>
        </a>

        <a
          className="security-source"
          href="https://github.com/Osule253/pigeon-security-toolkit"
          target="_blank"
          rel="noreferrer"
        >
          <Globe size={17} /> SOURCE CODE
        </a>
      </header>

      <main className="security-main">
        <div className="security-label">
          <span /> PIGEON TECHIES / SECURITY DIVISION
        </div>

        <section className="security-hero">
          <div className="security-copy">
            <p className="security-kicker">ANDROID SECURITY UTILITY</p>

            <h1>
              PIGEON<br />
              <span>SECURITY</span><br />
              TOOLKIT.
            </h1>

            <p className="security-description">
              A practical Android toolkit for security learning,
              diagnostics and responsible testing. Built for
              accessible mobile security workflows.
            </p>

            <div className="security-actions">
              <a
                className="security-download"
                href={downloadUrl}
                download
              >
                <Download size={19} /> DOWNLOAD APK
              </a>

              <a
                className="security-source"
                href="https://github.com/Osule253/pigeon-security-toolkit/releases"
                target="_blank"
                rel="noreferrer"
              >
                ALL RELEASES <ExternalLink size={16} />
              </a>
            </div>
          </div>

          <div className="security-emblem">
            <div className="security-emblem-ring">
              <Shield size={76} strokeWidth={1.2} />
              <span>PT</span>
            </div>
            <small>SECURE · LEARN · TEST</small>
          </div>
        </section>

        <section className="security-release">
          <div className="security-section-heading">
            <span>01 / RELEASE INFORMATION</span>
            <span className="security-live">
              <i /> RELEASE TRACKER
            </span>
          </div>

          {loading ? (
            <p className="security-loading">
              <LoaderCircle className="spin" />
              Checking GitHub releases...
            </p>
          ) : (
            <div className="security-release-grid">
              <div>
                <small>VERSION</small>
                <strong>{version}</strong>
              </div>
              <div>
                <small>RELEASE DATE</small>
                <strong>{releaseDate}</strong>
              </div>
              <div>
                <small>APK SIZE</small>
                <strong>{apk ? formatSize(apk.size) : "See releases"}</strong>
              </div>
              <div>
                <small>DOWNLOADS</small>
                <strong>
                  {apk ? apk.download_count.toLocaleString() : "—"}
                </strong>
              </div>
            </div>
          )}

          {error && (
            <p className="security-warning">
              <AlertCircle size={16} />
              Live release information is unavailable. The download button
              uses the latest-release fallback link.
            </p>
          )}

          {apk?.digest && (
            <p className="security-digest">
              SHA-256: <code>{apk.digest.replace("sha256:", "")}</code>
            </p>
          )}
        </section>

        <section className="security-install">
          <div className="security-section-heading">
            <span>02 / INSTALLATION</span>
            <span>ANDROID</span>
          </div>

          <div className="security-steps">
            <article>
              <span>01</span>
              <Smartphone />
              <h3>Download</h3>
              <p>Download the APK to your Android device.</p>
            </article>

            <article>
              <span>02</span>
              <Terminal />
              <h3>Allow installation</h3>
              <p>
                If prompted, allow your browser or file manager to install apps.
              </p>
            </article>

            <article>
              <span>03</span>
              <CheckCircle2 />
              <h3>Install & open</h3>
              <p>
                Open the downloaded APK and follow the Android installation
                prompts.
              </p>
            </article>
          </div>
        </section>

        <section className="security-notice">
          <Shield size={22} />
          <div>
            <h3>RESPONSIBLE USE</h3>
            <p>
              Use security tools only on systems you own or have explicit
              permission to test. You are responsible for complying with
              applicable laws and policies.
            </p>
          </div>
        </section>

        <section className="security-notes">
          <div className="security-section-heading">
            <span>03 / RELEASE NOTES</span>
          </div>

          <ReleaseNotes
            body={release?.body?.trim() || ""}
          />
        </section>
      </main>

      <footer className="security-footer">
        <span>© {new Date().getFullYear()} PIGEON TECHIES</span>
        <a href="/">BACK TO PIGEON TECHIES</a>
      </footer>
    </div>
  );
}
