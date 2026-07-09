# Mohammad Haleem — Portfolio (React + Vite)

This is a React conversion of the original single-file HTML portfolio. Same design,
same animations, same EmailJS-powered contact form — now as a proper Vite + React app.

## Setup

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
```

This outputs a static site into `dist/` — deployable to Vercel, Netlify, GitHub Pages,
or any static host.

## Project structure

```
index.html          — page shell, meta tags, fonts
src/main.jsx         — React entry point
src/App.jsx           — all markup (JSX) + all interactivity (useEffect)
src/index.css         — all styling (ported 1:1 from the original <style> block)
```

## Notes on how this was converted

- All markup was converted from HTML to JSX (`class` → `className`, inline
  `style="a:b"` strings → `style={{a:'b'}}` objects, SVG attributes like
  `stroke-width` → `strokeWidth`, etc).
- All the original vanilla-JS interactivity (particle canvas, scroll progress,
  typing animation, counters, tilt effects, magnetic buttons, active-nav
  highlighting, toast notifications, copy-to-clipboard, and the EmailJS
  contact form) now runs inside a single `useEffect` in `App.jsx`, so it
  fires once after the component mounts — functionally identical to the
  original page.
- EmailJS is now imported as an npm package (`@emailjs/browser`) instead of
  a CDN `<script>` tag. Your service ID, template ID, and public key are
  already wired in.

## Known limitation

The interactivity is intentionally kept close to the original imperative
DOM code (querySelectorAll + addEventListener) rather than rewritten as
fully idiomatic React (useState/useRef everywhere). This was the fastest,
most faithful way to port a working, animation-heavy static site into React
without introducing new bugs. It works correctly, but if you want to keep
building this out with new dynamic features later, consider gradually
migrating pieces (e.g. the contact form) to controlled React state.
