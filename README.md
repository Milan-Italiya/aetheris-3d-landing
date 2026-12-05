# AETHERIS — Three.js Landing Page

A responsive, modern landing page built with vanilla **HTML**, **CSS**, **JavaScript**, and **Three.js**.

## Project Structure

```text
threejs-landing-page/
├── index.html          # Semantic HTML5 markup & section layout
├── css/
│   └── styles.css      # Glassmorphism UI, responsive grid, and reveal animations
├── js/
│   ├── scene.js        # Three.js 3D crystal core, orbital rings & 2,400-particle field
│   └── main.js         # Navbar scroll state, mobile menu, scene mode switcher & counters
└── README.md           # Project overview and usage instructions
```

## Features

- **Interactive Three.js Background**: Faceted icosahedral crystal core, glowing wireframe shell, dual orbital torus rings, and a 2,400-vertex additive particle field.
- **Pointer Parallax & Scroll Choreography**: Smoothly interpolates camera orientation and shifts the 3D centerpiece across the viewport as you scroll.
- **Live Scene Mode Switcher**: Toggle between *Nebula Core*, *Wireframe Grid*, and *Hyper Pulse* directly from the hero section.
- **Zero Build Step**: Uses Three.js via CDN so you can open `index.html` directly in any modern browser or serve it with a local HTTP server.

## How to Run

1. Unzip `threejs-landing-page.zip`.
2. Either double-click `index.html` to open it in your browser, or run a local server from the project folder:
   - Python: `python -m http.server 8080`
   - Node.js: `npx serve .`
3. Open `http://localhost:8080` in your browser.
