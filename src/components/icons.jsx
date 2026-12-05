// Inline icons: 16px boxes, drawn with currentColor.
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };

export function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function XIcon({ size = 14 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

export function Icon({ name, size = 16 }) {
  const paths = {
    sliders: <path d="M3 5h6M13 5h4M3 15h2M9 15h8M9 3v4M5 13v4M11 9h6M3 10h4M7 8v4" />,
    close: <path d="M5 5l10 10M15 5L5 15" />,
    chevron: <path d="M6 8l4 4 4-4" />,
    search: <path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM13.5 13.5L17 17" />,
    play: <path d="M7 4.5v11l9-5.5-9-5.5z" fill="currentColor" />,
    pause: <path d="M7 4.5v11M13 4.5v11" strokeWidth="2.6" />,
    prev: <path d="M15 5l-7 5 7 5V5zM5 5v10" fill="currentColor" />,
    next: <path d="M5 5l7 5-7 5V5zM15 5v10" fill="currentColor" />,
    heart: <path d="M10 16.5s-6-3.6-6-8.2A3.3 3.3 0 0 1 10 6.4a3.3 3.3 0 0 1 6 1.9c0 4.6-6 8.2-6 8.2z" />,
    plus: <path d="M10 4v12M4 10h12" />,
    copy: <path d="M7 7h9v9H7zM4 13V4h9" />,
    share: <path d="M10 3v10M6 7l4-4 4 4M4 11v5h12v-5" />,
    trash: <path d="M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10" />,
    grid: <path d="M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z" />,
    check: <path d="M4.5 10.5l3.5 3.5 7.5-8" />,
    sun: <path d="M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM10 2v1.5M10 16.5V18M2 10h1.5M16.5 10H18M4.3 4.3l1 1M14.7 14.7l1 1M4.3 15.7l1-1M14.7 5.3l1-1" />,
    volume: <path d="M3 8v4h3l4 3V5L6 8H3zM13 7.5a3.5 3.5 0 0 1 0 5M15.5 5a7 7 0 0 1 0 10" />,
    bell: <path d="M5 14h10l-1.5-2V8.5a3.5 3.5 0 0 0-7 0V12L5 14zM8.5 16.5a1.5 1.5 0 0 0 3 0" />,
    note: <path d="M8 15.5V5l8-1.5V14M8 15.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM16 14a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />,
    mail: <path d="M3 5h14v10H3zM3 5l7 6 7-6" />,
    photo: <path d="M10 10m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M10 3v3M10 14v3M3 10h3M14 10h3M5 5l2 2M13 13l2 2M5 15l2-2M13 7l2-2" />,
    gear: <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />,
    compass: <path d="M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM12.8 7.2l-1.6 4-4 1.6 1.6-4 4-1.6z" />,
    lens: <path d="M10 16a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM7 9a3 3 0 0 1 3-3" />,
    snow: <path d="M10 2.5v15M3.5 6.25l13 7.5M3.5 13.75l13-7.5M8 3.5l2 2 2-2M8 16.5l2-2 2 2" />,
    drops: <path d="M7 14.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM14.5 14a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM10.6 8.6c.7.5 1.6.6 2.3.4M10.6 11.4c.7-.5 1.6-.6 2.3-.4" />,
    navbar: <path d="M2.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2zM5.5 7h2M10 7h1.5M14 7h.5M3 14h14M3 17h9" />,
    pointer: <path d="M6 3.5l9 5.2-3.9 1.1 2.4 4.4-1.8 1-2.4-4.4L6.5 13.5z" />,
    toggle: <path d="M7 5.5h6a4.5 4.5 0 0 1 0 9H7a4.5 4.5 0 0 1 0-9zM13 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
    list: <path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9M3.5 5.5h.5M3.5 10h.5M3.5 14.5h.5" />,
    tabs: <path d="M3 7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM6.5 7.5h3a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-3" />,
    sparkle: <path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6L10 3z" />,
    motion: <path d="M3 10h8M3 6h5M3 14h5M12 6l4 4-4 4" />,
    textSize: <path d="M3 15l3-8 3 8M4.2 12.5h3.6M11 15l3.5-10L18 15M12.3 11.5h4.4" />,
  };
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true" {...stroke}>
      {paths[name]}
    </svg>
  );
}
