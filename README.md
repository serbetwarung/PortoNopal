# Naufal Fattah Rizqi: portfolio

**Live site: [naufalfattah.vercel.app](https://naufalfattah.vercel.app)**

Personal website covering software quality assurance, AWS cloud and AI on edge devices. It opens on a small 3D rice field you can turn, tour and switch to night. Available in English and Indonesian.

![The 3D rice field on the home page](assets/preview.jpg)

## What is inside

| Part | What it does |
|---|---|
| 3D rice field | Each object leads to a part of the portfolio. A robot named Padi patrols the field. |
| Case studies | [DarbeCoin wallet testing](case-darbecoin.html), [rice disease assistant](case-chatbot.html), [secret key generation](case-keys.html) |
| Secret key simulation | Three sliders show how two devices derive the same key from a radio channel. It follows the steps of the [HySKG paper](https://doi.org/10.22266/ijies2026.1031.64); the channel is simulated and the message lock is simplified. |
| Ask Padi | A rule-based rice pest assistant. It runs in the browser, uses no language model and sends no messages anywhere. Treat its answers as a first guide only. |
| CV | [English](assets/CV-Naufal-Fattah-Rizqi-EN.pdf) and [Indonesian](assets/CV-Naufal-Fattah-Rizqi-ID.pdf) |

## Run it

Open `index.html` in a browser. There is nothing to install and no server.

## Change it

| To change | Edit | Then run |
|---|---|---|
| Text on a page | The `.html` file. English is inside the tag, Indonesian in its `data-id` attribute. | |
| Certificates, organisations, tour text | `page.js` | |
| Padi's knowledge | `chat.js` | |
| Key simulation | `keys.js` | |
| Colours and layout | `style.css` | |
| 3D scenes | `src/scene.js` | `npm install`, then `npm run build` |
| CV | `src/cv.html` | `npm run cv` (needs Chrome or Edge) |
| Site address for link previews and search engines | | `npm run online -- https://your-address.com` |

`scene.js` in the main folder is generated from `src/scene.js`, so edit the one in `src`.

## Deploy

The site is static. Import this repository in Vercel and keep the defaults: `vercel.json` already turns off the build step and serves the files as they are.

## Built with

HTML, CSS and JavaScript, [three.js](https://threejs.org), [esbuild](https://esbuild.github.io), and the [Schibsted Grotesk](https://github.com/schibsted/schibsted-grotesk) typeface.

## Contact

[naufalfattah111@gmail.com](mailto:naufalfattah111@gmail.com) · [LinkedIn](https://www.linkedin.com/in/naufalfrrr/)

---

**Bahasa Indonesia:** petunjuk singkat ada di [BACA-DULU.txt](BACA-DULU.txt).
