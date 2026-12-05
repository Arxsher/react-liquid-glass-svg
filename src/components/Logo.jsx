// The mark: a dark glass sphere lit only by the bands of light it bends: a
// rainbow arc of dispersion across the top, a white-and-gold band below, a
// bloom where the light meets the rim. Drawn in /public/logo.svg (also the
// favicon), so its filters and masks never clash with the page's.
export function LogoMark({ size = 24 }) {
  return <img src={`${import.meta.env.BASE_URL}logo.svg`} width={size} height={size} alt="" aria-hidden="true" className="logo-mark" draggable="false" />;
}

export default function Logo({ size = 24 }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo__word">
        liquid<span>glass</span>
      </span>
    </span>
  );
}
