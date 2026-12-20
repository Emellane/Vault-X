import { useState } from 'react';
import { HistoryItem } from '../types';
import { Clipboard, Eye, EyeOff, Trash2, ShieldCheck, History, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PasswordHistoryListProps {
  history: HistoryItem[];
  onClearAll: () => void;
  onDeleteItem: (id: string) => void;
  onCopyAndPasswordToast: (password: string) => void;
}

export default function PasswordHistoryList({
  history,
  onClearAll,
  onDeleteItem,
  onCopyAndPasswordToast,
}: PasswordHistoryListProps) {
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const toggleReveal = (id: string) => {
    const nextRevealed = new Set(revealedIds);
    if (nextRevealed.has(id)) {
      nextRevealed.delete(id);
    } else {
      nextRevealed.add(id);
    }
    setRevealedIds(nextRevealed);
  };

  const getStrengthColor = (label: string) => {
    switch (label) {
      case 'Militaire':
        return 'text-cyan-400 bg-cyan-950/40 border-cyan-900/50';
      case 'Robuste':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-900/50';
      case 'Moyen':
        return 'text-amber-400 bg-amber-950/40 border-amber-900/50';
      case 'Faible':
        return 'text-orange-400 bg-orange-950/40 border-orange-900/50';
      default:
        return 'text-red-400 bg-red-950/40 border-red-900/50';
    }
  };

  return (
    <div className="bg-[#0d0d0d] border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative" id="password-history-card">
      <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4">
        <div className="flex items-center gap-2.5">
          <History className="w-5 h-5 text-cyan-400" />
          <h3 className="font-display font-semibold text-base text-slate-200 uppercase tracking-wider">
            Historique local sécurisé
          </h3>
          <span className="text-xs bg-[#050505] text-cyan-300 font-mono px-2 py-0.5 rounded-full border border-white/10">
            {history.length}
          </span>
        </div>
        
        {history.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs font-semibold text-white/50 hover:text-red-400 transition-colors py-1.5 px-3 rounded-lg hover:bg-red-950/20 border border-transparent hover:border-red-900/30 flex items-center gap-1.5 cursor-pointer lowercase font-mono tracking-wider"
            id="clear-all-history-btn"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Vider
          </button>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-12 px-4 flex flex-col items-center justify-center text-slate-500"
          >
            <div className="bg-[#050505] p-4 rounded-full border border-white/5 mb-3 text-slate-600">
              <Sparkles className="w-6 h-6 text-cyan-500/50" />
            </div>
            <p className="text-sm font-medium text-white/40">Aucun mot de passe généré pour l'instant</p>
            <p className="text-xs text-white/20 mt-1">Vos clés générées s'afficheront ici en toute confidentialité.</p>
          </motion.div>
        ) : (
          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {history.map((item) => {
              const isRevealed = revealedIds.has(item.id);
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#050505] border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-4 group hover:border-white/15 transition-all"
                >
                  <div className="flex-1 min-w-0 space-y-1.5">
                    {/* Password display / masked */}
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm tracking-wider font-semibold break-all text-slate-100 selection:bg-cyan-500/30">
                        {isRevealed ? item.password : '••••••••••••••••'}
                      </span>
                    </div>

                    {/* Meta info */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[10px] text-white/30 font-mono">
                        {new Date(item.createdAt).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </span>
                      <span className="text-white/10">•</span>
                      <span className="text-[10px] text-white/45 font-mono">
                        L: {item.length}
                      </span>
                      <span className="text-white/10">•</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full border font-mono font-bold tracking-wide uppercase ${getStrengthColor(item.strengthLabel)}`}>
                        {item.strengthLabel}
                      </span>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1 opacity-90 sm:opacity-40 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => toggleReveal(item.id)}
                      className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                      title={isRevealed ? "Masquer" : "Afficher"}
                    >
                      {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => onCopyAndPasswordToast(item.password)}
                      className="p-1.5 rounded-lg text-white/45 hover:text-cyan-400 hover:bg-white/10 transition-all cursor-pointer"
                      title="Copier"
                    >
                      <Clipboard className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-white/10 transition-all cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
