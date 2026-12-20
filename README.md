# Vault-X

A modern client-side password & passphrase generator and strength analyzer built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Screenshots

| Generator & Strength Meter | Passphrase Mode & Analyzer |
| :---: | :---: |
| ![Vault-X Generator](docs/screenshot.png) | ![Vault-X Passphrase & Analyzer](docs/screenshot-passphrase.png) |

<details>
<summary><strong>More screenshots: Vault Preset & Batch Generation (LOT ×5)</strong></summary>

![Vault-X Batch Generation](docs/screenshot-batch.png)

</details>

## Features

- **Cryptographic Generation** — Client-side random password generation (`crypto.ts`) with configurable length, character sets, and exclusion of similar/ambiguous characters.
- **Passphrase Mode** — Wordlist-based passphrase generator with customizable word count and separator (`wordlist.ts`).
- **Batch Generation** — Generate multiple passwords at once for quick provisioning.
- **Real-Time Strength Analyzer** — Live entropy/strength meter and detailed password analysis (`StrengthMeter`, `PasswordAnalyzer`).
- **Clipboard Auto-Clear & History** — 30-second automatic clipboard clearing countdown, reveal/scramble toggle, and session generation history (`PasswordHistoryList`).

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Motion, Lucide Icons

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/Emellane/Vault-X.git
   cd Vault-X
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
