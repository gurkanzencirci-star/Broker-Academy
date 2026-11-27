import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Heart,
  RotateCcw,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  RaidBossDef,
  TACTICAL_RAID_DECK,
  TacticalCardDef,
  WHALE_RAID_BOSSES,
} from '../data/skillTreeAndBosses';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { emitGameJuice, playArcadeChord } from '../utils/gameJuice';

interface WhaleBossRaidGameProps {
  engine: GameEngine;
}

type RaidPhase = 'SELECT_BOSS' | 'PLAYING' | 'VICTORY' | 'DEFEAT';

function drawHand(count = 4): TacticalCardDef[] {
  const pool = [...TACTICAL_RAID_DECK];
  const result: TacticalCardDef[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    result.push(pool[idx]);
  }
  return result;
}

export const WhaleBossRaidGame: React.FC<WhaleBossRaidGameProps> = ({ engine }) => {
  const { t } = useAppSettings();
  const { state, skillBonuses, recordBossVictory } = engine;

  const fmt = (v: number) => formatMoney(v, state.currency, state.usdTryRate, true);
  const defeatedIds = state.defeatedBossIds ?? [];

  const [phase, setPhase] = useState<RaidPhase>('SELECT_BOSS');
  const [activeBoss, setActiveBoss] = useState<RaidBossDef>(WHALE_RAID_BOSSES[0]);
  const [turn, setTurn] = useState<number>(1);
  const [bossHp, setBossHp] = useState<number>(110);
  const [playerMaxHp, setPlayerMaxHp] = useState<number>(100);
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [playerShield, setPlayerShield] = useState<number>(0);
  const [energy, setEnergy] = useState<number>(3);
  const [hand, setHand] = useState<TacticalCardDef[]>([]);
  const [bossWeakened, setBossWeakened] = useState<boolean>(false);
  const [bossAttackIdx, setBossAttackIdx] = useState<number>(0);
  const [bossActing, setBossActing] = useState<boolean>(false);
  const [bossHitFlash, setBossHitFlash] = useState<boolean>(false);
  const [combatLog, setCombatLog] = useState<string[]>([]);

  const bossTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bossTimerRef.current !== null) {
        window.clearTimeout(bossTimerRef.current);
      }
    };
  }, []);

  const startBattle = (boss: RaidBossDef) => {
    if (bossTimerRef.current !== null) {
      window.clearTimeout(bossTimerRef.current);
      bossTimerRef.current = null;
    }
    const maxHp = 100 + skillBonuses.bossBonusHp;
    setActiveBoss(boss);
    setTurn(1);
    setBossHp(boss.maxHp);
    setPlayerMaxHp(maxHp);
    setPlayerHp(maxHp);
    setPlayerShield(skillBonuses.bossBonusHp > 0 ? Math.round(skillBonuses.bossBonusHp * 0.5) : 0);
    setEnergy(3);
    setHand(drawHand(4));
    setBossWeakened(false);
    setBossAttackIdx(0);
    setBossActing(false);
    setCombatLog([
      t(
        `${boss.nameTr} piyasaya girdi: "${boss.quoteTr}"`,
        `${boss.nameEn} entered the desk: "${boss.quoteEn}"`
      ),
    ]);
    setPhase('PLAYING');
    if (state.soundEnabled) playArcadeChord('xp');
  };

  const playCard = (card: TacticalCardDef, handIndex: number) => {
    if (phase !== 'PLAYING' || bossActing || energy < card.energy) return;

    const nextEnergy = energy - card.energy;
    let nextBossHp = bossHp;
    let nextPlayerHp = playerHp;
    let nextShield = playerShield;
    let nextWeak = bossWeakened;
    const logs: string[] = [];

    if (card.damage > 0) {
      const isCrit = Math.random() * 100 < skillBonuses.bossCritChancePct;
      const rawDmg = card.damage * skillBonuses.bossDamageMult * (isCrit ? 1.75 : 1);
      const finalDmg = Math.max(1, Math.round(rawDmg));
      nextBossHp = Math.max(0, nextBossHp - finalDmg);
      logs.push(
        isCrit
          ? t(
              `KRİTİK! ${card.nameTr} ile ${finalDmg} dev hasar vuruldu!`,
              `CRIT! ${card.nameEn} dealt ${finalDmg} massive damage!`
            )
          : t(
              `${card.nameTr} oynandı → ${finalDmg} hasar.`,
              `Played ${card.nameEn} → ${finalDmg} damage.`
            )
      );
      if (isCrit) {
        emitGameJuice(`KRİTİK -${finalDmg} HP`, 'crit', {
          sublabel: t(card.nameTr, card.nameEn),
          playSynth: state.soundEnabled,
        });
      } else if (state.soundEnabled) {
        playArcadeChord('step', 4);
      }
      setBossHitFlash(true);
      window.setTimeout(() => setBossHitFlash(false), 260);
    }

    if (card.shield > 0) {
      const shieldAdd = Math.round(card.shield + skillBonuses.bossBonusHp * 0.25);
      nextShield += shieldAdd;
      logs.push(t(`+${shieldAdd} Kurumsal Kalkan eklendi.`, `+${shieldAdd} Institutional Shield.`));
      if (card.damage === 0 && state.soundEnabled) playArcadeChord('step', 2);
    }

    if (card.heal > 0) {
      const healed = Math.min(playerMaxHp - nextPlayerHp, card.heal);
      nextPlayerHp = Math.min(playerMaxHp, nextPlayerHp + card.heal);
      logs.push(t(`+${healed} Can yenilendi.`, `Restored +${healed} HP.`));
    }

    if (card.weakenBoss) {
      nextWeak = true;
      logs.push(t('Balina Tuzağı aktif: Boss saldırısı %45 zayıfladı!', 'Trap armed: Boss attack weakened by 45%!'));
    }

    const updatedHand = hand.filter((_, i) => i !== handIndex);

    setEnergy(nextEnergy);
    setBossHp(nextBossHp);
    setPlayerHp(nextPlayerHp);
    setPlayerShield(nextShield);
    setBossWeakened(nextWeak);
    setHand(updatedHand);
    setCombatLog((prev) => [...logs, ...prev].slice(0, 8));

    if (nextBossHp <= 0) {
      setPhase('VICTORY');
      recordBossVictory(
        activeBoss.id,
        t(activeBoss.nameTr, activeBoss.nameEn),
        activeBoss.rewardTry,
        activeBoss.rewardXp,
        activeBoss.bonusSp
      );
    }
  };

  const endPlayerTurn = () => {
    if (phase !== 'PLAYING' || bossActing) return;
    setBossActing(true);

    const intent = activeBoss.attacks[bossAttackIdx % activeBoss.attacks.length];
    bossTimerRef.current = window.setTimeout(() => {
      const rawBossDmg = bossWeakened ? Math.round(intent.damage * 0.55) : intent.damage;
      let remShield = playerShield;
      let dmgToHp = rawBossDmg;

      if (intent.shieldBreak && remShield > 0) {
        remShield = Math.floor(remShield * 0.4);
      }

      if (remShield >= dmgToHp) {
        remShield -= dmgToHp;
        dmgToHp = 0;
      } else {
        dmgToHp -= remShield;
        remShield = 0;
      }

      const nextPlayerHp = Math.max(0, playerHp - dmgToHp);
      const nextBossHp = intent.selfHeal
        ? Math.min(activeBoss.maxHp, bossHp + intent.selfHeal)
        : bossHp;

      const bossLine =
        dmgToHp > 0
          ? t(
              `${activeBoss.nameTr} → ${intent.nameTr}: -${dmgToHp} Can!`,
              `${activeBoss.nameEn} → ${intent.nameEn}: -${dmgToHp} HP!`
            )
          : t(
              `${activeBoss.nameTr} → ${intent.nameTr}: Kalkanla tamamen bloklandı!`,
              `${activeBoss.nameEn} → ${intent.nameEn}: Fully blocked!`
            );

      setPlayerHp(nextPlayerHp);
      setPlayerShield(remShield);
      setBossHp(nextBossHp);
      setBossWeakened(false);
      setCombatLog((prev) => [bossLine, ...prev].slice(0, 8));

      if (state.soundEnabled) {
        playArcadeChord(dmgToHp > 0 ? 'loss' : 'step', 1);
      }

      if (nextPlayerHp <= 0) {
        setPhase('DEFEAT');
        setBossActing(false);
        return;
      }

      setTurn((prev) => prev + 1);
      setBossAttackIdx((prev) => (prev + 1) % activeBoss.attacks.length);
      setEnergy(3);
      setHand(drawHand(4));
      setBossActing(false);
    }, 620);
  };

  const currentIntent = activeBoss.attacks[bossAttackIdx % activeBoss.attacks.length];
  const expectedBossDmg = bossWeakened
    ? Math.round(currentIntent.damage * 0.55)
    : currentIntent.damage;

  if (phase === 'SELECT_BOSS') {
    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#FCD535]">
              {t('SIRA TABANLI TAKTİK KART SAVAŞI', 'TURN-BASED TACTICAL CARD RAID')} ·{' '}
              {defeatedIds.length}/{WHALE_RAID_BOSSES.length} {t('BOSS YENİLDİ', 'BOSSES DEFEATED')}
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <Swords className="w-6 h-6 text-[#F6465D]" />
              <span>{t('Wall Street Balina Boss Savaşları', 'Wall Street Whale Boss Raids')}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              {t(
                'Her turda 3 Enerji ile Short Squeeze, 125x Kaldıraç, Hedge Kalkanı ve Balina Tuzağı kartlarını oyna. İlk zaferlerde kalıcı Yetenek Puanı (SP) kazan!',
                'Spend 3 Energy per turn on Short Squeeze, 125x Strike, Hedge Shield & Bear Trap cards. Earn permanent Skill Points (SP) on first defeats!'
              )}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono tabular-nums shrink-0">
            <div className="rounded-xl bg-[#0B0F17] border border-white/[0.08] px-3.5 py-2.5">
              <div className="font-sans text-[11px] text-slate-400">{t('Hasar Çarpanı', 'Damage Mult')}</div>
              <div className="text-sm font-extrabold text-[#0ECB81]">
                {skillBonuses.bossDamageMult.toFixed(2)}x
              </div>
            </div>
            <div className="rounded-xl bg-[#0B0F17] border border-white/[0.08] px-3.5 py-2.5">
              <div className="font-sans text-[11px] text-slate-400">{t('Kritik Şansı', 'Crit Chance')}</div>
              <div className="text-sm font-extrabold text-[#F472B6]">
                %{skillBonuses.bossCritChancePct}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {WHALE_RAID_BOSSES.map((boss) => {
            const defeated = defeatedIds.includes(boss.id);
            const scaledLoot = Math.round(boss.rewardTry * skillBonuses.bossLootMult);
            return (
              <div
                key={boss.id}
                className="rounded-2xl border border-white/[0.08] bg-[#101520] overflow-hidden flex flex-col justify-between hover:border-white/25 transition group"
              >
                {/* Bespoke Studio Boss Portrait Header */}
                <div className="relative h-44 w-full overflow-hidden bg-[#090D16]">
                  <img
                    src={boss.portrait}
                    alt={t(boss.nameTr, boss.nameEn)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101520] via-[#101520]/35 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-mono font-extrabold px-2 py-0.5 rounded-md bg-black/75 border border-white/15 tabular-nums"
                      style={{ color: boss.accent }}
                    >
                      TIER {boss.tier} · {boss.maxHp} HP
                    </span>
                    {defeated && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#0ECB81]/20 border border-[#0ECB81]/40 text-[#0ECB81]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('Yenildi', 'Cleared')}
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-2.5 left-4 right-4">
                    <h4 className="font-display text-lg font-extrabold text-white leading-tight">
                      {t(boss.nameTr, boss.nameEn)}
                    </h4>
                    <div className="text-xs text-slate-300">{t(boss.titleTr, boss.titleEn)}</div>
                  </div>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <p className="text-xs italic text-slate-300 leading-relaxed">
                      &ldquo;{t(boss.quoteTr, boss.quoteEn)}&rdquo;
                    </p>

                    <div className="pt-3 border-t border-white/[0.07] grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                      <div>
                        <div className="font-sans text-[11px] text-slate-400">{t('Ganimet', 'Loot')}</div>
                        <div className="font-bold text-[#0ECB81] mt-0.5">+{fmt(scaledLoot)}</div>
                      </div>
                      <div>
                        <div className="font-sans text-[11px] text-slate-400">XP</div>
                        <div className="font-bold text-[#FCD535] mt-0.5">+{boss.rewardXp}</div>
                      </div>
                      <div>
                        <div className="font-sans text-[11px] text-slate-400">{t('İlk Zafer', '1st Clear')}</div>
                        <div className="font-bold text-sky-400 mt-0.5">
                          {defeated ? t('Alındı', 'Claimed') : `+${boss.bonusSp} SP`}
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => startBattle(boss)}
                    className="w-full py-3 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2 hover:brightness-105 cursor-pointer transition"
                  >
                    <Swords className="w-4 h-4" />
                    <span>{defeated ? t('Tekrar Meydan Oku', 'Rematch Boss') : t('Savaşı Başlat', 'Start Raid')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Battle / Victory / Defeat Arena
  const bossHpPct = Math.max(0, Math.round((bossHp / activeBoss.maxHp) * 100));
  const playerHpPct = Math.max(0, Math.round((playerHp / playerMaxHp) * 100));

  return (
    <div className="space-y-5">
      {/* Battle HUD Strip */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#101520] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono text-slate-400">
            <strong className="text-[#FCD535]">{t(`TUR ${turn}`, `TURN ${turn}`)}</strong> ·{' '}
            {t(activeBoss.nameTr, activeBoss.nameEn)}
          </div>
          <button
            type="button"
            onClick={() => setPhase('SELECT_BOSS')}
            className="px-3 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-xs font-semibold text-slate-200 cursor-pointer transition"
          >
            {t('Boss Listesine Dön', 'Back to Bosses')}
          </button>
        </div>

        {/* Combatants Split: Player vs Boss */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Player Desk */}
          <div className="rounded-2xl bg-[#0A0E16] border border-[#0ECB81]/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-[#0ECB81] font-bold">{state.playerName}</div>
                <div className="text-[11px] text-slate-400">{state.holdingName}</div>
              </div>
              <div className="flex items-center gap-3 font-mono text-xs font-extrabold tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#0ECB81]">
                  <Heart className="w-4 h-4" />
                  {playerHp}/{playerMaxHp}
                </span>
                <span className="inline-flex items-center gap-1 text-sky-400">
                  <Shield className="w-4 h-4" />
                  {playerShield}
                </span>
              </div>
            </div>
            <div className="h-3 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0AA86B] to-[#0ECB81] transition-all duration-300"
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400 font-medium">{t('Tur Enerjisi', 'Turn Energy')}</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((pip) => (
                  <span
                    key={pip}
                    className={`w-6 h-6 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center transition ${
                      pip <= energy
                        ? 'bg-[#FCD535] text-[#0B0E11]'
                        : 'bg-white/[0.07] text-slate-500'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Boss Desk with Studio Portrait + Hit Impact Flash + Enrage Aura */}
          <div
            className={`rounded-2xl bg-[#0A0E16] border p-4 space-y-3 transition-transform duration-150 ${
              bossHitFlash
                ? 'border-[#FCD535] bg-[#23141B] scale-[0.985]'
                : bossHpPct <= 40
                ? 'border-[#F6465D] shadow-[0_0_24px_-10px_rgba(246,70,93,0.65)]'
                : 'border-[#F6465D]/35'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/15 shrink-0 bg-[#121826]">
                  <img
                    src={activeBoss.portrait}
                    alt={t(activeBoss.nameTr, activeBoss.nameEn)}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold truncate" style={{ color: activeBoss.accent }}>
                    {t(activeBoss.nameTr, activeBoss.nameEn)}
                    {bossHpPct <= 40 && phase === 'PLAYING' ? ` · ${t('ÖFKELİ', 'ENRAGED')}` : ''}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {t(activeBoss.titleTr, activeBoss.titleEn)}
                  </div>
                </div>
              </div>
              <div className="font-mono text-xs font-extrabold text-[#F6465D] tabular-nums shrink-0">
                HP {bossHp}/{activeBoss.maxHp}
              </div>
            </div>
            <div className="h-3 w-full rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#DC2646] to-[#F6465D] transition-all duration-300"
                style={{ width: `${bossHpPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400">{t('Sıradaki Boss Hamlesi:', 'Next Boss Intent:')}</span>
              <span className="font-mono font-bold text-[#F6465D] tabular-nums">
                {t(currentIntent.nameTr, currentIntent.nameEn)} (-{expectedBossDmg})
                {bossWeakened ? ' · ZAYIF' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Victory / Defeat Banner */}
        {(phase === 'VICTORY' || phase === 'DEFEAT') && (
          <div
            className={`rounded-2xl p-5 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
              phase === 'VICTORY'
                ? 'bg-[#0ECB81]/12 border-[#0ECB81]/45'
                : 'bg-[#F6465D]/12 border-[#F6465D]/45'
            }`}
          >
            <div className="flex items-center gap-3">
              {phase === 'VICTORY' ? (
                <Trophy className="w-8 h-8 text-[#FCD535] shrink-0" />
              ) : (
                <Skull className="w-8 h-8 text-[#F6465D] shrink-0" />
              )}
              <div>
                <h4 className="text-lg font-extrabold text-white">
                  {phase === 'VICTORY'
                    ? t('ZAFER! BALİNA BOSS YENİLDİ!', 'VICTORY! WHALE BOSS DEFEATED!')
                    : t('POZİSYON LİKİDE OLDU', 'POSITION LIQUIDATED')}
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  {phase === 'VICTORY'
                    ? t(
                        'Ganimet kasana işlendi. Daha güçlü Boss için Yetenek Ağacından saldırı ve zırhını yükseltebilirsin.',
                        'Loot credited to your vault. Upgrade Attack and Shield in the Skill Tree for tougher bosses.'
                      )
                    : t(
                        'Opsiyon Hedge Kalkanı ve Balina Tuzağı kartlarıyla Boss hasarını bloke edip tekrar dene!',
                        'Use Hedge Shield and Bear Trap cards to mitigate boss bursts and try again!'
                      )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startBattle(activeBoss)}
                className="px-4 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                {t('Tekrar Oyna', 'Play Again')}
              </button>
              <button
                type="button"
                onClick={() => setPhase('SELECT_BOSS')}
                className="px-4 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white font-bold text-xs cursor-pointer whitespace-nowrap"
              >
                {t('Sonraki Boss', 'Choose Boss')}
              </button>
            </div>
          </div>
        )}

        {/* Active Player Hand (4 Interactive Tactical Trading Cards) */}
        {phase === 'PLAYING' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FCD535]" />
                {t('Taktik Kart Elin (Oynamak İçin Tıkla)', 'Tactical Card Hand (Click to Play)')}
              </span>
              <button
                type="button"
                disabled={bossActing}
                onClick={endPlayerTurn}
                className="px-5 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs inline-flex items-center gap-2 hover:brightness-105 disabled:opacity-50 cursor-pointer transition whitespace-nowrap"
              >
                <Flame className="w-4 h-4" />
                <span>{bossActing ? t('Boss Hamle Yapıyor...', 'Boss Acting...') : t('Turu Bitir', 'End Turn')}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {hand.map((card, idx) => {
                const playable = !bossActing && energy >= card.energy;
                return (
                  <button
                    key={`${card.id}-${idx}`}
                    type="button"
                    disabled={!playable}
                    onClick={() => playCard(card, idx)}
                    className={`rounded-2xl p-4 text-left border transition-all flex flex-col justify-between gap-3 ${
                      playable
                        ? 'bg-[#131B2A] border-white/15 hover:border-[#FCD535] hover:-translate-y-0.5 cursor-pointer shadow-md'
                        : 'bg-[#0C1018] border-white/[0.05] opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-display font-extrabold text-sm"
                          style={{ color: card.accent }}
                        >
                          {t(card.nameTr, card.nameEn)}
                        </span>
                        <span className="w-7 h-7 rounded-lg bg-[#FCD535]/15 border border-[#FCD535]/40 text-[#FCD535] font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                          {card.energy}⚡
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-snug">
                        {t(card.descTr, card.descEn)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.06] text-[11px] font-mono font-bold tabular-nums">
                      {card.damage > 0 && (
                        <span className="text-[#0ECB81]">
                          ⚔ {Math.round(card.damage * skillBonuses.bossDamageMult)}
                        </span>
                      )}
                      {card.shield > 0 && <span className="text-sky-400">🛡 +{card.shield}</span>}
                      {card.heal > 0 && <span className="text-[#25D366]">♥ +{card.heal}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Combat Telemetry Log */}
        <div className="pt-3 border-t border-white/[0.08] space-y-1">
          <div className="text-[11px] font-semibold text-slate-400">
            {t('Savaş Akışı', 'Combat Feed')}
          </div>
          <div className="space-y-1 text-xs text-slate-300 font-mono">
            {combatLog.slice(0, 4).map((line, i) => (
              <div key={i} className={i === 0 ? 'text-white font-bold' : 'text-slate-400'}>
                · {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
