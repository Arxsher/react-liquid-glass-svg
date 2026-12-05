import GlassSettingsProvider from './glass/GlassSettingsProvider.jsx';
import SceneProvider from './scene/SceneProvider.jsx';
import SiteHeader from './components/SiteHeader.jsx';
import Hero from './components/Hero.jsx';
import Statement from './components/Statement.jsx';
import Article from './components/Article.jsx';
import Footer from './components/Footer.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import FloatingLens from './components/FloatingLens.jsx';

export default function App() {
  return (
    <SceneProvider initial="neon">
      <GlassSettingsProvider>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">
          <Hero />
          <Statement />
          <Article />
        </main>
        <Footer />
        <FloatingLens />
        <ControlPanel />
      </GlassSettingsProvider>
    </SceneProvider>
  );
}
