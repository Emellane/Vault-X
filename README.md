<div align="center">

# Vault-X

**Zero-backend cryptographic password & passphrase generator and real-time strength analyzer**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-10B981?style=for-the-badge&logo=githubpages&logoColor=white)](https://emellane.github.io/Vault-X/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/Emellane/Vault-X?style=for-the-badge&color=1e293b)](https://github.com/Emellane/Vault-X/stargazers)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation & Usage](#installation--usage)
- [Deployment](#deployment)
- [Security & Notes](#security--notes)
- [Contributing & License](#contributing--license)

---

## Overview

**Vault-X** is a 100% client-side password and passphrase generator with real-time entropy analysis. Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS 4**, it generates all keys locally in the browser via the Web Crypto API (`crypto.getRandomValues`) using unbiased rejection sampling—no secrets ever leave the user's device.

---

## Screenshots

| Generator & Strength Meter | Passphrase Mode & Analyzer |
| :---: | :---: |
| ![Vault-X Generator](docs/screenshot.png) | ![Vault-X Passphrase & Analyzer](docs/screenshot-passphrase.png) |

<details>
<summary><strong>More screenshots: Vault Preset & Batch Generation (LOT ×5)</strong></summary>

![Vault-X Batch Generation](docs/screenshot-batch.png)

</details>

---

## Features

### Primary Capabilities
- **Unbiased CSPRNG Generation** — Uses `window.crypto.getRandomValues` with rejection sampling (`src/utils/crypto.ts`) to avoid modulo bias.
- **Quick Presets** — One-click profiles (*Coffre-fort 32 car.*, *Facile à lire*, *Phrase de passe*, *Code PIN*).
- **Random & Mnemonic Modes** — Customize length, uppercase/lowercase/numbers/symbols, exclude similar/ambiguous glyphs, or generate French word-based passphrases (`src/data/wordlist.ts`).
- **Real-Time Strength & Entropy Meter** — Computes entropy in bits, brute-force crack-time estimates, and actionable recommendations (`StrengthMeter.tsx`).

### Secondary Capabilities
- **Batch Generation (`LOT ×5`)** — Generate and copy 5 keys at once.
- **External Password Analyzer** — Paste any password to evaluate its strength in real time (`PasswordAnalyzer.tsx`).
- **Clipboard Auto-Clear & Shortcuts** — 30-second clipboard auto-clear countdown, reveal/scramble toggle, keyboard shortcuts (`Space`, `C`, `H`), and in-memory session history (`PasswordHistoryList.tsx`).

---

## Architecture

```mermaid
flowchart LR
    Controls["Generator Controls & Presets (App.tsx)"] --> Crypto["CSPRNG & Entropy Engine (src/utils/crypto.ts)"]
    Wordlist["French Wordlist (src/data/wordlist.ts)"] --> Crypto
    Crypto --> Meter["StrengthMeter.tsx"]
    Crypto --> Batch["Batch List (LOT x5)"]
    Crypto --> History["PasswordHistoryList.tsx (Session Only)"]
    Analyzer["PasswordAnalyzer.tsx"] --> Crypto
```

---

## Tech Stack

| Category | Packages (verified in `package.json`) |
| :--- | :--- |
| **UI & Animation** | `react` `^19.0.1`, `react-dom` `^19.0.1`, `motion` `^12.23.24`, `lucide-react` `^0.546.0` |
| **Styling** | `tailwindcss` `^4.1.14`, `@tailwindcss/vite` `^4.1.14`, `autoprefixer` |
| **Language & Build** | `typescript` `~5.8.2`, `vite` `^6.2.3`, `@vitejs/plugin-react` `^5.0.4` |

---

## Project Structure

```text
├── index.html                    # Application HTML entry point
├── vite.config.ts                # Vite configuration (supports GITHUB_PAGES base path)
├── .github/workflows/deploy.yml  # GitHub Pages deployment workflow
└── src/
    ├── App.tsx                   # Main UI, presets, keyboard shortcuts & clipboard timer
    ├── types.ts                  # GeneratorOptions & HistoryItem interfaces
    ├── index.css                 # Tailwind CSS entry
    ├── utils/crypto.ts           # Unbiased CSPRNG, batch generator & strength estimator
    ├── data/wordlist.ts          # French mnemonic wordlist
    └── components/
        ├── StrengthMeter.tsx     # Entropy & crack-time visualization
        ├── PasswordAnalyzer.tsx  # External password strength inspector
        └── PasswordHistoryList.tsx # Session-only generated key history
```

---

## Installation & Usage

### Prerequisites
- **Node.js 18+** and **npm**

### Commands

```bash
git clone https://github.com/Emellane/Vault-X.git
cd Vault-X
npm install
npm run dev      # Start Vite dev server (http://localhost:3000)
```

Other available scripts in `package.json`:

```bash
npm run lint     # TypeScript check (tsc --noEmit)
npm run build    # Production bundle -> dist/
npm run preview  # Preview production build locally
```

---

## Deployment

- **Live Demo:** Hosted on GitHub Pages at [emellane.github.io/Vault-X](https://emellane.github.io/Vault-X/).
- To build specifically for GitHub Pages subpath (`/Vault-X/`):
  ```bash
  GITHUB_PAGES=true npm run build
  ```

---

## Security & Notes

- **Zero Network Transmission:** All password generation and analysis runs locally in browser memory.
- **No Persistent Secret Storage:** Generated history is kept only in React component state for the active session.
- **Automated Tests:** No automated test suite is currently included in the repository (`npm run lint` runs TypeScript type checking).

---

## Contributing & License

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and [good first issues](https://github.com/Emellane/Vault-X/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
Licensed under the **MIT License** — see [LICENSE](LICENSE).
