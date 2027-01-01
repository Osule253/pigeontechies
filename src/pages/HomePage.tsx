import {
  ArrowUpRight, Code2, ShieldCheck, Smartphone,
  Globe, Mail, MessageCircle, Menu, X, ChevronRight
} from "lucide-react";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faYoutube, faTiktok, faInstagram,
  faRedditAlien, faXTwitter
} from "@fortawesome/free-brands-svg-icons";
import logo from "../assets/logo.png";
import founder from "../assets/founder.jpg";

const projects = [
  {
    number: "01",
    name: "Pigeon Security Toolkit",
    description: "Android security, privacy and device auditing tools.",
    category: "ANDROID APPLICATION",
    icon: ShieldCheck,
    link: "/security-toolkit"
  },
  {
    number: "02",
    name: "Pigeon Techies Newsroom",
    description: "Technology, business and community-focused reporting.",
    category: "DIGITAL MEDIA",
    icon: Globe,
    link: "/news"
  },
  {
    number: "03",
    name: "Digital Skills Training",
    description: "Practical digital skills and technology education.",
    category: "EDUCATION",
    icon: Smartphone,
    link: "/training"
  },
  {
    number: "04",
    name: "Pigeon Screen Recorder",
    description: "A screen recording solution for capturing and sharing screen activity.",
    category: "ANDROID APPLICATION",
    icon: Smartphone,
    link: "#contact"
  }
];

const services = [
  ["01", "Web Development", "Modern websites and digital platforms."],
  ["02", "Android Applications", "Useful mobile applications and tools."],
  ["03", "Cybersecurity", "Security awareness and digital protection."],
  ["04", "AI Automation", "Smarter workflows through automation."],
  ["05", "Digital Training", "Practical technology skills development."],
  ["06", "Digital Media", "Technology content and online publishing."]
];

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="pt-home">
      <header className="pt-header">
        <a href="/" className="pt-brand">
          <img src={logo} alt="Pigeon Techies" />
          <span>PIGEON <b>TECHIES</b></span>
        </a>

        <nav className={menuOpen ? "pt-nav open" : "pt-nav"}>
          <a href="#home" onClick={closeMenu}>Home</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a href="#services" onClick={closeMenu}>Services</a>
          <a href="#projects" onClick={closeMenu}>Projects</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
        </nav>

        <a className="pt-header-cta" href="#contact">
          LET'S TALK <ArrowUpRight size={16} />
        </a>

        <button className="pt-menu" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <section className="pt-hero" id="home">
        <div className="pt-hero-copy">
          <div className="pt-eyebrow"><span /> INNOVATION. TECHNOLOGY. IMPACT.</div>
          <h1>BUILDING<br />THE <span>FUTURE</span><br />DIGITALLY.</h1>
          <p>
            We build digital solutions that solve problems, empower
            people and move businesses forward.
          </p>
          <div className="pt-actions">
            <a className="pt-primary" href="#projects">EXPLORE OUR WORK <ArrowUpRight size={17} /></a>
            <a className="pt-secondary" href="#about">DISCOVER PIGEON TECHIES</a>
          </div>
          <div className="pt-hero-bottom">
            <span>INDEPENDENT DIGITAL TECHNOLOGY BRAND</span>
            <span>KENYA · EST. PIGEON TECHIES</span>
          </div>
        </div>

        <div className="pt-hero-visual">
          <div className="pt-image-frame">
            <img src={founder} alt="Pigeon Techies founder" />
            <div className="pt-image-label">
              <span>FOUNDER & CREATIVE LEAD</span>
              <strong>MESHACK OSULE</strong>
            </div>
          </div>
          <div className="pt-vertical-text">CREATING WHAT'S NEXT — 2026</div>
          <div className="pt-circle">PT<span>®</span></div>
        </div>
        <div className="pt-hero-index">01 / 04</div>
      </section>

      <section className="pt-intro" id="about">
        <div className="pt-section-tag">01 — WHO WE ARE</div>
        <div>
          <h2>Technology should do more than exist. It should <span>make a difference.</span></h2>
          <p>
            Pigeon Techies is a digital technology brand focused on
            developing practical solutions through software, cybersecurity,
            digital media and technology education.
          </p>
          <a href="#contact" className="pt-text-link">GET TO KNOW US <ArrowUpRight size={16} /></a>
        </div>
      </section>

      <section className="pt-projects" id="projects">
        <div className="pt-section-heading">
          <div><div className="pt-section-tag">02 — SELECTED WORK</div><h2>OUR <span>PROJECTS.</span></h2></div>
          <p>Ideas transformed into useful digital products and experiences.</p>
        </div>

        <div className="pt-project-grid">
          {projects.map((project) => {
            const Icon = project.icon;
            return (
              <a href={project.link} className="pt-project-card" key={project.number}>
                <div className="pt-project-top"><span>{project.number} / 04</span><ArrowUpRight /></div>
                <div className="pt-project-icon"><Icon size={34} /></div>
                <div className="pt-project-category">{project.category}</div>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="pt-project-bottom">EXPLORE PROJECT <ChevronRight size={17} /></div>
              </a>
            );
          })}
        </div>
      </section>

      <section className="pt-services" id="services">
        <div className="pt-section-tag">03 — WHAT WE DO</div>
        <h2>OUR <span>EXPERTISE.</span></h2>
        <div className="pt-service-grid">
          {services.map(([number, title, description]) => (
            <div className="pt-service" key={number}>
              <span>{number}</span>
              <Code2 size={23} />
              <h3>{title}</h3>
              <p>{description}</p>
              <ArrowUpRight className="pt-service-arrow" size={19} />
            </div>
          ))}
        </div>
      </section>

      <section className="pt-statement">
        <div className="pt-section-tag">OUR PHILOSOPHY</div>
        <h2>WE DON'T JUST FOLLOW THE FUTURE. <span>WE BUILD IT.</span></h2>
        <div className="pt-statement-line" />
        <p>Ideas matter. Execution changes everything.</p>
      </section>

      <section className="pt-contact" id="contact">
        <div>
          <div className="pt-section-tag">04 — START A CONVERSATION</div>
          <h2>HAVE AN IDEA?<br /><span>LET'S BUILD IT.</span></h2>
          <p>Let's work together to turn your next idea into something meaningful.</p>
        </div>
        <div className="pt-contact-links">
          <a href="mailto:meshackosule@gmail.com"><Mail /> meshackosule@gmail.com <ArrowUpRight /></a>
          <a href="https://wa.me/254741218948"><MessageCircle /> WhatsApp <ArrowUpRight /></a>
          <a href="/advertise">ADVERTISE WITH US <ArrowUpRight /></a>
        </div>
      </section>

      <footer className="pt-footer">
        <a href="/" className="pt-brand"><img src={logo} alt="" /><span>PIGEON <b>TECHIES</b></span></a>
        <p>INNOVATION WITH PURPOSE.</p>
        <div className="pt-socials">
          <a href="https://www.youtube.com/@PigeonTechies" aria-label="YouTube"><FontAwesomeIcon icon={faYoutube} /></a>
          <a href="https://www.tiktok.com/@pigeonenterprises" aria-label="TikTok"><FontAwesomeIcon icon={faTiktok} /></a>
          <a href="https://www.instagram.com/Pigeontechies" aria-label="Instagram"><FontAwesomeIcon icon={faInstagram} /></a>
          <a href="https://www.reddit.com/" aria-label="Reddit"><FontAwesomeIcon icon={faRedditAlien} /></a>
          <a href="https://x.com/Pigeontechies" aria-label="X"><FontAwesomeIcon icon={faXTwitter} /></a>
        </div>
        <small>© {new Date().getFullYear()} PIGEON TECHIES. ALL RIGHTS RESERVED.</small>
      </footer>
    </main>
  );
}
