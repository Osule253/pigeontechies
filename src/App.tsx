import Advertise from "./pages/Advertise";
import Training from "./pages/training";
import SecurityToolkit from "./pages/SecurityToolkit";
import Newsroom from "./pages/Newsroom";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import StudioPage from "./pages/StudioPage";
import HomePage from "./pages/HomePage";
import "./index.css";

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";

  const studioRoutes: Record<string, "services" | "projects" | "products" | "founder" | "about" | "contact"> = {
    "/services": "services",
    "/projects": "projects",
    "/products": "products",
    "/founder": "founder",
    "/about": "about",
    "/contact": "contact",
  };

  if (pathname === "/advertise") return <Advertise />;
  if (pathname === "/news" || pathname.startsWith("/news/")) return <Newsroom />;
  if (pathname === "/admin/login") return <AdminLogin />;
  if (pathname === "/admin") return <AdminDashboard />;
  if (pathname === "/training") return <Training />;
  if (pathname === "/security-toolkit") return <SecurityToolkit />;
  if (studioRoutes[pathname]) return <StudioPage page={studioRoutes[pathname]} />;

  return <HomePage />;
}

export default App;
