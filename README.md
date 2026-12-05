<div align="center">

<img src="public/logo.svg" width="96" height="96" alt="" />

# Liquid glass for the web, in React

**Apple's liquid glass, bending real pixels in the browser. One component, one SVG filter, no WebGL.**

[**Live site →**](https://arsher.is-a.dev/liquid-glass/) &nbsp;·&nbsp; [How it works](#how-it-works) &nbsp;·&nbsp; [Use it](#use-it) &nbsp;·&nbsp; [Props](#props)

</div>

---

Frosted glass, the kind `backdrop-filter: blur()` has done for years, only softens what's behind it. **Liquid glass bends it.** Near the rim the background is pulled and magnified like the edge of a lens, the rim catches the light, and the middle stays clear. That bend is what makes it read as a thick, physical piece of glass.

CSS can't move pixels. But `backdrop-filter` also accepts `url(#filter)`, and SVG has had a filter that moves pixels for over twenty years: `feDisplacementMap`. This project works out exactly where to move them.

## What's inside

- **`<Glass>`**, a single component that measures itself, builds its maps once per size and caches them
- **Physically based refraction**: 128 samples of Snell's law across the rim, for convex, squircle, concave and lip profiles
- **Rim light** from a specular map, with optional chromatic colour on the edge
- **Lens mode** that magnifies what's behind it
- **Merging glass**: shapes that melt into each other as you drag them, like iOS 26 controls
- **A settings provider**, so every piece of glass on a page can be themed at once, plus a live control panel to tune it
- **A lite mode** for big surfaces that stay on screen, such as a navbar, so scrolling stays smooth

The showcase site includes a navbar, buttons, iOS-style switches and sliders, a Now Playing card, notifications, search, menus, a tab bar and a draggable lens, all built from the same component.

## How it works

1. **A flat top and a curved rim.** Seen from the side, the glass is a slab. The rim's height profile, h(t), decides how it bends light.
2. **Every ray bends by Snell's law.** For each point across the rim we trace a ray from air into glass (n₁ sin θ₁ = n₂ sin θ₂) and measure how far it lands from where it started.
3. **The bend becomes an image.** That shift is written into a displacement map: x in red, y in green, 128 means "stay put". Every pixel near the edge looks up its distance to the rim and pushes along the edge's normal.
4. **One filter.** `backdrop-filter: url(#glass)` runs the displacement, a touch of saturation and the rim light, with tint and shadow layered on top.

The live site walks through all four steps with interactive figures drawn by the same code.

## Use it

```jsx
import Glass from './glass/Glass.jsx';
import GlassSettingsProvider from './glass/GlassSettingsProvider.jsx';

export default function App() {
  return (
    <GlassSettingsProvider>
      <Glass as="button" tint="accent" tintAmount={0.3} interactive>
        Get started
      </Glass>
    </GlassSettingsProvider>
  );
}
```

Everything lives in [`src/glass/`](src/glass). Copy that folder into your app.

## Props

| Prop | Default | What it does |
| --- | --- | --- |
| `as` | `'div'` | The element to render: a button, a link, a span… |
| `radius` | `'pill'` | Corner radius in px, or a pill: half the short side |
| `strength` | `0.7` | How hard this piece bends what's behind it |
| `tint`, `tintAmount` | from settings | A wash of colour, from clear (0) to solid (1) |
| `frost` | from settings | Blur behind the glass, in px. 0 keeps it crisp and fast |
| `lens`, `zoom` | `false`, `1.5` | Magnify what's behind it |
| `profile`, `ior` | from settings | The rim's shape and its index of refraction, for this piece alone |
| `interactive` | `false` | Lift on hover, swell when pressed |
| `lite` | `false` | Cheaper glass for big surfaces that stay on screen |

## Browser support

| | Refraction | Fallback |
| --- | :---: | --- |
| Chrome, Edge, Arc, Brave, Opera, Vivaldi (desktop and Android) | ✅ | |
| Safari, Firefox, every browser on iOS | | Frosted blur, saturation and a CSS rim |

Only Chromium renders SVG filters inside `backdrop-filter`. Everywhere else gets a frosted fallback: nothing breaks, it just doesn't bend.

## Run it locally

```bash
npm install
npm run dev
```

## Credits

The optics follow [kube.io's write-up](https://kube.io/blog/liquid-glass-css-svg/) on liquid glass in CSS and SVG, and [Shu Ding's liquid-glass](https://github.com/shuding/liquid-glass) showed the web could do it. The paintings come from [Shipyard](https://github.com/cosscom/shipyard) and the glyph field from [Zeron](https://github.com/zeronsh/comet), both MIT. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[MIT](LICENSE) © 2026 [Arxsher](https://x.com/Arxsher)
