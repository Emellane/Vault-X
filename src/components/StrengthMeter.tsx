import { motion } from 'motion/react';
import { PasswordStrength } from '../types';
import { ShieldCheck, ShieldAlert, Cpu, Hourglass, Info } from 'lucide-react';

interface StrengthMeterProps {
  strength: PasswordStrength;
}

export default function StrengthMeter({ strength }: StrengthMeterProps) {
  const segments = [1, 2, 3, 4, 5];

  // Déterminer l'icône de sécurité
  const renderShieldIcon = () => {
    if (strength.score >= 4) {
      return <ShieldCheck className={`w-10 h-10 ${strength.textColor} animate-pulse`} />;
    }
    return <ShieldAlert className={`w-10 h-10 ${strength.textColor}`} />;
  };

  return (
    <div className="bg-[#0d0d0d] border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md" id="strength-meter-card">
      {/* Background glow matching strength color */}
      <div className={`absolute -right-16 -top-16 w-32 h-32 rounded-full blur-3xl opacity-15 transition-all duration-500 ${strength.color}`} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-2xl ${strength.bgColor} transition-colors duration-500`}>
            {renderShieldIcon()}
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-white/40 font-bold font-display">Robustesse</p>
            <h3 className={`text-2xl font-display font-semibold ${strength.textColor} tracking-tight transition-colors duration-500`}>
              {strength.label}
            </h3>
          </div>
        </div>

        <div className="bg-[#050505] px-4 py-3 rounded-xl border border-white/10 flex items-center gap-6">
          <div className="text-center">
            <span className="block text-[10px] uppercase tracking-widest text-white/40 font-bold">Entropie</span>
            <span className="text-lg font-mono font-bold text-slate-200">
              {strength.entropy} <span className="text-xs text-slate-500">bits</span>
            </span>
          </div>
          <div className="w-[1px] h-8 bg-white/10" />
          <div className="text-center">
            <span className="block text-[10px] uppercase tracking-widest text-white/40 font-bold">Score</span>
            <span className="text-lg font-mono font-bold text-slate-200">{strength.score}/5</span>
          </div>
        </div>
      </div>

      {/* Segments indicateurs de force */}
      <div className="my-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">Indicateurs de sécurité</span>
        </div>
        <div className="grid grid-cols-5 gap-2 h-2">
          {segments.map((index) => {
            const isActive = index <= strength.score;
            return (
              <div
                key={index}
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  isActive ? strength.color + ' shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-white/10'
                }`}
                style={{
                  opacity: isActive ? 1 : 0.3,
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Temps de piratage */}
        <div className="bg-[#050505] border border-white/5 p-4 rounded-xl space-y-2">
          <div className="flex items-center gap-2 text-white/50">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Temps estimé pour craquer</span>
          </div>
          <p className="text-base font-mono font-medium text-slate-200 leading-snug break-words">
            {strength.crackTimeDisplay}
          </p>
          <div className="flex items-center gap-1.5 text-[10px] text-white/35">
            <Hourglass className="w-3 h-3" />
            <span>Basé sur 100 milliards d'essais/s hors-ligne</span>
          </div>
        </div>

        {/* Retours conseillés */}
        <div className="bg-[#050505] border border-white/5 p-4 rounded-xl space-y-2 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-white/50 mb-1">
            <Info className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] uppercase tracking-widest font-bold">Analyse & Recommandations</span>
          </div>
          <ul className="text-xs text-white/60 space-y-1">
            {strength.feedback.map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-1"
              >
                <span className="text-emerald-400 mt-0.5 mr-1">•</span>
                <span className="leading-relaxed">{item}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
