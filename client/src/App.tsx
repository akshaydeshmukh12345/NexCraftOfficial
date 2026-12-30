import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero/Hero";
import Services from "./components/Services/Services";
import OurWork from "./components/OurWork/OurWork";
import OurPrinciples from "./components/OurPrinciples/OurPrinciples";
import OurApproach from "./components/OurApproach/OurApproach";
import Testimonials from "./components/Testimonials/Testimonials";
import FAQ from "./components/FAQ/FAQ";
import Footer from "./components/Footer";

import About from "./pages/About";
import ServicesPage from "./pages/business/ServicesPage";
import Portfolio from "./pages/Portfolio";
import Insights from "./pages/Insights";
import Contact from "./pages/Contact";

// Individual service detail pages
import WebDevelopment from "./pages/services/WebDevelopment";
import SocialMediaMarketing from "./pages/services/SocialMediaMarketing";
import VideoEditing from "./pages/services/VideoEditing";
import GraphicDesigning from "./pages/services/GraphicDesigning";

import "./App.css";

function HomePage() {
  return (
    <main className="home-page">
      <Navbar />

      <section className="home-hero-card">
        <Hero />
      </section>

      <Services />
      <OurWork />
      <OurPrinciples />
      <OurApproach />
      <Testimonials />
      <FAQ />
      <Footer />
    </main>
  );
}

function AboutPage() {
  return (
    <main className="home-page">
      <Navbar />
      <About />
      <Footer />
    </main>
  );
}

function ServiceOverviewPage() {
  return (
    <main className="home-page">
      <Navbar />
      <ServicesPage />
      <Footer />
    </main>
  );
}

function PortfolioPage() {
  return (
    <main className="home-page">
      <Navbar />
      <Portfolio />
      <Footer />
    </main>
  );
}

function InsightsPage() {
  return (
    <main className="home-page">
      <Navbar />
      <Insights />
      <Footer />
    </main>
  );
}

function ContactPage() {
  return (
    <main className="home-page">
      <Navbar />
      <Contact />
      <Footer />
    </main>
  );
}

// Individual service page layouts
function WebDevelopmentPage() {
  return (
    <main className="home-page">
      <Navbar />
      <WebDevelopment />
      <Footer />
    </main>
  );
}

function SocialMediaMarketingPage() {
  return (
    <main className="home-page">
      <Navbar />
      <SocialMediaMarketing />
      <Footer />
    </main>
  );
}

function VideoEditingPage() {
  return (
    <main className="home-page">
      <Navbar />
      <VideoEditing />
      <Footer />
    </main>
  );
}

function GraphicDesigningPage() {
  return (
    <main className="home-page">
      <Navbar />
      <GraphicDesigning />
      <Footer />
    </main>
  );
}

function App() {
  return (
    <Routes>
      {/* Existing routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/services" element={<ServiceOverviewPage />} />
      <Route path="/portfolio" element={<PortfolioPage />} />
      <Route path="/insights" element={<InsightsPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* Individual service routes */}
      <Route
        path="/services/web-development"
        element={<WebDevelopmentPage />}
      />

      <Route
        path="/services/social-media-marketing"
        element={<SocialMediaMarketingPage />}
      />

      <Route path="/services/video-editing" element={<VideoEditingPage />} />

      <Route
        path="/services/graphic-designing"
        element={<GraphicDesigningPage />}
      />
    </Routes>
  );
}

export default App;
