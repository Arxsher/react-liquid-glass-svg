import { usePanel } from '../glass/context.js';
import CodeBlock from './CodeBlock.jsx';
import HowItWorks from './HowItWorks.jsx';
import { LogoMark } from './Logo.jsx';
import Showcase from './Showcase.jsx';
import './article.css';

const REPO = 'https://github.com/Arxsher/react-liquid-glass-svg';

const USAGE = `import Glass from './glass/Glass.jsx';
import GlassSettingsProvider from './glass/GlassSettingsProvider.jsx';

export default function App() {
  return (
    <GlassSettingsProvider>
      <Glass as="button" tint="accent" tintAmount={0.3} interactive>
        Get started
      </Glass>
    </GlassSettingsProvider>
  );
}`;

const PROPS = [
  ['as', "'div'", 'The element to render: a button, a link, a span…'],
  ['radius', "'pill'", 'Corner radius in px, or a pill: half the short side.'],
  ['strength', '0.7', 'How hard this piece bends what’s behind it.'],
  ['tint, tintAmount', 'from settings', 'A wash of colour, from clear (0) to solid (1).'],
  ['frost', 'from settings', 'Blur behind the glass, in px. 0 keeps it crisp and fast.'],
  ['lens, zoom', 'false, 1.5', 'Magnify what’s behind it, like the lens on this page.'],
  ['profile, ior', 'from settings', 'The rim’s shape and its index of refraction, for this piece alone.'],
  ['interactive', 'false', 'Lift on hover, swell when pressed.'],
  ['lite', 'false', 'Cheaper glass for big surfaces that stay on screen, like a navbar.'],
];

// The page's guide, in VP0's journal style: one 728 px column of text,
// with Zen-style showcases breaking out of it.
export default function Article() {
  const { setPanelOpen } = usePanel();

  return (
    <article className="post" id="guide">
      <header className="post__col post__head">
        <nav className="post__crumbs" aria-label="Breadcrumb">
          <a href="#guide">Liquid glass</a> / <span>Guide</span>
        </nav>
        <h2 className="post__title title-glow">Liquid glass on the web, in React</h2>
        <p className="post__lede">
          Apple’s new material bends the light behind it. A browser can do the same with one SVG filter. Here’s how it works,
          and how to put it in your own app.
        </p>
        <div className="post__meta">
          <span className="post__avatar">
            <LogoMark size={40} />
          </span>
          <span className="post__byline">
            <strong>Arxsher</strong>
            <span>October 9, 2026 · 7 min read</span>
          </span>
          <a className="post__source" href={REPO}>
            <span aria-hidden="true">{'{ }'}</span> View the source
          </a>
        </div>
      </header>

      <Showcase
        id="components"
        items={['navbar', 'buttons', 'merge', 'switches', 'sliders', 'player', 'notifications']}
        position={0.5}
        caption="Every piece is live. Drag the tab thumb, flip a switch, scrub the player."
      />

      <div className="post__col post__body">
        <h2>What makes it liquid</h2>
        <p>
          Frosted glass, the kind CSS has done for years with <code>backdrop-filter: blur()</code>, only softens what’s behind
          it. Liquid glass bends it. Near the edge of a piece of Apple’s new glass the background is pulled and magnified, like
          through the rim of a lens; the edge catches the light; the middle stays clear. That bend is what makes it read as a
          thick, physical piece of glass instead of a sheet of tracing paper.
        </p>
        <p>
          CSS can’t bend pixels: none of the backdrop-filter functions move them. But <code>backdrop-filter</code> also accepts{' '}
          <code>url(#filter)</code>, a reference to an SVG filter, and SVG has had a filter that moves pixels for over twenty
          years: <code>feDisplacementMap</code>. The rest is working out where to move them.
        </p>

        <h2 id="how">How it works</h2>
        <p>
          Four steps, from a curve to glass. No WebGL: a little maths draws two images, and one filter uses them. The figures
          are live and drawn by the same code as the glass on this page.
        </p>
        <HowItWorks />

        <h2>Use it in your app</h2>
        <p>
          It’s all one component. It measures itself, builds its maps once per size and caches them, and takes its look from a
          provider, so you can theme every piece of glass at once.
        </p>
        <CodeBlock code={USAGE} file="App.jsx" />
        <p>The props that matter:</p>
        <div className="post__table">
          <table>
            <thead>
              <tr>
                <th>Prop</th>
                <th>Default</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              {PROPS.map(([name, def, what]) => (
                <tr key={name}>
                  <td>
                    <code>{name}</code>
                  </td>
                  <td>
                    <code>{def}</code>
                  </td>
                  <td>{what}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Showcase
        items={['search', 'menu', 'tabbar']}
        position={0.85}
        caption="Search, menus and tab bars: the same component in three more shapes. The tab bar switches the scene."
      />

      <div className="post__col post__body">
        <h2>Browser support</h2>
        <p>
          The refraction needs SVG filters inside <code>backdrop-filter</code>, which only Chromium renders: Chrome, Edge, Arc,
          Brave, Opera and Vivaldi, on desktop and Android. Safari and Firefox ignore the <code>url()</code>, and every browser
          on iOS is Safari underneath, so they get a frosted fallback instead: a blur, a saturation boost and a rim drawn in CSS.
          Nothing breaks; it just doesn’t bend.
        </p>

        <h2>Make it yours</h2>
        <p>
          Every piece of glass on this page reads from the same settings. Open{' '}
          <button type="button" className="post__inline-btn" onClick={() => setPanelOpen(true)}>
            Glass controls
          </button>{' '}
          and change the thickness, the rim, the index of refraction, the tint and the frost, live. When you like what you see,
          copy the settings and paste them into your provider.
        </p>

        <h2>Credits</h2>
        <p>
          The optics follow <a href="https://kube.io/blog/liquid-glass-css-svg/">kube.io’s write-up</a> on liquid glass in CSS
          and SVG; <a href="https://github.com/shuding/liquid-glass">Shu Ding’s liquid-glass</a> showed the web could do it. The
          page’s style and paintings come from <a href="https://github.com/cosscom/shipyard">Shipyard</a> (MIT).
        </p>
      </div>
    </article>
  );
}
