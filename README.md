<div align="center">

# Liquid Glass for React

**Real glass refraction in the browser, built with React and SVG filters.**
No WebGL. No canvas render loop. No images of glass.

[**Live demo**](https://arxsher.github.io/react-liquid-glass-svg/) ·
[How it works](#how-it-works) ·
[Usage](#usage) ·
[Credits](#credits)

<img src="docs/preview.jpg" alt="Liquid glass navbar, buttons and a draggable lens refracting a mountain landscape" width="100%" />

<sub>Original work by <a href="https://github.com/Arxsher">@Arxsher</a>, first published March 2026.</sub>

</div>

---

## What this is

A small set of React components that make UI elements behave like pieces of curved glass. Content behind them is bent at the edges the way a real lens bends light, with a specular highlight along the rim.

The demo includes:

- **A glass tab bar** with a draggable thumb that stretches and wobbles as it moves
- **Glass buttons, badges and pills** you can drop anywhere
- **A floating lens** you can drag around the page to see the refraction live

## How it works

The effect is a physically based refraction model squeezed into a standard SVG filter. There are four steps.

### 1. Describe the shape of the glass edge

Every glass element has a flat top and a curved *bezel* around its rim. The curve is a height function `f(x)` where `x` runs from `0` (outer edge) to `1` (where the bezel meets the flat top).

```ts
// src/lib/surfaceEquations.ts
CONVEX_CIRCLE:   f(x) = sqrt(1 - (1 - x)^2)          // a quarter circle
CONVEX_SQUIRCLE: f(x) = (1 - (1 - x)^4)^(1/4)        // softer, flatter-topped rim
CONCAVE:         f(x) = 1 - sqrt(1 - (1 - x)^2)      // dips inward
LIP:             convex blended into concave         // raised lip
```

### 2. Trace light through it with Snell's law

For 128 points across the bezel we take the slope of the curve, build the surface normal, and refract a straight-down ray through it using the glass's refractive index (`1.5` is ordinary glass).

The refracted ray keeps travelling until it reaches the bottom of the glass. How far it drifts sideways on the way is the **displacement** for that point. Steep parts of the curve bend light a lot; the flat centre bends it not at all.

```ts
// src/lib/displacementMap.ts
const eta = 1 / refractiveIndex;
const k = 1 - eta * eta * (1 - dot * dot);   // k < 0 means total internal reflection
const refracted = [-(eta * dot + Math.sqrt(k)) * normalX, /* ... */];
return refracted[0] * (remainingHeight / refracted[1]);
```

The result is a 1D lookup table: *distance from edge → how far the light moves*.

### 3. Paint that table into a displacement map

We walk every pixel of the element (at device pixel ratio, so it stays sharp on retina screens), find its distance to the nearest edge and the direction of that edge, look up the displacement and write it as colour:

| Channel | Meaning |
| --- | --- |
| **Red** | horizontal offset (`128` = none) |
| **Green** | vertical offset (`128` = none) |

Rounded corners use the true radial direction, so light bends correctly around curves, not just along straight sides. A second pass paints a **specular map**: a thin bright rim whose intensity depends on the angle between the edge and a virtual light source.

### 4. Feed both maps to an SVG filter on `backdrop-filter`

```xml
<filter id="glass">
  <feGaussianBlur     in="SourceGraphic" stdDeviation="2" />             <!-- frosting -->
  <feImage            href="data:image/png;base64,…displacement…" />
  <feDisplacementMap  scale="…" xChannelSelector="R" yChannelSelector="G" /> <!-- refraction -->
  <feColorMatrix      type="saturate" values="19" />                    <!-- vivid edges -->
  <feImage            href="data:image/png;base64,…specular…" />
  <feBlend … />                                                          <!-- highlight -->
</filter>
```

```css
.glass { backdrop-filter: url(#glass); }
```

`feDisplacementMap` moves each backdrop pixel by the amount stored in the map. Because the map came from real optics, the edges magnify and pinch exactly like a lens. The browser runs it on the GPU every frame, so it stays smooth while you drag.

## Usage

```jsx
import LiquidGlassSurface from './components/LiquidGlassSurface';

<LiquidGlassSurface
  width={184}
  height={54}
  bezelWidth={12}
  glassThickness={112}
  refractiveIndex={1.5}
  bezelType="convex_squircle"
>
  <a href="#">Get started →</a>
</LiquidGlassSurface>
```

Put it over something with detail (a photo, text, a gradient) so the refraction has something to bend.

### Props

| Prop | Default | What it does |
| --- | --- | --- |
| `width`, `height` | required | Size in CSS pixels. The maps are generated for this exact size. |
| `radius` | `height / 2` | Corner radius. |
| `bezelWidth` | | How wide the curved rim is. Wider means more of the element refracts. |
| `glassThickness` | | Depth of the glass. Thicker glass bends light further. |
| `refractiveIndex` | | `1.0` is air (no effect), `1.5` is glass, higher is stronger. |
| `bezelType` | `'convex_circle'` | `convex_circle`, `convex_squircle`, `concave` or `lip`. |
| `blur` | `0` | Frosting applied before refraction. |
| `scaleRatio` | `0.1` | Overall refraction strength multiplier. |
| `specularOpacity` | `0.4` | Brightness of the rim highlight. |
| `specularSaturation` | `10` | Colour boost along the rim. |
| `background`, `border`, `shadow` | subtle white tint | Regular CSS painted on top of the glass. |
| `hoverScale`, `hoverBrightness` | `1.03`, `1.04` | Hover feedback for the content. |

## Run it locally

```bash
git clone https://github.com/Arxsher/react-liquid-glass-svg.git
cd react-liquid-glass-svg
npm install
npm run dev
```

Then open the URL Vite prints. `npm run build` produces a static site in `dist/`.

## Project structure

```
src/
├── lib/
│   ├── surfaceEquations.ts     bezel height functions
│   ├── displacementMap.ts      Snell's-law ray trace + displacement map painter
│   └── specular.ts             rim highlight map
├── components/
│   ├── ExactFilter.jsx         builds the SVG <filter> from the maps
│   ├── LiquidGlassSurface.jsx  drop-in glass container
│   ├── ExactLiquidGlassBottomNavBar.jsx   tab bar with a physics-driven thumb
│   ├── FloatingLiquidMagnifier.jsx        draggable lens
│   └── MainNavbar.jsx          the demo's top navigation
├── content.jsx                 copy for the demo page
└── App.jsx                     demo page
```

## Browser support

SVG filters inside `backdrop-filter` currently render only in **Chromium-based browsers** (Chrome, Edge, Arc, Brave, Opera). Safari and Firefox ignore the `url()` filter, so the elements fall back to their plain translucent background. Nothing breaks; it just looks flat.

## Credits

Designed and built by **[Arxsher](https://github.com/Arxsher)**. First published on GitHub in March 2026.

If you share this effect, write about it, or build on the code, please credit the author and link back to this repository.
