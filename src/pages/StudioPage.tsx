import { ArrowRight, ArrowUpRight, Code2, Cpu, Globe, Mail, MessageCircle, MonitorSmartphone, ShieldCheck, Sparkles } from "lucide-react";
import logo from "../assets/logo.png";
import founder from "../assets/founder.jpg";

type PageKey = "services" | "projects" | "products" | "founder" | "about" | "contact";

const pages: Record<PageKey, {
  number: string;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
}> = {
  services: {
    number: "01",
    eyebrow: "WHAT WE DO",
    title: "Technology that moves your business forward.",
    accent: "Built around your needs.",
    description: "We design and develop practical digital solutions that help businesses, organisations and individuals work smarter."
  },
  projects: {
    number: "02",
    eyebrow: "SELECTED WORK",
    title: "Ideas transformed into digital products.",
    accent: "Designed to make an impact.",
    description: "Explore the digital platforms and technology projects developed under the Pigeon Techies brand."
  },
  products: {
    number: "03",
    eyebrow: "OUR PRODUCTS",
    title: "Tools built to solve real problems.",
    accent: "Technology with purpose.",
    description: "Discover software and digital products from Pigeon Techies."
  },
  founder: {
    number: "04",
    eyebrow: "THE PERSON BEHIND THE VISION",
    title: "Building solutions through technology.",
    accent: "Meet the founder.",
    description: "The vision behind Pigeon Techies is to use technology, creativity and practical problem-solving to build useful digital solutions."
  },
  about: {
    number: "05",
    eyebrow: "ABOUT PIGEON TECHIES",
    title: "We believe technology should create possibilities.",
    accent: "Purpose beyond code.",
    description: "Pigeon Techies is a digital technology brand focused on building websites, software, digital tools and practical technology solutions."
  },
  contact: {
    number: "06",
    eyebrow: "LET'S WORK TOGETHER",
    title: "Have an idea? Let's build it.",
    accent: "Start a conversation.",
    description: "Tell us what you are planning. We are available to discuss websites, applications, software and other digital projects."
  }
};

const services = [
  { icon: Globe, title: "Web Development", text: "Modern, responsive websites designed to establish your online presence." },
  { icon: MonitorSmartphone, title: "Web Applications", text: "Custom web applications built around your organisation and users." },
  { icon: Code2, title: "Software Solutions", text: "Digital systems that simplify processes and solve practical problems." },
  { icon: Sparkles, title: "UI / UX Design", text: "Thoughtful interfaces that make digital experiences clear and easy to use." },
  { icon: ShieldCheck, title: "Digital Security", text: "Security awareness and practical tools for safer digital experiences." },
  { icon: Cpu, title: "Technology Consulting", text: "Technology guidance to help turn ideas into workable solutions." }
];

const products = [
  {
    title: "Pigeon Security Toolkit",
    category: "ANDROID APPLICATION",
    text: "A collection of mobile security and device-audit tools.",
    link: "/security-toolkit",
    action: "EXPLORE TOOLKIT"
  },
  {
    title: "Pigeon Techies Newsroom",
    category: "DIGITAL PUBLISHING",
    text: "Technology, business and community stories from our newsroom.",
    link: "/news",
    action: "VISIT NEWSROOM"
  },
  {
    title: "Digital Skills Training",
    category: "LEARNING",
    text: "Practical digital skills and technology learning opportunities.",
    link: "/training",
    action: "EXPLORE TRAINING"
  }
];

function StudioPage({ page }: { page: PageKey }) {
  const data = pages[page];

  return (
    <div className="studio-page">
      <div className="studio-topline">
        <span> PIGEON TECHIES / DIGITAL STUDIO </span>
        <span><i /> DIGITAL STUDIO · ONLINE</span>
      </div>

      <header className="studio-header">
        <a href="/" className="studio-brand">
          <img src={logo} alt="Pigeon Techies" />
        </a>

        <nav className="studio-nav">
          <a href="/">Home</a>
          <a href="/services">Services</a>
          <a href="/projects">Projects</a>
          <a href="/products">Products</a>
          <a href="/about">About</a>
          <a href="/news">Newsroom</a>
        </nav>

        <a className="studio-header-cta" href="/contact">
          LET'S TALK <ArrowUpRight size={15} />
        </a>
      </header>

      <main>
        <section className="studio-hero">
          <div className="studio-hero-grid" />
          <div className="studio-hero-inner">
            <div className="studio-eyebrow">
              <span>{data.number}</span> / {data.eyebrow}
            </div>
            <h1>{data.title}</h1>
            <p className="studio-accent">{data.accent}</p>
            <p className="studio-description">{data.description}</p>
            <a href="/contact" className="studio-primary-button">
              START A PROJECT <ArrowRight size={17} />
            </a>
          </div>
          <div className="studio-hero-index">PT—2027</div>
        </section>

        {page === "services" && (
          <section className="studio-content">
            <div className="studio-section-heading">
              <span>OUR CAPABILITIES / 01—06</span>
              <h2>What we can build <em>together.</em></h2>
            </div>
            <div className="studio-service-grid">
              {services.map((item, index) => {
                const Icon = item.icon;
                return (
                  <article className="studio-service-card" key={item.title}>
                    <span className="studio-card-number">0{index + 1}</span>
                    <Icon size={27} strokeWidth={1.5} />
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <a href="/contact">DISCUSS A PROJECT <ArrowUpRight size={14} /></a>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {page === "projects" && (
          <section className="studio-content">
            <div className="studio-section-heading">
              <span>OUR DIGITAL WORK</span>
              <h2>Built with <em>intention.</em></h2>
            </div>
            <div className="studio-project-feature">
              <div className="studio-project-art">
                <img src={logo} alt="Pigeon Techies brand" />
                <span>01 / DIGITAL ECOSYSTEM</span>
              </div>
              <div className="studio-project-copy">
                <span>FEATURED PROJECT</span>
                <h3>Pigeon Techies Digital Platform</h3>
                <p>Our digital home brings together technology services, products, training and publishing.</p>
                <a href="/">VISIT PLATFORM <ArrowUpRight size={15} /></a>
              </div>
            </div>
            <p className="studio-note">More project showcases will be added as completed work is documented.</p>
          </section>
        )}

        {page === "products" && (
          <section className="studio-content">
            <div className="studio-section-heading">
              <span>THE PIGEON TECHIES ECOSYSTEM</span>
              <h2>Products and <em>platforms.</em></h2>
            </div>
            <div className="studio-product-grid">
              {products.map((item, index) => (
                <article className="studio-product-card" key={item.title}>
                  <span>0{index + 1} / {item.category}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <a href={item.link}>{item.action} <ArrowUpRight size={15} /></a>
                </article>
              ))}
            </div>
          </section>
        )}

        {page === "founder" && (
          <section className="studio-content studio-founder-layout">
            <div className="studio-founder-photo">
              <img src={founder} alt="Pigeon Techies founder" />
              <span>FOUNDER / PIGEON TECHIES</span>
            </div>
            <div className="studio-founder-copy">
              <span>FOUNDER'S NOTE</span>
              <h2>Meshack Osule</h2>
              <p>Founder of Pigeon Techies, focused on building practical digital solutions and using technology to address real-world challenges.</p>
              <p>The vision is to grow a technology brand that creates useful products, develops digital skills and makes technology more accessible.</p>
              <a href="/contact">GET IN TOUCH <ArrowUpRight size={15} /></a>
            </div>
          </section>
        )}

        {page === "about" && (
          <section className="studio-content studio-about-content">
            <div>
              <span>OUR PURPOSE</span>
              <h2>Make technology <em>useful.</em></h2>
            </div>
            <div>
              <p>We believe digital technology should do more than look impressive. It should help people communicate, work, learn, protect their digital lives and solve problems.</p>
              <p>Pigeon Techies brings together web development, software, digital products, security tools and technology education under one brand.</p>
              <a href="/services">EXPLORE OUR SERVICES <ArrowUpRight size={15} /></a>
            </div>
          </section>
        )}

        {page === "contact" && (
          <section className="studio-content studio-contact-grid">
            <div>
              <span>CONTACT INFORMATION</span>
              <h2>Let's make your next idea <em>real.</em></h2>
              <p>Reach out directly using any of the channels below.</p>
            </div>
            <div className="studio-contact-links">
              <a href="mailto:meshackosule@gmail.com"><Mail /> <span><small>EMAIL</small>meshackosule@gmail.com</span><ArrowUpRight /></a>
              <a href="https://wa.me/254741218948" target="_blank" rel="noreferrer"><MessageCircle /> <span><small>WHATSAPP</small>+254 741 218 948</span><ArrowUpRight /></a>
              <a href="https://www.instagram.com/Pigeontechies/" target="_blank" rel="noreferrer"><span /> <span><small>INSTAGRAM</small>@Pigeontechies</span><ArrowUpRight /></a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer"><span /> <span><small>YOUTUBE</small>Pigeon Techies</span><ArrowUpRight /></a>
            </div>
          </section>
        )}

        <section className="studio-bottom-cta">
          <span>HAVE A PROJECT IN MIND?</span>
          <h2>Let's build something <em>meaningful.</em></h2>
          <a href="https://wa.me/254741218948" target="_blank" rel="noreferrer">
            TALK TO PIGEON TECHIES <ArrowUpRight size={16} />
          </a>
        </section>
      </main>

      <footer className="studio-footer">
        <a href="/" className="studio-footer-brand"><img src={logo} alt="Pigeon Techies" /></a>
        <p>Technology with purpose. Building the future, together.</p>
        <div>
          <a href="/services">Services</a>
          <a href="/projects">Projects</a>
          <a href="/products">Products</a>
          <a href="/founder">Founder</a>
          <a href="/news">Newsroom</a>
          <a href="/contact">Contact</a>
        </div>
        <small>© {new Date().getFullYear()} PIGEON TECHIES. ALL RIGHTS RESERVED.</small>
      </footer>
    </div>
  );
}

export default StudioPage;
