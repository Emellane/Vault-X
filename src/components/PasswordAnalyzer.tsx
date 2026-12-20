import { useState, useMemo, useEffect } from 'react';
import { estimateStrength, checkPwnedPassword } from '../utils/crypto';
import { PwnedCheckResult } from '../types';
import {
  Shield,
  Eye,
  EyeOff,
  Clipboard,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Loader2,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';

interface PasswordAnalyzerProps {
  onCopyAndPasswordToast: (password: string) => void;
}

export default function PasswordAnalyzer({ onCopyAndPasswordToast }: PasswordAnalyzerProps) {
  const [inputPassword, setInputPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pwnedLoading, setPwnedLoading] = useState(false);
  const [pwnedResult, setPwnedResult] = useState<PwnedCheckResult | null>(null);
  const [pwnedError, setPwnedError] = useState<string | null>(null);

  const strength = useMemo(() => estimateStrength(inputPassword), [inputPassword]);

  // Réinitialiser le résultat HIBP dès que le mot de passe change
  useEffect(() => {
    setPwnedResult(null);
    setPwnedError(null);
  }, [inputPassword]);

  const handleCheckPwned = async () => {
    if (!inputPassword || pwnedLoading) return;
    setPwnedLoading(true);
    setPwnedError(null);
    try {
      const result = await checkPwnedPassword(inputPassword);
      setPwnedResult(result);
    } catch (err) {
      setPwnedError(err instanceof Error ? err.message : "Impossible de contacter HIBP.");
    } finally {
      setPwnedLoading(false);
    }
  };

  // Règles de sécurité pour l'analyse visuelle directe
  const rules = [
    { id: 'len', label: 'Au moins 12 caractères', test: (pwd: string) => pwd.length >= 12 },
    { id: 'upper', label: 'Lettre majuscule (A-Z)', test: (pwd: string) => /[A-Z]/.test(pwd) },
    { id: 'lower', label: 'Lettre minuscule (a-z)', test: (pwd: string) => /[a-z]/.test(pwd) },
    { id: 'num', label: 'Chiffre (0-9)', test: (pwd: string) => /[0-9]/.test(pwd) },
    { id: 'spec', label: 'Caractère spécial (!, @, #, etc.)', test: (pwd: string) => /[^A-Za-z0-9]/.test(pwd) },
  ];

  return (
    <div className="bg-[#0d0d0d] border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative" id="password-analyzer-card">
      <div className="flex items-center gap-3 pb-4 border-b border-white/5 mb-5 font-display">
        <div className="p-2 bg-pink-500/10 rounded-xl text-pink-400">
          <Shield className="w-5 h-5 text-pink-400" />
        </div>
        <div>
          <h3 className="font-semibold text-base text-slate-200 uppercase tracking-wider">
            Analyseur de mot de passe
          </h3>
          <p className="text-xs text-white/30">Testez la robustesse et les fuites connues</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Input area */}
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={inputPassword}
            onChange={(e) => setInputPassword(e.target.value)}
            placeholder="Saisissez un mot de passe à tester..."
            className="w-full bg-[#050505] border border-white/10 focus:border-pink-500/55 hover:border-white/15 focus:outline-none focus:ring-2 focus:ring-pink-500/10 text-slate-200 placeholder:text-white/20 px-4 py-3.5 rounded-xl font-mono text-sm tracking-wider transition-all pr-24"
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {inputPassword && (
              <>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                  title={showPassword ? "Masquer" : "Afficher"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onCopyAndPasswordToast(inputPassword)}
                  className="p-1.5 rounded-lg text-white/40 hover:text-pink-400 hover:bg-white/5 transition-colors cursor-pointer"
                  title="Copier"
                >
                  <Clipboard className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Dynamic analysis state */}
        {inputPassword ? (
          <div className="space-y-4">
            {/* Visual Bar score */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-mono text-white/40 uppercase">Évaluation :</span>
                <span className={`font-mono font-bold uppercase tracking-wider ${strength.textColor}`}>
                  {strength.label}
                </span>
              </div>
              <div className="h-2 bg-[#050505] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${strength.color}`}
                  style={{ width: `${(strength.score / 5) * 100}%` }}
                />
              </div>
            </div>

            {/* Micro details */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#050505] p-3 rounded-xl border border-white/5">
                <span className="block text-[10px] text-white/30 font-mono uppercase">Entropie</span>
                <span className="font-mono font-bold text-slate-300">{strength.entropy} bits</span>
              </div>
              <div className="bg-[#050505] p-3 rounded-xl border border-white/5">
                <span className="block text-[10px] text-white/30 font-mono uppercase">Temps de crack</span>
                <span className="font-mono font-bold text-slate-300 leading-tight block truncate" title={strength.crackTimeDisplay}>
                  {strength.crackTimeDisplay}
                </span>
              </div>
            </div>

            {/* Pattern warnings */}
            {strength.warnings && strength.warnings.length > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-400 text-[11px] font-mono uppercase font-bold">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Vulnérabilités détectées
                </div>
                <ul className="space-y-1 text-xs text-amber-200/80">
                  {strength.warnings.map((warn, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{warn}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* HIBP k-anonymity breach check (opt-in) */}
            <div className="bg-[#050505] border border-white/10 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="block text-[11px] font-bold text-slate-200">Vérification de fuites (HIBP)</span>
                  <span className="block text-[10px] text-white/35 font-mono">
                    k-anonymat : seuls 5 car. du hash SHA-1 sont transmis
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCheckPwned}
                  disabled={pwnedLoading}
                  className="px-3 py-1.5 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-300 text-[11px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {pwnedLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  Tester
                </button>
              </div>

              {pwnedError && (
                <p className="text-[11px] text-red-400 font-mono">{pwnedError}</p>
              )}

              {pwnedResult && (
                pwnedResult.pwned ? (
                  <div className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg p-2.5">
                    <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span>
                      Compromis ! Trouvé <strong>{pwnedResult.count.toLocaleString('fr-FR')} fois</strong> dans des bases de données piratées. Ne l'utilisez pas.
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Aucune fuite connue détectée dans Have I Been Pwned.</span>
                  </div>
                )
              )}
            </div>

            {/* Checklist of rules */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <p className="text-xs font-mono text-white/40 uppercase">Critères validés :</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {rules.map((rule) => {
                  const passed = rule.test(inputPassword);
                  return (
                    <div key={rule.id} className="flex items-center gap-2 text-xs text-white/50">
                      {passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-white/20 shrink-0" />
                      )}
                      <span className={passed ? 'text-white/80 font-medium' : 'text-white/30 line-through'}>
                        {rule.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-white/30 text-xs">
            Saisissez un mot de passe ci-dessus pour évaluer sa force, son entropie et sa vulnérabilité en temps réel.
          </div>
        )}
      </div>
    </div>
  );
}
