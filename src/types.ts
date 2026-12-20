/**
 * Types et interfaces pour le Générateur de Mots de Passe Robustes
 */

export interface GeneratorOptions {
  length: number;
  useUppercase: boolean;
  useLowercase: boolean;
  useNumbers: boolean;
  useSymbols: boolean;
  excludeSimilar: boolean; // Éviter i, l, 1, o, 0, O, etc.
  excludeAmbiguous: boolean; // Éviter { } [ ] ( ) / \ ' " ` ~ , ; : . < >
  mode: 'random' | 'passphrase';
  passphraseWordCount: number;
  passphraseSeparator: string;
}

export type StrengthLabel = 'Très faible' | 'Faible' | 'Moyen' | 'Robuste' | 'Militaire';

export interface PasswordStrength {
  score: number; // 0 à 5
  label: StrengthLabel;
  color: string; // Tailwind class
  bgColor: string; // Tailwind class pour fond
  textColor: string; // Tailwind class pour texte
  entropy: number; // Bits d'entropie
  crackTimeDisplay: string; // Temps estimé pour pirater
  feedback: string[]; // Recommandations en français
  warnings?: string[]; // Motifs faibles détectés (suites clavier, dates, répétitions)
}

export interface PwnedCheckResult {
  pwned: boolean;
  count: number;
}

export interface HistoryItem {
  id: string;
  password: string;
  strengthLabel: StrengthLabel;
  entropy: number;
  createdAt: string;
  length: number;
  mode: 'random' | 'passphrase';
}

export interface PasswordRule {
  id: string;
  label: string;
  tested: boolean;
  passed: boolean;
}
