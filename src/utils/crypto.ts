import { GeneratorOptions, PasswordStrength, PwnedCheckResult, StrengthLabel } from '../types';
import { UNIQUE_FRENCH_WORDS } from '../data/wordlist';

const WORDLIST_SET = new Set(UNIQUE_FRENCH_WORDS);
const PASSPHRASE_SYMBOLS = "!@#$%^&*?";

/**
 * Génère un entier aléatoire cryptographiquement sûr dans [0, max[
 * sans biais modulo grâce au rejet (rejection sampling) sur Uint32Array.
 */
function secureRandom(max: number): number {
  if (max <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
    const array = new Uint32Array(1);
    const maxUint32 = 0x100000000; // 2^32
    const limit = Math.floor(maxUint32 / max) * max;
    let rand: number;
    do {
      window.crypto.getRandomValues(array);
      rand = array[0];
    } while (rand >= limit);
    return rand % max;
  }
  return Math.floor(Math.random() * max);
}

/**
 * Mélange un tableau de manière cryptographiquement sûre (Fisher-Yates)
 */
function secureShuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = secureRandom(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Génère un mot de passe robuste basé sur les critères fournis
 */
export function generatePassword(options: GeneratorOptions): string {
  if (options.mode === 'passphrase') {
    const chosenWords: string[] = [];
    const poolSize = UNIQUE_FRENCH_WORDS.length;
    const targetCount = Math.max(1, Math.min(options.passphraseWordCount, poolSize));

    const usedIndices = new Set<number>();
    while (chosenWords.length < targetCount) {
      const index = secureRandom(poolSize);
      if (!usedIndices.has(index)) {
        usedIndices.add(index);
        const rawWord = UNIQUE_FRENCH_WORDS[index];
        chosenWords.push(rawWord.charAt(0).toUpperCase() + rawWord.slice(1));
      }
    }

    let basePhrase = chosenWords.join(options.passphraseSeparator);

    if (options.useNumbers) {
      const num = secureRandom(90) + 10; // 10 à 99
      basePhrase += `${options.passphraseSeparator}${num}`;
    }

    if (options.useSymbols) {
      const sym = PASSPHRASE_SYMBOLS.charAt(secureRandom(PASSPHRASE_SYMBOLS.length));
      basePhrase += sym;
    }

    return basePhrase;
  }

  // Définition des jeux de caractères de base
  let uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
  let numberChars = "0123456789";
  let symbolChars = "!@#$%^&*()_+-=[]{}|;:',./<>?";

  // Exclusion des caractères visuellement similaires : i, l, 1, I, o, 0, O, |
  if (options.excludeSimilar) {
    uppercaseChars = uppercaseChars.replace(/[IO]/g, "");
    lowercaseChars = lowercaseChars.replace(/[ilo]/g, "");
    numberChars = numberChars.replace(/[01]/g, "");
    symbolChars = symbolChars.replace(/[|]/g, "");
  }

  // Exclusion des symboles ambigus pour éviter les erreurs d'encodage ou de saisie
  if (options.excludeAmbiguous) {
    symbolChars = symbolChars.replace(/[{}[\]()/'"`~,;:.<>\\|]/g, "");
  }

  let charPool = "";
  const guaranteedChars: string[] = [];

  if (options.useUppercase && uppercaseChars.length > 0) {
    charPool += uppercaseChars;
    guaranteedChars.push(uppercaseChars.charAt(secureRandom(uppercaseChars.length)));
  }
  if (options.useLowercase && lowercaseChars.length > 0) {
    charPool += lowercaseChars;
    guaranteedChars.push(lowercaseChars.charAt(secureRandom(lowercaseChars.length)));
  }
  if (options.useNumbers && numberChars.length > 0) {
    charPool += numberChars;
    guaranteedChars.push(numberChars.charAt(secureRandom(numberChars.length)));
  }
  if (options.useSymbols && symbolChars.length > 0) {
    charPool += symbolChars;
    guaranteedChars.push(symbolChars.charAt(secureRandom(symbolChars.length)));
  }

  if (charPool.length === 0) {
    charPool = lowercaseChars;
  }

  const targetLength = Math.max(4, Math.min(128, options.length));
  const resultChars: string[] = guaranteedChars.slice(0, targetLength);

  while (resultChars.length < targetLength) {
    const randIdx = secureRandom(charPool.length);
    resultChars.push(charPool.charAt(randIdx));
  }

  return secureShuffle(resultChars).join("");
}

/**
 * Génère un lot de mots de passe uniques
 */
export function generateBatchPasswords(options: GeneratorOptions, count = 5): string[] {
  const results: string[] = [];
  const seen = new Set<string>();
  let attempts = 0;
  const maxAttempts = count * 5;

  while (results.length < count && attempts < maxAttempts) {
    const pwd = generatePassword(options);
    if (!seen.has(pwd)) {
      seen.add(pwd);
      results.push(pwd);
    }
    attempts++;
  }
  return results;
}

/**
 * Analyse les motifs faibles (suites clavier, répétitions, séquences, dates)
 */
function detectWeakPatterns(password: string): { penalty: number; warnings: string[] } {
  const warnings: string[] = [];
  let penalty = 0;
  const lower = password.toLowerCase();

  // Répétitions de caractères identiques (ex: aaa, 1111)
  const repeatMatches = password.match(/(.)\1{2,}/g);
  if (repeatMatches) {
    penalty += repeatMatches.length * 12;
    warnings.push("Contient des répétitions de caractères identiques (ex. aaa, 111).");
  }

  // Suites clavier AZERTY / QWERTY
  const keyboardWalks = [
    "azerty", "qsdfg", "wxcvb", "qwerty", "asdfg", "zxcvb",
    "poiuy", "lkjhg", "mnbvc", "azer", "qwer", "qsdf", "asdf"
  ];
  if (keyboardWalks.some(walk => lower.includes(walk))) {
    penalty += 20;
    warnings.push("Contient une suite de touches clavier prévisible (AZERTY/QWERTY).");
  }

  // Séquences alphanumériques évidentes
  const sequentialPatterns = [
    "0123", "1234", "2345", "3456", "4567", "5678", "6789",
    "9876", "8765", "7654", "6543", "5432", "4321", "3210",
    "abcd", "bcde", "cdef", "defg", "dcba"
  ];
  if (sequentialPatterns.some(seq => lower.includes(seq))) {
    penalty += 16;
    warnings.push("Contient une séquence logique facile à deviner (1234, abcd...).");
  }

  // Mots courants ultra-ciblés par les dictionnaires d'attaque
  const commonPasswords = [
    "password", "motdepasse", "admin", "root", "bonjour",
    "welcome", "iloveyou", "secret", "login", "0000"
  ];
  if (commonPasswords.some(word => lower.includes(word))) {
    penalty += 22;
    warnings.push("Contient un mot fréquemment présent dans les dictionnaires d'attaque.");
  }

  // Années courantes (1950-2029)
  if (/(19[5-9]\d|20[0-2]\d)/.test(password)) {
    penalty += 10;
    warnings.push("Contient une année probable (facilement testée en force brute).");
  }

  return { penalty, warnings };
}

/**
 * Calcule l'entropie réaliste en bits d'un mot de passe ou d'une phrase de passe
 */
export function calculateEntropy(password: string, mode?: 'random' | 'passphrase'): {
  entropy: number;
  warnings: string[];
  isDetectedPassphrase: boolean;
} {
  if (!password) return { entropy: 0, warnings: [], isDetectedPassphrase: false };

  // Vérifier si le mot de passe est une phrase de passe issue du dictionnaire
  const tokens = password.split(/[-_./\s]+/).filter(Boolean);
  let matchedWordCount = 0;
  let extraBits = 0;

  if (tokens.length >= 2) {
    for (const token of tokens) {
      // Retirer un éventuel symbole final pour tester le mot
      const cleaned = token.replace(/[!@#$%^&*?]+$/, "");
      if (WORDLIST_SET.has(cleaned.toLowerCase())) {
        matchedWordCount++;
      } else if (/^\d{2,}$/.test(cleaned)) {
        extraBits += Math.log2(Math.pow(10, cleaned.length));
      } else if (cleaned.length > 0) {
        // Mot hors dictionnaire : on l'estime conservativement (~10 bits)
        extraBits += Math.min(14, cleaned.length * 2.2);
      }
      if (cleaned.length < token.length) {
        extraBits += Math.log2(PASSPHRASE_SYMBOLS.length);
      }
    }
  }

  const isDetectedPassphrase = mode === 'passphrase' || (matchedWordCount >= 2 && matchedWordCount >= tokens.length - 1);

  if (isDetectedPassphrase && matchedWordCount >= 1) {
    // Entropie réelle d'une phrase de passe : N * log2(taille_dictionnaire) + extras
    const bitsPerWord = Math.log2(UNIQUE_FRENCH_WORDS.length);
    const passphraseEntropy = matchedWordCount * bitsPerWord + extraBits;
    return {
      entropy: Math.max(0, Math.round(passphraseEntropy * 10) / 10),
      warnings: [],
      isDetectedPassphrase: true
    };
  }

  // Calcul standard pour un mot de passe aléatoire ou externe
  let hasUpper = false;
  let hasLower = false;
  let hasDigit = false;
  let hasSpecial = false;
  let hasExtended = false;

  const uniqueChars = new Set(password).size;

  for (let i = 0; i < password.length; i++) {
    const char = password[i];
    if (/[a-z]/.test(char)) hasLower = true;
    else if (/[A-Z]/.test(char)) hasUpper = true;
    else if (/[0-9]/.test(char)) hasDigit = true;
    else if (/[!@#$%^&*()_+\-=[\]{}|;:',./<>?]/.test(char)) hasSpecial = true;
    else hasExtended = true;
  }

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSpecial) poolSize += 29;
  if (hasExtended) poolSize += 15;
  if (poolSize === 0) poolSize = 26;

  let baseEntropy = password.length * Math.log2(poolSize);
  const warnings: string[] = [];

  if (password.length > 5) {
    const compressionRatio = uniqueChars / password.length;
    if (compressionRatio < 0.5) {
      baseEntropy *= (compressionRatio + 0.5);
      warnings.push("Faible diversité de caractères (beaucoup de doublons).");
    }

    const patternResult = detectWeakPatterns(password);
    baseEntropy -= patternResult.penalty;
    warnings.push(...patternResult.warnings);
  }

  return {
    entropy: Math.max(0, Math.round(baseEntropy * 10) / 10),
    warnings,
    isDetectedPassphrase: false
  };
}

/**
 * Estime le temps nécessaire pour craquer un mot de passe et retourne l'analyse complète
 */
export function estimateStrength(password: string, mode?: 'random' | 'passphrase'): PasswordStrength {
  const { entropy, warnings, isDetectedPassphrase } = calculateEntropy(password, mode);

  let score = 0;
  let label: StrengthLabel = "Très faible";
  let color = "bg-rose-500";
  let bgColor = "bg-rose-500/10";
  let textColor = "text-rose-400";
  const feedback: string[] = [];

  if (entropy < 35) {
    score = 1;
    label = "Très faible";
    color = "bg-red-500";
    bgColor = "bg-red-500/10";
    textColor = "text-red-400";
  } else if (entropy < 55) {
    score = 2;
    label = "Faible";
    color = "bg-orange-500";
    bgColor = "bg-orange-500/10";
    textColor = "text-orange-400";
  } else if (entropy < 75) {
    score = 3;
    label = "Moyen";
    color = "bg-amber-500";
    bgColor = "bg-amber-500/10";
    textColor = "text-amber-400";
  } else if (entropy < 95) {
    score = 4;
    label = "Robuste";
    color = "bg-emerald-500";
    bgColor = "bg-emerald-500/10";
    textColor = "text-emerald-400";
  } else {
    score = 5;
    label = "Militaire";
    color = "bg-cyan-500";
    bgColor = "bg-cyan-500/10";
    textColor = "text-cyan-400";
  }

  if (isDetectedPassphrase) {
    if (entropy < 55) {
      feedback.push("Ajoutez 1 à 2 mots supplémentaires (6+ mots recommandés pour un coffre-fort).");
    } else if (entropy < 75) {
      feedback.push("Bonne phrase de passe. Ajouter un mot ou des chiffres/symboles la rendra quasi inviolable.");
    } else {
      feedback.push("Excellente phrase de passe mnémonique à haute entropie.");
    }
  } else {
    if (password.length < 8) {
      feedback.push("Trop court : visez au minimum 12 à 16 caractères.");
    } else if (password.length < 12) {
      feedback.push("Longueur correcte, mais 14-16 caractères renforcent nettement la résistance.");
    } else {
      feedback.push("Longueur idéale et hautement sécurisée.");
    }

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasDigit = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    if (!hasUpper) feedback.push("Ajoutez des majuscules (A-Z) pour élargir l'espace de recherche.");
    if (!hasLower) feedback.push("Ajoutez des minuscules (a-z) pour varier le jeu de caractères.");
    if (!hasDigit) feedback.push("Insérez quelques chiffres (0-9) pour contrer la force brute.");
    if (!hasSpecial) feedback.push("Incorporez des symboles (@, !, $, etc.) pour maximiser l'entropie.");
  }

  // Temps estimé pour pirater (100 milliards d'essais/s hors-ligne)
  const attemptsPerSecond = 100_000_000_000;
  const totalStates = Math.pow(2, entropy);
  const secondsToCrack = totalStates / attemptsPerSecond;

  let crackTimeDisplay = "";

  if (secondsToCrack < 1) {
    crackTimeDisplay = "Instantané (< 1 seconde)";
  } else if (secondsToCrack < 60) {
    const sec = Math.round(secondsToCrack);
    crackTimeDisplay = `~ ${sec} seconde${sec > 1 ? 's' : ''}`;
  } else if (secondsToCrack < 3600) {
    const min = Math.round(secondsToCrack / 60);
    crackTimeDisplay = `~ ${min} minute${min > 1 ? 's' : ''}`;
  } else if (secondsToCrack < 86400) {
    const hr = Math.round(secondsToCrack / 3600);
    crackTimeDisplay = `~ ${hr} heure${hr > 1 ? 's' : ''}`;
  } else if (secondsToCrack < 2592000) {
    const days = Math.round(secondsToCrack / 86400);
    crackTimeDisplay = `~ ${days} jour${days > 1 ? 's' : ''}`;
  } else if (secondsToCrack < 31536000) {
    const months = Math.round(secondsToCrack / 2592000);
    crackTimeDisplay = `~ ${months} mois`;
  } else if (secondsToCrack < 3153600000) {
    const years = Math.round(secondsToCrack / 31536000);
    crackTimeDisplay = `~ ${years.toLocaleString('fr-FR')} an${years > 1 ? 's' : ''}`;
  } else if (secondsToCrack < 315360000000) {
    const centuries = Math.round(secondsToCrack / 3153600000);
    crackTimeDisplay = `~ ${centuries.toLocaleString('fr-FR')} siècle${centuries > 1 ? 's' : ''}`;
  } else {
    const billions = secondsToCrack / (31536000 * 1_000_000_000);
    if (billions < 1000) {
      const rounded = Math.max(1, Math.round(billions));
      crackTimeDisplay = `~ ${rounded.toLocaleString('fr-FR')} milliard${rounded > 1 ? 's' : ''} d'années`;
    } else {
      crackTimeDisplay = `Plus de 1 000 milliards d'années`;
    }
  }

  if (entropy >= 85 && warnings.length === 0) {
    feedback.length = 0;
    feedback.push("Excellent choix ! Résistant aux attaques par force brute modernes.");
  }

  return {
    score,
    label,
    color,
    bgColor,
    textColor,
    entropy,
    crackTimeDisplay,
    feedback,
    warnings
  };
}

/**
 * Vérifie de manière anonyme (k-anonymat SHA-1) si un mot de passe
 * apparaît dans des fuites connues via l'API Have I Been Pwned.
 * Seuls les 5 premiers caractères du hash SHA-1 sont envoyés.
 */
export async function checkPwnedPassword(password: string): Promise<PwnedCheckResult> {
  if (!password) return { pwned: false, count: 0 };
  if (typeof window === 'undefined' || !window.crypto?.subtle) {
    throw new Error("Web Crypto API indisponible dans ce navigateur.");
  }

  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await window.crypto.subtle.digest('SHA-1', data);
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();

  const prefix = hashHex.slice(0, 5);
  const suffix = hashHex.slice(5);

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { 'Add-Padding': 'true' }
  });

  if (!response.ok) {
    throw new Error(`Erreur réseau HIBP (${response.status})`);
  }

  const text = await response.text();
  const lines = text.split('\n');

  for (const line of lines) {
    const [lineSuffix, countStr] = line.trim().split(':');
    if (lineSuffix === suffix) {
      const count = parseInt(countStr, 10) || 0;
      return { pwned: count > 0, count };
    }
  }

  return { pwned: false, count: 0 };
}
