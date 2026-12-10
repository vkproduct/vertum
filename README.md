# Vertum Tech — Official Website

A fast, self-contained, dark-mode SaaS studio website for **Vertum Tech** (Shopify, BigCommerce, and WordPress/WooCommerce plugins), written in English with zero external build dependencies.

## Project Structure

- `index.html` — Studio landing page (hero, platform ecosystem, filterable plugins catalog, engineering pillars, and contact form).
- `apps/cartpulse.html` — Dedicated plugin page for **CartPulse AI** (Shopify) with description, screenshots gallery + Lightbox, and full User Manual.
- `apps/syncflow.html` — Dedicated plugin page for **SyncFlow ERP** (BigCommerce & Shopify) with screenshots and User Manual.
- `apps/velocitysearch.html` — Dedicated plugin page for **VelocitySearch** (WordPress / WooCommerce) with screenshots and User Manual.
- `apps/priceshield.html` — Dedicated plugin page for **PriceShield Pro** (Shopify, BigCommerce, WordPress) with screenshots and User Manual.
- `css/styles.css` — Complete responsive design system, animations, Lightbox modal, and sticky documentation layout.
- `js/main.js` — Platform filtering, Lightbox viewer with keyboard controls, copy-to-clipboard code snippets, TOC scrollspy, and contact form helper.
- `contact.php` — Server-side mail handler delivering contact form submissions to `vertumtech@gmail.com`.
- `assets/logo.svg` & `assets/screenshots/*.svg` — Vector logo and Retina-ready UI mockup screenshots (replace with real `.png`/`.webp` screenshots at any time).

## Preview Locally

Simply double-click `index.html` in Finder, or run a local server:

```bash
cd "/Users/vee/Documents/Vertum Tech"
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Contact Form (`vertumtech@gmail.com`)

- **On PHP hosting** (cPanel, VPS, WordPress hosting): `contact.php` automatically sends inquiries to `vertumtech@gmail.com` with honeypot spam protection and redirects back with a confirmation banner.
- **On static hosting** (Netlify, Vercel, GitHub Pages): Update the `<form action="contact.php">` attribute in `index.html` to a static form endpoint (such as Formspree or FormSubmit pointed to `vertumtech@gmail.com`), or enable Netlify Forms.
- **When opened locally via `file://`**: The form automatically opens a pre-filled email addressed to `vertumtech@gmail.com`.

## Adding Your Real Plugins

1. Duplicate any file in `apps/` (for example `apps/cartpulse.html`) and rename it to `apps/your-plugin.html`.
2. Replace the title, platform badges, specs, screenshots in `assets/screenshots/`, and user manual steps.
3. Add a matching `<article class="app-card" data-platforms="...">` card to `index.html` and add the plugin name to the `<select id="inquiryApp">` dropdown.
