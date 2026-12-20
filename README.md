# Vault-X

A modern password & passphrase generator and strength analyzer built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Features

- **Cryptographic Password Generation** — Client-side random generation (`crypto.ts`) with customizable character sets and length.
- **Passphrase Support** — Wordlist-based passphrase generation (`wordlist.ts`).
- **Strength Meter & Analyzer** — Real-time password strength evaluation (`StrengthMeter.tsx`, `PasswordAnalyzer.tsx`).
- **Generation History** — Quick access to recently generated passwords (`PasswordHistoryList.tsx`).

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
