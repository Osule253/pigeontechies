import { useEffect, useState } from "react";
import {
  Shield, Download, Globe, Smartphone, Terminal,
  ExternalLink, CheckCircle2, LoaderCircle, AlertCircle,
  Bell, X, Wrench
} from "lucide-react";
import "./security-toolkit.css";

// CHANGE TO false WHEN DOWNLOADS ARE RESTORED
const MAINTENANCE_MODE = true;

const NOTIFY_KEY = "pigeon_security_toolkit_notify";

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

function formatSize(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ReleaseNotes({ body }: { body: string }) {
  const lines = [...new Set(
    body.split("\n").map(line => line.trim()).filter(Boolean)
  )];

  if (!lines.length) {
    return <p className="security-copy">
      Release information will be available when downloads reopen.
    </p>;
  }

  return (
    <div className="security-notes-content">
      {lines.map((line, index) => {
        const cleanLine = line
          .replace(/\*\*/g, "")
          .replace(/^#+\s*/, "")
          .replace(/^\s*[-*]\s+/, "");

        return <p key={index}>{cleanLine}</p>;
      })}
    </div>
  );
}

export default function SecurityToolkit() {
  const [release, setRelease] = useState<Release | null>(null);
  const [loading, setLoading] = useState(!MAINTENANCE_MODE);
  const [error, setError] = useState(false);
  const [showNotice, setShowNotice] = useState(true);
  const [notifyMessage, setNotifyMessage] = useState("");

  useEffect(() => {
    if (MAINTENANCE_MODE) return;

    fetch(API)
      .then(response => {
        if (!response.ok) throw new Error("Release unavailable");
        return response.json();
      })
      .then((data: Release) => setRelease(data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));

    // Notify visitors who previously opted in.
    try {
      if (
        localStorage.getItem(NOTIFY_KEY) === "yes" &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        new Notification("Pigeon Security Toolkit is available!", {
          body: "Maintenance is complete. Visit Pigeon Techies to download the toolkit.",
          icon: "/favicon.ico"
        });
        localStorage.removeItem(NOTIFY_KEY);
      }
    } catch {
      // Notifications may be unavailable in some browsers.
    }
  }, []);

  async function enableNotifications() {
    if (!("Notification" in window)) {
      setNotifyMessage(
        "Your browser does not support browser notifications. Please check this page again later."
      );
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission === "granted") {
        localStorage.setItem(NOTIFY_KEY, "yes");
        setNotifyMessage(
          "Notifications enabled! We will check availability when you revisit this page."
        );
      } else {
        setNotifyMessage(
          "Notifications were not enabled. You can enable them in your browser settings."
        );
      }
    } catch {
      setNotifyMessage("Unable to enable notifications on this device.");
    }
  }

  const apk = release?.assets.find(
    asset => asset.name.toLowerCase() === "app-release.apk"
  );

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

        <span className="security-source">
          <Globe size={17} /> SECURITY DIVISION
        </span>
      </header>

      <main className="security-main">
        <div className="security-label">
          <span /> PIGEON TECHIES / SECURITY DIVISION
        </div>

        {MAINTENANCE_MODE && (
          <section className="security-maintenance-banner">
            <Wrench size={23} />
            <div>
              <strong>DOWNLOADS TEMPORARILY UNAVAILABLE</strong>
              <p>
                Pigeon Security Toolkit is currently undergoing maintenance.
                Downloads will resume once the work is complete.
              </p>
            </div>
          </section>
        )}

        <section className="security-hero">
          <div className="security-copy">
            <p className="security-kicker">
              ANDROID SECURITY UTILITY
            </p>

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
              {MAINTENANCE_MODE ? (
                <button className="security-download security-disabled" disabled>
                  <Download size={19} /> DOWNLOAD UNAVAILABLE
                </button>
              ) : (
                <a
                  className="security-download"
                  href={apk?.browser_download_url ||
                    "https://github.com/Osule253/pigeon-security-toolkit/releases/latest/download/app-release.apk"}
                  download
                >
                  <Download size={19} /> DOWNLOAD APK
                </a>
              )}

              {MAINTENANCE_MODE ? (
                <span className="security-source security-disabled">
                  <AlertCircle size={16} /> RELEASES TEMPORARILY PAUSED
                </span>
              ) : (
                <a
                  className="security-source"
                  href="https://github.com/Osule253/pigeon-security-toolkit/releases"
                  target="_blank"
                  rel="noreferrer"
                >
                  ALL RELEASES <ExternalLink size={16} />
                </a>
              )}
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
              <i /> {MAINTENANCE_MODE ? "MAINTENANCE MODE" : "RELEASE TRACKER"}
            </span>
          </div>

          {MAINTENANCE_MODE ? (
            <div className="security-maintenance-status">
              <Wrench size={25} />
              <div>
                <strong>Toolkit under maintenance</strong>
                <p>
                  Release information and downloads will be restored
                  when maintenance is complete.
                </p>
              </div>
            </div>
          ) : loading ? (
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
                <strong>{apk ? apk.download_count.toLocaleString() : "—"}</strong>
              </div>
            </div>
          )}

          {!MAINTENANCE_MODE && error && (
            <p className="security-warning">
              <AlertCircle size={16} />
              Live release information is unavailable.
            </p>
          )}

          {!MAINTENANCE_MODE && apk?.digest && (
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

          {MAINTENANCE_MODE ? (
            <p className="security-copy">
              Installation instructions will be available again when
              Pigeon Security Toolkit downloads reopen.
            </p>
          ) : (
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
                <p>Allow your browser or file manager to install apps if prompted.</p>
              </article>
              <article>
                <span>03</span>
                <CheckCircle2 />
                <h3>Install & open</h3>
                <p>Open the downloaded APK and follow Android installation prompts.</p>
              </article>
            </div>
          )}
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

        {!MAINTENANCE_MODE && (
          <section className="security-notes">
            <div className="security-section-heading">
              <span>03 / RELEASE NOTES</span>
            </div>
            <ReleaseNotes body={release?.body?.trim() || ""} />
          </section>
        )}
      </main>

      <footer className="security-footer">
        <span>© {new Date().getFullYear()} PIGEON TECHIES</span>
        <a href="/">BACK TO PIGEON TECHIES</a>
      </footer>

      {MAINTENANCE_MODE && showNotice && (
        <div className="security-modal-backdrop" role="presentation">
          <section
            className="security-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="maintenance-title"
          >
            <button
              className="security-modal-close"
              onClick={() => setShowNotice(false)}
              aria-label="Close notification"
            >
              <X size={20} />
            </button>

            <div className="security-modal-icon">
              <Wrench size={34} />
            </div>

            <p className="security-kicker">PIGEON TECHIES NOTICE</p>

            <h2 id="maintenance-title">
              Toolkit Under <span>Maintenance</span>
            </h2>

            <p>
              Pigeon Security Toolkit is temporarily unavailable for download
              as we carry out maintenance and improvements.
            </p>

            <p>
              We appreciate your patience. Enable browser notifications
              to receive an availability alert when you revisit after
              downloads have been restored.
            </p>

            <button
              className="security-notify-button"
              onClick={enableNotifications}
            >
              <Bell size={19} /> ACCEPT NOTIFICATIONS
            </button>

            {notifyMessage && (
              <p className="security-notify-message" role="status">
                {notifyMessage}
              </p>
            )}

            <button
              className="security-dismiss"
              onClick={() => setShowNotice(false)}
            >
              CONTINUE TO WEBSITE
            </button>

            <small>© PIGEON TECHIES · SECURE · LEARN · TEST</small>
          </section>
        </div>
      )}
    </div>
  );
}
