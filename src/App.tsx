import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RefreshCcw,
  Copy,
  Check,
  Shield,
  Sliders,
  History,
  KeyRound,
  Eye,
  EyeOff,
  Zap,
  Sparkles,
  Smartphone,
  BookOpen,
  Layers,
  Timer,
  CopyCheck,
  X
} from 'lucide-react';
import { GeneratorOptions, HistoryItem } from './types';
import { generatePassword, generateBatchPasswords, estimateStrength } from './utils/crypto';
import StrengthMeter from './components/StrengthMeter';
import PasswordHistoryList from './components/PasswordHistoryList';
import PasswordAnalyzer from './components/PasswordAnalyzer';

const INITIAL_OPTIONS: GeneratorOptions = {
  length: 16,
  useUppercase: true,
  useLowercase: true,
  useNumbers: true,
  useSymbols: true,
  excludeSimilar: false,
  excludeAmbiguous: false,
  mode: 'random',
  passphraseWordCount: 5,
  passphraseSeparator: '-'
};

const CLIPBOARD_CLEAR_SECONDS = 30;

export default function App() {
  const [options, setOptions] = useState<GeneratorOptions>(INITIAL_OPTIONS);
  const [password, setPassword] = useState('');
  const [scrambledPassword, setScrambledPassword] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [showPlainPassword, setShowPlainPassword] = useState(true);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'analyzer'>('history');

  // Batch generation state
  const [batchPasswords, setBatchPasswords] = useState<string[]>([]);
  const [showBatch, setShowBatch] = useState(false);

  // Auto-clear clipboard state
  const [autoClearEnabled, setAutoClearEnabled] = useState(true);
  const [clipboardCountdown, setClipboardCountdown] = useState<number | null>(null);

  // Custom styled stateful toast with clean timer ref
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyResetTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  // Save a password to history (deduplicated against the most recent entry)
  const recordHistory = useCallback((pwd: string, mode: 'random' | 'passphrase') => {
    if (!pwd) return;
    const strength = estimateStrength(pwd, mode);
    const newHistoryItem: HistoryItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
      password: pwd,
      strengthLabel: strength.label,
      entropy: strength.entropy,
      createdAt: new Date().toISOString(),
      length: pwd.length,
      mode
    };

    setHistory(prev => {
      if (prev.length > 0 && prev[0].password === pwd) {
        return prev;
      }
      const updated = [newHistoryItem, ...prev.filter(item => item.password !== pwd)].slice(0, 20);
      localStorage.setItem('krupton_pwd_history', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Trigger password generation
  const handleGenerate = useCallback((customOpts?: GeneratorOptions, saveToHistory = true) => {
    const opts = customOpts || options;
    const newPassword = generatePassword(opts);
    setPassword(newPassword);

    if (saveToHistory) {
      recordHistory(newPassword, opts.mode);
    }
    return newPassword;
  }, [options, recordHistory]);

  // Copy to clipboard handler with optional 30s auto-clear
  const handleCopyToClipboard = useCallback(async (textToCopy: string, recordMode?: 'random' | 'passphrase') => {
    if (!textToCopy) return;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      if (recordMode) {
        recordHistory(textToCopy, recordMode);
      }
      showToast(
        autoClearEnabled
          ? `Copié ! Effacement auto dans ${CLIPBOARD_CLEAR_SECONDS}s.`
          : "Copié dans le presse-papiers !"
      );

      if (copyResetTimerRef.current) {
        window.clearTimeout(copyResetTimerRef.current);
      }
      copyResetTimerRef.current = window.setTimeout(() => setIsCopied(false), 1800);

      if (autoClearEnabled) {
        setClipboardCountdown(CLIPBOARD_CLEAR_SECONDS);
      } else {
        setClipboardCountdown(null);
      }
    } catch (err) {
      console.error("Échec de la copie", err);
      showToast("Impossible d'accéder au presse-papiers.");
    }
  }, [autoClearEnabled, recordHistory, showToast]);

  // One-click Generate & Copy
  const handleGenerateAndCopy = useCallback(async () => {
    const fresh = handleGenerate(options, true);
    if (fresh) {
      await handleCopyToClipboard(fresh);
    }
  }, [handleGenerate, options, handleCopyToClipboard]);

  // Generate a batch of 5 passwords
  const handleGenerateBatch = useCallback(() => {
    const batch = generateBatchPasswords(options, 5);
    setBatchPasswords(batch);
    setShowBatch(true);
    showToast("Lot de 5 clés sécurisées généré.");
  }, [options, showToast]);

  // Clipboard countdown effect
  useEffect(() => {
    if (clipboardCountdown === null) return;
    if (clipboardCountdown <= 0) {
      navigator.clipboard.writeText('').catch(() => {});
      setClipboardCountdown(null);
      showToast("Presse-papiers effacé automatiquement.");
      return;
    }

    const timer = window.setTimeout(() => {
      setClipboardCountdown(prev => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [clipboardCountdown, showToast]);

  // Scramble animation effect whenever password changes
  useEffect(() => {
    if (!password) return;

    let active = true;
    let iteration = 0;
    const scrambleSpeed = 20;
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";

    const interval = window.setInterval(() => {
      if (!active) return;

      setScrambledPassword(
        password
          .split("")
          .map((char, index) => {
            if (index < iteration) {
              return char;
            }
            return glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          })
          .join("")
      );

      if (iteration >= password.length) {
        window.clearInterval(interval);
      }

      iteration += Math.max(1, Math.ceil(password.length / 10));
    }, scrambleSpeed);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [password]);

  // Load history once on mount
  useEffect(() => {
    const saved = localStorage.getItem('krupton_pwd_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Impossible de charger l'historique", e);
      }
    }
  }, []);

  // Sync preview whenever options change (does NOT spam history on slider drag)
  useEffect(() => {
    const hasAtLeastOneSet = options.useUppercase || options.useLowercase || options.useNumbers || options.useSymbols;
    if (options.mode === 'random' && !hasAtLeastOneSet) {
      return;
    }
    const previewPwd = generatePassword(options);
    setPassword(previewPwd);
  }, [
    options.length,
    options.useUppercase,
    options.useLowercase,
    options.useNumbers,
    options.useSymbols,
    options.excludeSimilar,
    options.excludeAmbiguous,
    options.mode,
    options.passphraseWordCount,
    options.passphraseSeparator
  ]);

  // Global keyboard shortcuts (Espace/R = générer, C = copier, H = masquer)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'Space' || e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleGenerate(options, true);
      } else if (e.key.toLowerCase() === 'c') {
        e.preventDefault();
        handleCopyToClipboard(password, options.mode);
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setShowPlainPassword(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleGenerate, handleCopyToClipboard, options, password]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyResetTimerRef.current) window.clearTimeout(copyResetTimerRef.current);
    };
  }, []);

  // Quick preset helper
  const applyPreset = (presetName: string) => {
    let newOpts = { ...options };
    if (presetName === 'max') {
      newOpts = {
        ...options,
        mode: 'random',
        length: 32,
        useUppercase: true,
        useLowercase: true,
        useNumbers: true,
        useSymbols: true,
        excludeSimilar: false,
        excludeAmbiguous: false
      };
    } else if (presetName === 'readable') {
      newOpts = {
        ...options,
        mode: 'random',
        length: 16,
        useUppercase: true,
        useLowercase: true,
        useNumbers: true,
        useSymbols: false,
        excludeSimilar: true,
        excludeAmbiguous: false
      };
    } else if (presetName === 'passphrase') {
      newOpts = {
        ...options,
        mode: 'passphrase',
        passphraseWordCount: 5,
        passphraseSeparator: '-',
        useNumbers: true,
        useSymbols: true
      };
    } else if (presetName === 'pin') {
      newOpts = {
        ...options,
        mode: 'random',
        length: 8,
        useUppercase: false,
        useLowercase: false,
        useNumbers: true,
        useSymbols: false,
        excludeSimilar: false,
        excludeAmbiguous: false
      };
    }
    setOptions(newOpts);
    showToast(`Configuration "${getPresetLabel(presetName)}" appliquée !`);
  };

  const getPresetLabel = (preset: string) => {
    switch (preset) {
      case 'max': return 'Coffre-Fort';
      case 'readable': return 'Facile à lire';
      case 'passphrase': return 'Phrase de passe';
      case 'pin': return 'Code PIN 8 chiffres';
      default: return '';
    }
  };

  const clearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem('krupton_pwd_history');
    showToast("Historique local entièrement effacé.");
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('krupton_pwd_history', JSON.stringify(updated));
      return updated;
    });
    showToast("Mot de passe supprimé de l'historique.");
  };

  const currentStrength = useMemo(
    () => estimateStrength(password, options.mode),
    [password, options.mode]
  );

  const renderStyledPassword = () => {
    if (!showPlainPassword) {
      return (
        <span className="text-slate-600 font-mono text-xl tracking-[0.35em] select-none">
          ••••••••••••••••••••••••
        </span>
      );
    }

    const currentDisplay = scrambledPassword || password;

    return (
      <span className="font-mono text-lg md:text-xl font-bold tracking-wide break-all text-slate-100 transition-all">
        {currentDisplay.split('').map((char, index) => {
          let classes = "text-slate-100";
          if (/[!@#$%^&*()_+\-=[\]{}|;:',./<>?]/.test(char)) {
            classes = "text-indigo-400 font-extrabold";
          } else if (/[0-9]/.test(char)) {
            classes = "text-emerald-400";
          } else if (/[A-Z]/.test(char)) {
            classes = "text-indigo-200";
          }
          return (
            <span key={index} className={`${classes} transition-all`}>
              {char}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#e0e0e0] py-12 px-4 selection:bg-cyan-500/30 selection:text-white overflow-x-hidden">

      {/* Background ambient mesh */}
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-900/5 rounded-full blur-[150px] pointer-events-none" />

      {/* Floating alert toasts */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-[#0d0d0d] border border-white/10 shadow-[0_10px_35px_rgba(0,0,0,0.8)] px-5 py-3 rounded-2xl flex items-center gap-3 font-mono"
          >
            <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs font-semibold text-white/80 tracking-wide">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">

        {/* Sleek Minimalist Header */}
        <header className="text-center space-y-3" id="app-header">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase font-mono tracking-widest text-cyan-400">
            <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            CSPRNG sans biais • 100% local
          </div>
          <h1 className="text-4xl md:text-5xl font-light tracking-tight text-white italic">
            Vault-X <span className="font-bold font-sans not-italic text-transparent bg-clip-text bg-gradient-to-r from-white to-white/65">Professional</span>
          </h1>
          <p className="max-w-xl mx-auto text-sm text-white/40 font-sans">
            Générateur de clés robustes hautement imprédictibles. Vos mots de passe ne quittent jamais votre navigateur.
          </p>
        </header>

        {/* Dynamic Security Presets */}
        <div className="max-w-xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2.5" id="presets-panel">
          <button
            onClick={() => applyPreset('max')}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all group text-center cursor-pointer ${
              options.length === 32 && options.mode === 'random'
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/10 text-white/60'
            }`}
          >
            <KeyRound className="w-4 h-4 group-hover:scale-110 transition-transform text-cyan-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Coffre-fort</span>
            <span className="text-[9px] font-mono text-white/40">32 car. + Spéciaux</span>
          </button>

          <button
            onClick={() => applyPreset('readable')}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all group text-center cursor-pointer ${
              options.length === 16 && !options.useSymbols && options.excludeSimilar
                ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/10 text-white/60'
            }`}
          >
            <BookOpen className="w-4 h-4 group-hover:scale-110 transition-transform text-purple-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Facile à lire</span>
            <span className="text-[9px] font-mono text-white/40">Sans similaires</span>
          </button>

          <button
            onClick={() => applyPreset('passphrase')}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all group text-center cursor-pointer ${
              options.mode === 'passphrase'
                ? 'bg-teal-500/10 border-teal-500/30 text-teal-400'
                : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/10 text-white/60'
            }`}
          >
            <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform text-teal-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Phrase de passe</span>
            <span className="text-[9px] font-mono text-white/40">5 Mots français</span>
          </button>

          <button
            onClick={() => applyPreset('pin')}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all group text-center cursor-pointer ${
              options.length === 8 && !options.useUppercase && !options.useLowercase && options.useNumbers
                ? 'bg-pink-500/10 border-pink-500/30 text-pink-400'
                : 'bg-white/5 hover:bg-white/10 border-white/5 hover:border-white/10 text-white/60'
            }`}
          >
            <Smartphone className="w-4 h-4 group-hover:scale-110 transition-transform text-pink-400" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Code PIN</span>
            <span className="text-[9px] font-mono text-white/40">8 Chiffres seuls</span>
          </button>
        </div>

        {/* 2-Column Core Layout */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">

          {/* LEFT COLUMN: Main Generator Control */}
          <div className="lg:col-span-7 space-y-6">

            {/* Password Preview Box */}
            <div className="bg-[#0d0d0d] border border-white/5 rounded-[30px] p-6 shadow-2xl relative overflow-hidden" id="pass-preview-container">
              <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent animate-pulse" />

              <div className="space-y-4">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold font-mono">
                    Clé Secrète Active
                  </span>
                  <div className="flex items-center gap-2">
                    {clipboardCountdown !== null && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText('').catch(() => {});
                          setClipboardCountdown(null);
                          showToast("Presse-papiers effacé.");
                        }}
                        className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-colors cursor-pointer"
                        title="Cliquer pour vider le presse-papiers maintenant"
                      >
                        <Timer className="w-3 h-3" />
                        Efface dans {clipboardCountdown}s
                      </button>
                    )}
                    <span className={`text-[10px] uppercase font-mono font-bold tracking-widest px-2.5 py-0.5 rounded-md border ${currentStrength.textColor} ${currentStrength.bgColor} border-white/5`}>
                      {currentStrength.label}
                    </span>
                  </div>
                </div>

                {/* Clickable password display */}
                <div
                  onClick={() => handleCopyToClipboard(password, options.mode)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCopyToClipboard(password, options.mode);
                  }}
                  title="Cliquer pour copier la clé"
                  className="bg-[#050505] border border-white/10 hover:border-cyan-500/30 rounded-2xl min-h-[76px] p-4 flex items-center justify-between gap-4 group transition-all cursor-pointer"
                >
                  <div className="flex-1 min-w-0 pr-1">
                    {renderStyledPassword()}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setShowPlainPassword(!showPlainPassword)}
                      className="p-2.5 rounded-xl text-white/50 hover:text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer"
                      title={showPlainPassword ? "Masquer (H)" : "Afficher (H)"}
                      id="view-toggle-btn"
                    >
                      {showPlainPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyToClipboard(password, options.mode)}
                      className="p-2.5 rounded-xl text-cyan-400 hover:text-cyan-300 bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer relative"
                      title="Copier le mot de passe (C)"
                      id="copy-to-clipboard-btn"
                    >
                      {isCopied ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Action buttons row */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGenerateAndCopy}
                      className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-white text-black hover:bg-cyan-100 active:scale-95 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-[0_10px_20px_rgba(255,255,255,0.05)]"
                      id="generate-and-copy-btn"
                    >
                      <CopyCheck className="w-3.5 h-3.5" />
                      Générer & Copier
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerate(options, true)}
                      className="flex items-center gap-2 py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 text-xs font-bold uppercase tracking-wider text-white/90 transition-all cursor-pointer"
                      id="regenerate-btn"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                      Générer
                    </button>

                    <button
                      type="button"
                      onClick={handleGenerateBatch}
                      className="flex items-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 active:scale-95 text-xs font-bold uppercase tracking-wider text-cyan-300 transition-all cursor-pointer"
                      title="Générer un lot de 5 mots de passe"
                      id="batch-generate-btn"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Lot ×5
                    </button>
                  </div>

                  {/* Auto-clear toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      setAutoClearEnabled(prev => !prev);
                      if (autoClearEnabled) setClipboardCountdown(null);
                    }}
                    className={`flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2.5 py-1.5 rounded-lg border transition-all cursor-pointer ${
                      autoClearEnabled
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                        : 'bg-white/5 border-white/10 text-white/35 hover:text-white/60'
                    }`}
                    title="Vider automatiquement le presse-papiers 30s après la copie"
                  >
                    <Timer className="w-3 h-3" />
                    Auto-efface 30s : {autoClearEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Keyboard shortcuts hint */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-[10px] font-mono text-white/30">
                  <div className="flex flex-wrap items-center gap-3">
                    <span><kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/60">Espace</kbd> Générer</span>
                    <span><kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/60">C</kbd> Copier</span>
                    <span><kbd className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-white/60">H</kbd> Masquer</span>
                  </div>
                  <span>Clic sur la clé = copie directe</span>
                </div>

                {/* Inline Batch Results Panel */}
                <AnimatePresence>
                  {showBatch && batchPasswords.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-3 pt-3 border-t border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
                            Lot de 5 clés générées
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyToClipboard(batchPasswords.join('\n'))}
                              className="text-[10px] font-mono uppercase font-bold px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 transition-colors cursor-pointer"
                            >
                              Tout copier
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowBatch(false)}
                              className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                              title="Fermer le lot"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          {batchPasswords.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between gap-2 bg-[#050505] border border-white/5 hover:border-white/15 rounded-xl px-3 py-2 transition-all"
                            >
                              <span className="font-mono text-xs text-slate-200 break-all">{item}</span>
                              <button
                                type="button"
                                onClick={() => handleCopyToClipboard(item, options.mode)}
                                className="p-1.5 rounded-lg text-white/45 hover:text-cyan-400 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                                title="Copier cette clé"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Config parameters Box */}
            <div className="bg-[#0d0d0d] border border-white/5 rounded-[30px] p-6 shadow-2xl space-y-6" id="generator-config">
              <div className="flex items-center gap-2 pb-4 border-b border-white/5">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h2 className="font-display font-semibold text-sm uppercase tracking-wider text-slate-200">
                  Paramètres personnalisés
                </h2>
              </div>

              {/* Mode Toggle Tabs */}
              <div className="grid grid-cols-2 p-1 bg-[#050505] rounded-xl border border-white/10">
                <button
                  onClick={() => setOptions({ ...options, mode: 'random' })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    options.mode === 'random'
                      ? 'bg-white/5 border border-white/10 text-cyan-400 shadow-md'
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  Aléatoire (Filtres)
                </button>
                <button
                  onClick={() => setOptions({ ...options, mode: 'passphrase' })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    options.mode === 'passphrase'
                      ? 'bg-white/5 border border-white/10 text-teal-400 shadow-md'
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  Mnémonique (Phrase)
                </button>
              </div>

              {/* DYNAMIC VIEW FOR RANDOM PASSWORD MODE */}
              {options.mode === 'random' ? (
                <div className="space-y-6">
                  {/* Password Length slider */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold">Longueur :</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="4"
                          max="128"
                          value={options.length}
                          onChange={(e) => {
                            const val = Math.max(4, Math.min(128, parseInt(e.target.value) || 12));
                            setOptions({ ...options, length: val });
                          }}
                          className="w-14 bg-[#050505] text-cyan-400 text-center font-mono font-bold text-sm py-1 border border-white/10 rounded-lg focus:outline-none focus:border-cyan-500/50"
                        />
                        <span className="text-xs font-mono text-white/30">caractères</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-mono text-white/20 font-bold">4</span>
                      <input
                        type="range"
                        min="4"
                        max="128"
                        value={options.length}
                        onChange={(e) => setOptions({ ...options, length: parseInt(e.target.value) })}
                        className="flex-1 accent-cyan-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-[10px] font-mono text-white/20 font-bold">128</span>
                    </div>
                  </div>

                  {/* Character Checklist Switches */}
                  <div className="space-y-4">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold">Ensemble de caractères</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <label className="flex items-center gap-3 bg-[#050505] p-3.5 rounded-xl border border-white/10 hover:border-white/15 cursor-pointer transition-all select-none">
                        <input
                          type="checkbox"
                          checked={options.useUppercase}
                          onChange={(e) => setOptions({ ...options, useUppercase: e.target.checked })}
                          className="w-4 h-4 rounded text-cyan-600 accent-cyan-500 bg-black border-white/20 focus:ring-0 cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="text-xs font-bold text-slate-200 block">Majuscules</span>
                          <span className="text-[10.5px] font-mono text-white/30 block mt-0.5">A-Z (ABC...)</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 bg-[#050505] p-3.5 rounded-xl border border-white/10 hover:border-white/15 cursor-pointer transition-all select-none">
                        <input
                          type="checkbox"
                          checked={options.useLowercase}
                          onChange={(e) => setOptions({ ...options, useLowercase: e.target.checked })}
                          className="w-4 h-4 rounded text-cyan-600 accent-cyan-500 bg-black border-white/20 focus:ring-0 cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="text-xs font-bold text-slate-200 block">Minuscules</span>
                          <span className="text-[10.5px] font-mono text-white/30 block mt-0.5">a-z (abc...)</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 bg-[#050505] p-3.5 rounded-xl border border-white/10 hover:border-white/15 cursor-pointer transition-all select-none">
                        <input
                          type="checkbox"
                          checked={options.useNumbers}
                          onChange={(e) => setOptions({ ...options, useNumbers: e.target.checked })}
                          className="w-4 h-4 rounded text-cyan-600 accent-cyan-500 bg-black border-white/20 focus:ring-0 cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="text-xs font-bold text-slate-200 block">Chiffres</span>
                          <span className="text-[10.5px] font-mono text-white/30 block mt-0.5">0-9 (123...)</span>
                        </div>
                      </label>

                      <label className="flex items-center gap-3 bg-[#050505] p-3.5 rounded-xl border border-white/10 hover:border-white/15 cursor-pointer transition-all select-none">
                        <input
                          type="checkbox"
                          checked={options.useSymbols}
                          onChange={(e) => setOptions({ ...options, useSymbols: e.target.checked })}
                          className="w-4 h-4 rounded text-cyan-600 accent-cyan-500 bg-black border-white/20 focus:ring-0 cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="text-xs font-bold text-slate-200 block">Symboles Spéciaux</span>
                          <span className="text-[10.5px] font-mono text-white/30 block mt-0.5">!@#$%^&*()_+...</span>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Clean readings parameters */}
                  <div className="pt-4 border-t border-white/5 space-y-3">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold">Filtres de Lisibilité</span>

                    <div className="space-y-2.5">
                      <label className="flex items-center justify-between p-2.5 bg-[#050505]/40 hover:bg-[#050505] rounded-xl border border-white/5 hover:border-white/10 transition-all cursor-pointer">
                        <div className="space-y-0.5 pr-4">
                          <span className="text-xs font-bold text-slate-300 block">Éviter les caractères similaires</span>
                          <span className="text-[10.5px] text-white/40 block leading-normal">
                            Élimine les glyphes ambigus visuellement : <code className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-cyan-300 font-mono">i, l, 1, I, o, 0, O</code>
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={options.excludeSimilar}
                          onChange={(e) => setOptions({ ...options, excludeSimilar: e.target.checked })}
                          className="w-4 h-4 rounded text-cyan-500 accent-cyan-500 bg-black border-white/20 focus:ring-0 cursor-pointer shrink-0"
                        />
                      </label>

                      <label className="flex items-center justify-between p-2.5 bg-[#050505]/40 hover:bg-[#050505] rounded-xl border border-white/5 hover:border-white/10 transition-all cursor-pointer">
                        <div className="space-y-0.5 pr-4">
                          <span className="text-xs font-bold text-slate-300 block">Éviter les symboles complexes</span>
                          <span className="text-[10.5px] text-white/40 block leading-normal">
                            Retire les symboles inconfortables ou limités : <code className="bg-white/5 border border-white/10 px-1.5 py-0.5 rounded text-cyan-300 font-mono">{"{ } [ ] ( ) / \\ ' \" ` ~ , ; : . < >"}</code>
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={options.excludeAmbiguous}
                          onChange={(e) => setOptions({ ...options, excludeAmbiguous: e.target.checked })}
                          className="w-4 h-4 rounded text-cyan-500 accent-cyan-500 bg-black border-white/20 focus:ring-0 cursor-pointer shrink-0"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                /* PASSPHRASE CONFIGURATION SLIDER */
                <div className="space-y-5">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold">Nombre de mots :</label>
                      <div className="flex items-center gap-1.5">
                        <span className="text-base font-mono font-bold text-teal-400">
                          {options.passphraseWordCount}
                        </span>
                        <span className="text-xs font-sans text-white/30">mots (~{Math.round(options.passphraseWordCount * 9)} bits)</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-mono text-white/20 font-bold">3</span>
                      <input
                        type="range"
                        min="3"
                        max="10"
                        value={options.passphraseWordCount}
                        onChange={(e) => setOptions({ ...options, passphraseWordCount: parseInt(e.target.value) })}
                        className="flex-1 accent-teal-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-[10px] font-mono text-white/20 font-bold">10</span>
                    </div>
                  </div>

                  {/* Words Separator Choice */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold block">Séparateur de mots :</label>
                    <div className="flex flex-wrap gap-2.5">
                      {['-', '_', '.', '/', ' '].map((sep) => (
                        <button
                          key={sep}
                          onClick={() => setOptions({ ...options, passphraseSeparator: sep })}
                          type="button"
                          className={`flex-1 min-w-[45px] py-2 border rounded-xl font-mono text-center font-bold text-sm transition-all cursor-pointer ${
                            options.passphraseSeparator === sep
                              ? 'bg-teal-950/20 border-teal-500/30 text-teal-400'
                              : 'bg-white/5 border-white/5 hover:border-white/10 text-white/50'
                          }`}
                        >
                          {sep === ' ' ? 'Espace' : sep}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add compliance extras */}
                  <div className="pt-3 border-t border-white/5 space-y-3">
                    <span className="block text-[10px] font-mono uppercase tracking-widest text-white/40 font-bold">Caractères de sécurité ajoutés (Fin de phrase)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex items-center gap-2.5 p-3 bg-[#050505] border border-white/10 hover:border-white/15 rounded-xl cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={options.useNumbers}
                          onChange={(e) => setOptions({ ...options, useNumbers: e.target.checked })}
                          className="w-4 h-4 rounded text-teal-500 accent-teal-500 bg-black border-white/10 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-slate-300">Inclure des chiffres (ex. -89)</span>
                      </label>

                      <label className="flex items-center gap-2.5 p-3 bg-[#050505] border border-white/10 hover:border-white/15 rounded-xl cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={options.useSymbols}
                          onChange={(e) => setOptions({ ...options, useSymbols: e.target.checked })}
                          className="w-4 h-4 rounded text-teal-500 accent-teal-500 bg-black border-white/10 focus:ring-0 cursor-pointer"
                        />
                        <span className="text-xs font-semibold text-slate-300">Caractère spécial (ex. ?)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Strength Evaluation, History & Custom Analyzer */}
          <div className="lg:col-span-5 space-y-6">

            {/* Dynamic Strength widget */}
            <StrengthMeter strength={currentStrength} />

            {/* Local Vault / Custom Analyzer tabbed panels */}
            <div className="space-y-4">
              <div className="bg-[#0d0d0d] border border-white/5 p-1 rounded-2xl flex items-center justify-between shadow-lg">
                <button
                  onClick={() => setActiveTab('history')}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    activeTab === 'history'
                      ? 'bg-white/5 border border-white/10 text-cyan-400'
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  Sécurisé ({history.length})
                </button>
                <button
                  onClick={() => setActiveTab('analyzer')}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    activeTab === 'analyzer'
                      ? 'bg-white/5 border border-white/10 text-pink-400'
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  Analyser externe
                </button>
              </div>

              {activeTab === 'history' ? (
                <PasswordHistoryList
                  history={history}
                  onClearAll={clearAllHistory}
                  onDeleteItem={deleteHistoryItem}
                  onCopyAndPasswordToast={(pwd) => handleCopyToClipboard(pwd)}
                />
              ) : (
                <PasswordAnalyzer onCopyAndPasswordToast={(pwd) => handleCopyToClipboard(pwd)} />
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
