import { usePanel } from '../glass/context.js';
import Glass from '../glass/Glass.jsx';
import { GitHubIcon, XIcon } from './icons.jsx';
import './footer.css';

const REPO = 'https://github.com/Arxsher/react-liquid-glass-svg';
const X = 'https://x.com/Arxsher';

// A quiet footer: what this is, the GitHub pill from the navbar, the links,
// then the licence and who made it.
export default function Footer() {
  const { setPanelOpen } = usePanel();

  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-about">
          <p>
            Liquid glass for the web, in React.
            <br />
            Open source, MIT licensed.
          </p>
          <span className="footer-status">
            <span className="footer-status__dot" />
            Refracting in every Chromium browser
          </span>
          <div className="footer-social">
            {/* The same black glass pill as the navbar's. */}
            <Glass
              as="a"
              href={REPO}
              className="nav__github"
              interactive
              tint="#050507"
              tintAmount={0.86}
              shadow={0.7}
              aria-label="Source on GitHub"
            >
              <GitHubIcon />
              <span>GitHub</span>
            </Glass>
          </div>
        </div>

        <nav className="footer-cols" aria-label="Footer">
          <div>
            <h3>Guide</h3>
            <a href="#intro">Introduction</a>
            <a href="#components">Components</a>
            <a href="#how">How it works</a>
            <button type="button" onClick={() => setPanelOpen(true)}>
              Glass controls
            </button>
          </div>
          <div>
            <h3>Project</h3>
            <a href={REPO}>Source</a>
            <a href={`${REPO}/issues`}>Issues</a>
            <a href={`${REPO}#readme`}>Readme</a>
          </div>
          <div>
            <h3>Credits</h3>
            <a href="https://github.com/cosscom/shipyard">Shipyard</a>
            <a href="https://github.com/zeronsh/comet">Zeron</a>
            <a href="https://kube.io/blog/liquid-glass-css-svg/">kube.io</a>
            <a href="https://github.com/shuding/liquid-glass">Shu Ding</a>
          </div>
        </nav>
      </div>

      <div className="footer-legal">
        <span className="footer-made">
          © 2026 · Made by
          <a className="footer-handle" href={X}>
            <XIcon size={12} />
            @Arxsher
          </a>
        </span>
        <a className="footer-legal__link" href={`${REPO}/blob/main/LICENSE`}>
          MIT License
        </a>
      </div>
    </footer>
  );
}
