import BrandLogo from './BrandLogo.jsx';
import './statement.css';

// Under the hero: where the glass runs, as a strip of logos. Then one big
// sentence. Everything here is true of the code: the bezel's bend is sampled
// 128 times, and these browsers do (or don't) render SVG filters inside
// backdrop-filter.
const REFRACTS = ['Chrome', 'Arc', 'Brave', 'Opera', 'Vivaldi'];
const FROSTED = ['Safari', 'Firefox', 'iOS'];

function Group({ label, names, note }) {
  return (
    <div className="support__group">
      <span className="support__label">{label}</span>
      <ul className="support__list">
        {names.map((n) => (
          <li key={n}>
            <BrandLogo name={n} />
            {n}
          </li>
        ))}
        {note && <li className="support__more">{note}</li>}
      </ul>
    </div>
  );
}

export default function Statement() {
  return (
    <>
      <section className="support" aria-label="Browser support">
        <Group label="Real refraction" names={REFRACTS} note="+ Edge" />
        <span className="support__divider" aria-hidden="true" />
        <Group label="Frosted glass" names={FROSTED} />
      </section>

      <section className="statement" id="intro" aria-label="Introduction">
        {/* A quiet aside between the sections, in plain quotes. */}
        <p className="statement__line">
          “Bent by <span className="statement__num">128</span> samples of <em>Snell’s law</em>.{' '}
          <br />
          From one button to a whole tab bar, it’s all the same glass.”
        </p>
      </section>
    </>
  );
}
