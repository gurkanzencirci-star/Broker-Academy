import React, { useMemo, useState } from 'react';
import { BookMarked, Brain, Plus, Star, Trash2 } from 'lucide-react';
import { GameEngine } from '../hooks/useGameEngine';
import { JournalEntry } from '../types';
import { formatMoney } from '../utils/formatters';

interface TradingJournalPanelProps {
  engine: GameEngine;
}

const STRATEGIES: JournalEntry['strategyTag'][] = [
  'Trend Takibi',
  'Kırılım (Breakout)',
  'Destek / Direnç',
  'Haber Tepkisi',
  'Scalping',
  'Plansız / FOMO',
];

const EMOTIONS: JournalEntry['emotion'][] = [
  'Sakin & Disiplinli',
  'Özgüvenli',
  'Heyecanlı / FOMO',
  'Tereddütlü',
  'İntikam İşlemi',
];

export const TradingJournalPanel: React.FC<TradingJournalPanelProps> = ({ engine }) => {
  const { state, addJournalEntry, deleteJournalEntry } = engine;

  const [symbol, setSymbol] = useState<string>(state.trades[0]?.symbol ?? 'BTC');
  const [side, setSide] = useState<'LONG' | 'SHORT' | 'SPOT'>('LONG');
  const [strategyTag, setStrategyTag] = useState<JournalEntry['strategyTag']>('Trend Takibi');
  const [emotion, setEmotion] = useState<JournalEntry['emotion']>('Sakin & Disiplinli');
  const [disciplineScore, setDisciplineScore] = useState<number>(4);
  const [note, setNote] = useState<string>('');

  const stats = useMemo(() => {
    const list = state.journalEntries;
    if (list.length === 0) {
      return { avgDiscipline: 0, calmPct: 0, topStrategy: 'Henüz kayıt yok' };
    }
    const avgDiscipline =
      (list.reduce((acc, e) => acc + e.disciplineScore, 0) / list.length) * 20;
    const calmCount = list.filter(
      (e) => e.emotion === 'Sakin & Disiplinli' || e.emotion === 'Özgüvenli'
    ).length;
    const calmPct = Math.round((calmCount / list.length) * 100);

    const freq: Record<string, number> = {};
    for (const e of list) freq[e.strategyTag] = (freq[e.strategyTag] ?? 0) + 1;
    const topStrategy =
      Object.entries(freq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Trend Takibi';

    return { avgDiscipline: Math.round(avgDiscipline), calmPct, topStrategy };
  }, [state.journalEntries]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    addJournalEntry({
      symbol: symbol.trim().toUpperCase() || 'BTC',
      side,
      strategyTag,
      emotion,
      disciplineScore,
      note: note.trim(),
    });
    setNote('');
  };

  return (
    <div className="surface-panel rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-base text-[#F8FAFC] flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-[#FCD535]" />
            Kurumsal İşlem Günlüğü & Trader Psikolojisi Analizi
          </h3>
          <p className="text-xs text-[#8BA3B8]">
            Hangi strateji ve duygu durumunda daha disiplinli karar aldığını kaydet; FOMO hatalarını sıfırla.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <div className="px-3 py-1.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <span className="font-sans text-[#848E9C] mr-1.5">Disiplin:</span>
            <strong className="text-[#FCD535]">%{stats.avgDiscipline}</strong>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <span className="font-sans text-[#848E9C] mr-1.5">Sakin Karar:</span>
            <strong className="text-[#0ECB81]">%{stats.calmPct}</strong>
          </div>
          <div className="hidden sm:block px-3 py-1.5 rounded-xl bg-[#0B0E11] border border-[#2B3139]">
            <span className="font-sans text-[#848E9C] mr-1.5">Ana Strateji:</span>
            <strong className="font-sans text-white">{stats.topStrategy}</strong>
          </div>
        </div>
      </div>

      {/* Add Journal Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-3"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="text-[10px] text-[#848E9C] block mb-1">Parite</label>
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              maxLength={10}
              className="w-full bg-[#181A20] border border-[#2B3139] rounded-lg px-2.5 py-1.5 font-mono text-xs text-white uppercase focus:outline-none focus:border-[#FCD535]"
            />
          </div>
          <div>
            <label className="text-[10px] text-[#848E9C] block mb-1">İşlem Yönü</label>
            <select
              value={side}
              onChange={(e) => setSide(e.target.value as 'LONG' | 'SHORT' | 'SPOT')}
              className="w-full bg-[#181A20] border border-[#2B3139] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#FCD535]"
            >
              <option value="LONG">LONG</option>
              <option value="SHORT">SHORT</option>
              <option value="SPOT">SPOT</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] text-[#848E9C] block mb-1">Strateji</label>
            <select
              value={strategyTag}
              onChange={(e) => setStrategyTag(e.target.value as JournalEntry['strategyTag'])}
              className="w-full bg-[#181A20] border border-[#2B3139] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#FCD535]"
            >
              {STRATEGIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-[#848E9C] block mb-1">Psikoloji</label>
            <select
              value={emotion}
              onChange={(e) => setEmotion(e.target.value as JournalEntry['emotion'])}
              className="w-full bg-[#181A20] border border-[#2B3139] rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#FCD535]"
            >
              {EMOTIONS.map((em) => (
                <option key={em} value={em}>
                  {em}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="İşlem notu / çıkarılan ders (ör. EMA21 desteğinden sabırla bekleyip stop kurallarına uydum)..."
            maxLength={180}
            className="flex-1 bg-[#181A20] border border-[#2B3139] rounded-lg px-3 py-2 text-xs text-white placeholder-[#848E9C] focus:outline-none focus:border-[#FCD535]"
          />

          <div className="flex items-center gap-1 bg-[#181A20] border border-[#2B3139] rounded-lg px-2.5 py-1.5 shrink-0">
            <span className="text-[10px] text-[#848E9C] mr-1">Disiplin:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDisciplineScore(n)}
                className="cursor-pointer"
                aria-label={`${n} yıldız`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    n <= disciplineScore ? 'fill-[#FCD535] text-[#FCD535]' : 'text-[#474D57]'
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!note.trim()}
            className="px-4 py-2 rounded-lg gold-gradient text-[#0B0E11] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Günlüğe Kaydet
          </button>
        </div>
      </form>

      {/* Journal Entries List */}
      {state.journalEntries.length === 0 ? (
        <div className="py-6 text-center text-xs text-[#848E9C] flex flex-col items-center gap-1.5">
          <Brain className="w-5 h-5 text-[#FCD535]" />
          <span>Henüz işlem günlüğü kaydın yok. İlk değerlendirmeni ekleyip +25 XP kazan!</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
          {state.journalEntries.map((entry) => {
            const isRiskyEmotion =
              entry.emotion === 'Heyecanlı / FOMO' || entry.emotion === 'İntikam İşlemi';
            return (
              <div
                key={entry.id}
                className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap text-xs">
                    <span className="font-display font-bold text-white">{entry.symbol}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        entry.side === 'LONG'
                          ? 'bg-[#0ECB81]/15 text-[#0ECB81]'
                          : entry.side === 'SHORT'
                          ? 'bg-[#F6465D]/15 text-[#F6465D]'
                          : 'bg-[#38BDF8]/15 text-[#38BDF8]'
                      }`}
                    >
                      {entry.side}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#181A20] border border-[#2B3139] text-[#FCD535]">
                      {entry.strategyTag}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded ${
                        isRiskyEmotion
                          ? 'bg-[#F6465D]/15 text-[#F6465D]'
                          : 'bg-[#0ECB81]/15 text-[#0ECB81]'
                      }`}
                    >
                      {entry.emotion}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteJournalEntry(entry.id)}
                    className="text-[#848E9C] hover:text-[#F6465D] cursor-pointer shrink-0"
                    title="Kaydı Sil"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-[#EAECEF] leading-relaxed">{entry.note}</p>

                <div className="flex items-center justify-between text-[10px] text-[#848E9C] pt-1 border-t border-[#2B3139]/60">
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < entry.disciplineScore
                            ? 'fill-[#FCD535] text-[#FCD535]'
                            : 'text-[#2B3139]'
                        }`}
                      />
                    ))}
                  </span>
                  {typeof entry.pnlTry === 'number' && entry.pnlTry !== 0 && (
                    <span
                      className={`font-mono font-bold ${
                        entry.pnlTry >= 0 ? 'text-[#0ECB81]' : 'text-[#F6465D]'
                      }`}
                    >
                      {entry.pnlTry >= 0 ? '+' : ''}
                      {formatMoney(entry.pnlTry, state.currency, state.usdTryRate, true)}
                    </span>
                  )}
                  <span className="font-mono">
                    {new Date(entry.createdAt).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
