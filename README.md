<div align="center">

# Vault-X

**Client-side cryptographic password & passphrase generator and real-time strength analyzer**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-10B981?style=for-the-badge&logo=githubpages&logoColor=white)](https://emellane.github.io/Vault-X/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/Emellane/Vault-X?style=for-the-badge&color=1e293b)](https://github.com/Emellane/Vault-X/stargazers)

</div>

---

## Overview

**Vault-X** is a zero-backend, privacy-first password and passphrase generator built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS 4**. Every secret is generated locally inside your browser using the Web Crypto API (`crypto.getRandomValues`) with unbiased rejection sampling—nothing is ever transmitted over the network.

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

## Key Features

- **100% Client-Side CSPRNG** — Unbiased cryptographic generation via `crypto.getRandomValues` (`src/utils/crypto.ts`).
- **Quick Presets & Custom Filters** — Instant presets (*Coffre-fort 32 car.*, *Facile à lire*, *Phrase de passe*, *Code PIN*) plus fine-grained length, character sets, and ambiguous/similar glyph exclusion.
- **Mnemonic Passphrase Mode** — French wordlist-based passphrases with configurable word count, separators, numbers, and symbols (`src/data/wordlist.ts`).
- **Batch Generation (`LOT ×5`)** — Generate and copy multiple high-entropy keys simultaneously.
- **Real-Time Strength Analyzer** — Live entropy calculation (bits), brute-force crack-time estimation, and actionable security feedback (`StrengthMeter.tsx`, `PasswordAnalyzer.tsx`).
- **Clipboard Auto-Clear & Shortcuts** — 30-second automatic clipboard clearing countdown, reveal/scramble toggle, keyboard shortcuts (`Space`, `C`, `H`), and local session history (`PasswordHistoryList.tsx`).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **UI & Animation** | React `19.0`, TypeScript `~5.8`, Tailwind CSS `4.1`, Motion `12.x`, Lucide Icons |
| **Build & Deployment** | Vite `6.2`, GitHub Pages (`gh-pages`) |

---

## Project Structure

```text
src/
├── App.tsx                       # Main generator UI, presets, shortcuts & clipboard timer
├── types.ts                      # GeneratorOptions & HistoryItem types
├── utils/crypto.ts               # Unbiased CSPRNG, batch generator & entropy estimator
├── data/wordlist.ts              # Mnemonic passphrase wordlist
└── components/
    ├── StrengthMeter.tsx         # Live entropy & crack-time meter
    ├── PasswordAnalyzer.tsx      # External password strength & leak analyzer
    └── PasswordHistoryList.tsx   # Local session history list
```

---

## Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/Emellane/Vault-X.git
   cd Vault-X
   ```
2. **Install dependencies**
   ```bash
   npm install
   ```
3. **Start the development server**
   ```bash
   npm run dev
   ```
4. **Build for production**
   ```bash
   npm run build
   ```

---

## Contributing

Contributions, bug reports, and feature requests are welcome!
See [CONTRIBUTING.md](CONTRIBUTING.md) and check the [good first issues](https://github.com/Emellane/Vault-X/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) to get started.

---

## License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.
