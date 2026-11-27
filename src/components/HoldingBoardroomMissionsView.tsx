import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  Globe2,
  Landmark,
  RefreshCw,
  Scale,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import {
  CORPORATE_MISSION_CATALOG,
  HOLDING_MEETING_TEMPLATES,
} from '../data/holdingExpansion';
import { APP_IMAGES } from '../data/signalsAndBaskets';
import { GameEngine } from '../hooks/useGameEngine';
import { CorporateMissionDivision } from '../types';
import { formatMoney } from '../utils/formatters';

interface HoldingBoardroomMissionsViewProps {
  engine: GameEngine;
  onGoToTeam?: () => void;
}

const DIVISION_META: Record<
  CorporateMissionDivision | 'all',
  {
    labelTr: string;
    labelEn: string;
    accent: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  all: { labelTr: 'Tümü', labelEn: 'All Divisions', accent: '#FCD535', icon: Briefcase },
  trading: { labelTr: 'Trading Masası', labelEn: 'Trading Desk', accent: '#0ECB81', icon: TrendingUp },
  treasury: { labelTr: 'Hazine & FX', labelEn: 'Treasury & FX', accent: '#38BDF8', icon: Landmark },
  ma: { labelTr: 'M&A Satın Alma', labelEn: 'M&A Advisory', accent: '#A78BFA', icon: Building2 },
  energy: { labelTr: 'Enerji & Mining', labelEn: 'Energy & Mining', accent: '#F59E0B', icon: Zap },
  legal: { labelTr: 'Hukuk & IPO', labelEn: 'Legal & IPO', accent: '#EC4899', icon: Scale },
  global: { labelTr: 'Küresel', labelEn: 'Global Expansion', accent: '#22D3EE', icon: Globe2 },
};

const DIFFICULTY_STYLES: Record<string, { labelEn: string; cls: string }> = {
  Standart: { labelEn: 'Standard', cls: 'bg-slate-700/60 text-slate-200 border-slate-500/40' },
  Stratejik: { labelEn: 'Strategic', cls: 'bg-sky-500/15 text-sky-300 border-sky-400/40' },
  Kritik: { labelEn: 'Critical', cls: 'bg-amber-500/15 text-amber-300 border-amber-400/40' },
  Küresel: { labelEn: 'Global', cls: 'bg-purple-500/15 text-purple-300 border-purple-400/40' },
};

const MEETING_IMAGES = [
  APP_IMAGES.holdingBoardroom,
  APP_IMAGES.holdingTower,
  APP_IMAGES.macroCentralBank,
  APP_IMAGES.industryComplex,
  APP_IMAGES.ipoGong,
  APP_IMAGES.quantDesk,
];

export const HoldingBoardroomMissionsView: React.FC<HoldingBoardroomMissionsViewProps> = ({
  engine,
  onGoToTeam,
}) => {
  const { t, lang } = useAppSettings();
  const {
    state,
    organizeHoldingMeeting,
    assignEmployeeToMission,
    unassignMissionEmployee,
    claimCorporateMission,
    refreshCorporateMissions,
  } = engine;

  const [section, setSection] = useState<'missions' | 'meetings'>('missions');
  const [divisionFilter, setDivisionFilter] = useState<CorporateMissionDivision | 'all'>('all');
  const [selectedAgendas, setSelectedAgendas] = useState<Record<string, string>>({});

  const missions = state.corporateMissions ?? [];
  const meetingsLog = state.holdingMeetings ?? [];
  const activeBuffs = state.activeBuffs ?? {
    moraleBoostDays: 0,
    winRateBoostPct: 0,
    dealBonusPct: 0,
  };

  const readyMissionsCount = useMemo(
    () => missions.filter((m) => m.status === 'ready').length,
    [missions]
  );
  const activeMissionsCount = useMemo(
    () => missions.filter((m) => m.status === 'active').length,
    [missions]
  );

  const filteredMissions = useMemo(() => {
    const base =
      divisionFilter === 'all'
        ? missions
        : missions.filter((m) => m.division === divisionFilter);
    return [...base].sort((a, b) => {
      const rank = (s: string) => (s === 'ready' ? 0 : s === 'active' ? 1 : 2);
      return rank(a.status) - rank(b.status);
    });
  }, [missions, divisionFilter]);

  const buffMultiplier =
    activeBuffs.moraleBoostDays > 0 ? 1 + activeBuffs.dealBonusPct / 100 : 1;

  return (
    <div className="space-y-5 animate-page-enter">
      {/* Executive Boardroom & Corporate Operations Hero */}
      <div className="media-hero-dark relative rounded-2xl overflow-hidden border border-[#2B3139] min-h-[175px] flex flex-col justify-end p-5 sm:p-6">
        <img
          src={APP_IMAGES.holdingBoardroom}
          alt={t('Yönetim Kurulu Toplantıları & Kurumsal Görevler', 'Executive Meetings & Corporate Missions')}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/45" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold tracking-wider uppercase text-[#FCD535] flex flex-wrap items-center gap-2">
              <span>{t('HOLDİNG KOMUTA ODASI', 'HOLDING COMMAND ROOM')}</span>
              <span className="text-slate-500">·</span>
              <span className="text-[#0ECB81]">
                {CORPORATE_MISSION_CATALOG.length}+ {t('GÖREV HAVUZU', 'MISSION CATALOG')}
              </span>
              <span className="text-slate-500">·</span>
              <span className="text-sky-300">
                {meetingsLog.length} {t('TOPLANTI TUTANAĞI', 'MEETING MINUTES')}
              </span>
            </div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
              {t(
                'Yönetim Kurulu Toplantıları & Ekip Görev Operasyonları',
                'Executive Boardroom Meetings & Team Mission Operations'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl">
              {t(
                'Strateji zirveleri organize ederek tüm holding ekibine moral ve isabet bonusu kazandır; 120+ kurumsal göreve ekip arkadaşlarını ata, çıkar veya değiştir.',
                'Organize executive summits to buff team morale and trading accuracy; assign, swap, or remove hired specialists across 120+ corporate missions.'
              )}
            </p>
          </div>

          {/* Live Active Buff & Mission Status Strip */}
          <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums shrink-0">
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Aktif Toplantı Bonusu', 'Active Summit Buff')}
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#FCD535]">
                {activeBuffs.moraleBoostDays > 0
                  ? `+${activeBuffs.winRateBoostPct}% ${t('İsabet', 'Win')} · +${activeBuffs.dealBonusPct}% ${t('Ödül', 'Deal')} (${activeBuffs.moraleBoostDays}g)`
                  : t('Toplantı Bekleniyor', 'No Active Buff')}
              </div>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#0B0E11]/85 border border-white/15 backdrop-blur-sm">
              <div className="font-sans text-[10px] text-slate-300">
                {t('Görev Durumu', 'Mission Status')}
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-[#0ECB81]">
                {readyMissionsCount} {t('Hazır', 'Ready')} · {activeMissionsCount}{' '}
                {t('Aktif', 'Active')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Card-Banner Switcher: Missions Board vs Executive Meetings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setSection('missions')}
          className={`media-hero-dark group relative overflow-hidden rounded-2xl p-4 text-left border-2 transition-all cursor-pointer min-h-[88px] flex items-center justify-between gap-3 ${
            section === 'missions'
              ? 'border-[#FCD535] shadow-[0_10px_24px_-10px_rgba(240,185,11,0.5)]'
              : 'border-[#2B3139] hover:border-[#FCD535]/60'
          }`}
        >
          <img
            src={APP_IMAGES.quantDesk}
            alt={t('120+ Kurumsal Görev Panosu', '120+ Corporate Missions Board')}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/55" />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                section === 'missions'
                  ? 'gold-gradient text-[#0B0E11]'
                  : 'bg-white/15 text-[#FCD535]'
              }`}
            >
              <Briefcase className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm sm:text-base text-white truncate">
                {t('120+ Kurumsal Görev Panosu', '120+ Corporate Missions Board')}
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {t(
                  '6 departmanda ekip arkadaşı ekle/çıkar, nakit ve kredi notu topla',
                  'Assign & swap teammates across 6 divisions for cash & credit score'
                )}
              </div>
            </div>
          </div>
          <span className="relative z-10 px-2.5 py-1 rounded-lg bg-[#0ECB81] text-[#0B0E11] font-mono font-extrabold text-[11px] shrink-0 tabular-nums">
            {readyMissionsCount > 0
              ? `${readyMissionsCount} ${t('HAZIR', 'READY')}`
              : `${missions.length} ${t('GÖREV', 'OPEN')}`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSection('meetings')}
          className={`media-hero-dark group relative overflow-hidden rounded-2xl p-4 text-left border-2 transition-all cursor-pointer min-h-[88px] flex items-center justify-between gap-3 ${
            section === 'meetings'
              ? 'border-[#FCD535] shadow-[0_10px_24px_-10px_rgba(240,185,11,0.5)]'
              : 'border-[#2B3139] hover:border-[#FCD535]/60'
          }`}
        >
          <img
            src={APP_IMAGES.holdingBoardroom}
            alt={t('Yönetim Kurulu Toplantı Organizatörü', 'Executive Meeting Organizer')}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="hero-scrim absolute inset-0 bg-gradient-to-r from-[#0B0E11]/95 via-[#0B0E11]/82 to-[#0B0E11]/55" />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                section === 'meetings'
                  ? 'gold-gradient text-[#0B0E11]'
                  : 'bg-white/15 text-[#FCD535]'
              }`}
            >
              <CalendarClock className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-sm sm:text-base text-white truncate">
                {t('Toplantı Organizatörü & Zirveler', 'Executive Meeting Organizer')}
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                {t(
                  '6 farklı kurumsal zirve, gündem seçimi, anlık buff ve toplantı tutanakları',
                  '6 executive summits, agenda selection, team buffs & boardroom minutes'
                )}
              </div>
            </div>
          </div>
          <span className="relative z-10 px-2.5 py-1 rounded-lg bg-[#FCD535] text-[#0B0E11] font-mono font-extrabold text-[11px] shrink-0 tabular-nums">
            {HOLDING_MEETING_TEMPLATES.length} {t('ZİRVE', 'SUMMITS')}
          </span>
        </button>
      </div>

      {/* SECTION A: 120+ CORPORATE MISSIONS COMMAND BOARD */}
      {section === 'missions' && (
        <div className="space-y-4">
          {/* No Employees Banner CTA */}
          {state.employees.length === 0 && (
            <div className="rounded-2xl bg-[#181A20] border border-[#FCD535]/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FCD535]/15 text-[#FCD535] flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-display font-bold text-sm text-white">
                    {t(
                      'Görevlere atamak için önce ekip arkadaşı işe al!',
                      'Hire your first specialist to launch corporate missions!'
                    )}
                  </div>
                  <p className="text-xs text-[#848E9C] mt-0.5">
                    {t(
                      'Ekip & Oto-İK sekmesinden 14 farklı uzmandan birini işe alarak görevleri otomatik yürütmeye başlayabilirsin.',
                      'Recruit from 14 corporate specialists in Team & Auto-HR to execute missions and earn bonuses.'
                    )}
                  </p>
                </div>
              </div>
              {onGoToTeam && (
                <button
                  type="button"
                  onClick={onGoToTeam}
                  className="px-4 py-2 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Users className="w-4 h-4" />
                  {t('Ekip İşe Al', 'Hire Team')}
                </button>
              )}
            </div>
          )}

          {/* Division Filter & Board Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 bg-[#181A20] border border-[#2B3139] rounded-2xl p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(DIVISION_META) as (CorporateMissionDivision | 'all')[]).map((divKey) => {
                const meta = DIVISION_META[divKey];
                const Icon = meta.icon;
                const active = divisionFilter === divKey;
                return (
                  <button
                    key={divKey}
                    type="button"
                    onClick={() => setDivisionFilter(divKey)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'gold-gradient text-[#0B0E11]'
                        : 'bg-[#0B0E11] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{lang === 'en' ? meta.labelEn : meta.labelTr}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={refreshCorporateMissions}
              className="px-3.5 py-1.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] hover:border-[#FCD535] text-[#FCD535] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t('Yeni Görevler Çek', 'Refresh Missions')}
            </button>
          </div>

          {/* Mission Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredMissions.map((m) => {
              const divMeta = DIVISION_META[m.division];
              const DivIcon = divMeta.icon;
              const diffStyle = DIFFICULTY_STYLES[m.difficulty] ?? DIFFICULTY_STYLES.Standart;
              const assignedEmp = m.assignedEmployeeId
                ? state.employees.find((e) => e.id === m.assignedEmployeeId)
                : null;
              const progressPct = Math.min(
                100,
                Math.round(((m.requiredDays - m.daysLeft) / Math.max(1, m.requiredDays)) * 100)
              );
              const boostedReward = Math.round(m.rewardCashTry * buffMultiplier);

              return (
                <div
                  key={m.id}
                  className={`rounded-2xl bg-[#181A20] border p-4 flex flex-col justify-between gap-3.5 transition-colors ${
                    m.status === 'ready'
                      ? 'border-[#0ECB81] shadow-[0_0_0_1px_rgba(14,203,129,0.25)]'
                      : m.status === 'active'
                      ? 'border-[#FCD535]/60'
                      : 'border-[#2B3139]'
                  }`}
                >
                  <div className="space-y-2.5">
                    {/* Top Row: Code + Division + Difficulty */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: `${divMeta.accent}20`,
                            color: divMeta.accent,
                          }}
                        >
                          <DivIcon className="w-4 h-4" />
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#848E9C]">
                          {m.code}
                        </span>
                        <span
                          className="text-[11px] font-bold truncate"
                          style={{ color: divMeta.accent }}
                        >
                          {lang === 'en' ? divMeta.labelEn : divMeta.labelTr}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${diffStyle.cls}`}
                      >
                        {lang === 'en' ? diffStyle.labelEn : m.difficulty}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="font-display font-extrabold text-sm text-white leading-snug">
                        {lang === 'en' ? m.titleEn : m.titleTr}
                      </h3>
                      <p className="text-[11px] text-[#848E9C] mt-1 leading-relaxed">
                        {lang === 'en' ? m.descEn : m.descTr}
                      </p>
                    </div>

                    {/* Rewards & Duration Strip */}
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-[11px] font-mono tabular-nums">
                      <div>
                        <div className="font-sans text-[10px] text-[#848E9C]">
                          {t('Nakit Ödül', 'Cash Reward')}
                        </div>
                        <div className="font-extrabold text-[#0ECB81]">
                          +{formatMoney(boostedReward, state.currency, state.usdTryRate, true)}
                        </div>
                      </div>
                      <div>
                        <div className="font-sans text-[10px] text-[#848E9C]">
                          {t('XP & Kredi', 'XP & Credit')}
                        </div>
                        <div className="font-extrabold text-[#FCD535]">
                          +{m.rewardXp} · +{m.creditDelta}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-sans text-[10px] text-[#848E9C]">
                          {t('Süre', 'Duration')}
                        </div>
                        <div className="font-extrabold text-white flex items-center justify-end gap-1">
                          <Clock className="w-3 h-3 text-[#38BDF8]" />
                          {m.status === 'ready'
                            ? t('Bitti', 'Done')
                            : `${m.daysLeft}/${m.requiredDays}${t('g', 'd')}`}
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar when Active/Ready */}
                    {(m.status === 'active' || m.status === 'ready') && (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-mono">
                          <span className="text-[#848E9C]">
                            {m.status === 'ready'
                              ? t('Operasyon Tamamlandı!', 'Operation Completed!')
                              : t('Operasyon İlerlemesi', 'Execution Progress')}
                          </span>
                          <span className="font-bold text-[#0ECB81]">{progressPct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#0B0E11] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${progressPct}%`,
                              backgroundColor: m.status === 'ready' ? '#0ECB81' : '#FCD535',
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Team Member Assign / Remove / Claim Controls */}
                  <div className="pt-2 border-t border-[#2B3139] space-y-2">
                    {m.status === 'ready' ? (
                      <button
                        type="button"
                        onClick={() => claimCorporateMission(m.id)}
                        className="w-full py-2.5 rounded-xl bg-[#0ECB81] hover:bg-[#12DF8F] text-[#0B0E11] font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {t('Görev Ödülünü Topla', 'Claim Mission Reward')} (+
                        {formatMoney(boostedReward, state.currency, state.usdTryRate, true)})
                      </button>
                    ) : assignedEmp ? (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[#0B0E11] border border-[#FCD535]/35">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold text-[#0B0E11] shrink-0"
                            style={{ backgroundColor: assignedEmp.avatarColor }}
                          >
                            {assignedEmp.name
                              .split(' ')
                              .slice(0, 2)
                              .map((p) => p[0])
                              .join('')}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate flex items-center gap-1">
                              <UserCheck className="w-3 h-3 text-[#0ECB81] shrink-0" />
                              {assignedEmp.name}
                            </div>
                            <div className="text-[10px] text-[#848E9C] font-mono">
                              {t('İsabet', 'Win')} %{Math.round(assignedEmp.winRate)} ·{' '}
                              {t('Moral', 'Morale')} %{assignedEmp.morale}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => unassignMissionEmployee(m.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#2A151B] border border-[#F6465D]/40 text-[#FCA5A5] hover:bg-[#F6465D] hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0 transition-colors"
                          title={t('Görevden Çıkar', 'Unassign Teammate')}
                        >
                          <UserMinus className="w-3 h-3" />
                          {t('Çıkar', 'Remove')}
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={t('Göreve ekip arkadaşı ata', 'Assign teammate to mission')}
                          defaultValue=""
                          disabled={state.employees.length === 0}
                          onChange={(e) => {
                            if (e.target.value) {
                              assignEmployeeToMission(m.id, e.target.value);
                            }
                          }}
                          className="flex-1 bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none disabled:opacity-50"
                        >
                          <option value="">
                            {state.employees.length === 0
                              ? t('Önce Ekip Üyesi İşe Al...', 'Hire a Specialist First...')
                              : t('+ Ekip Arkadaşı Ata...', '+ Assign Specialist...')}
                          </option>
                          {state.employees.map((emp) => {
                            const busyCount = missions.filter(
                              (x) => x.assignedEmployeeId === emp.id && x.status === 'active'
                            ).length;
                            return (
                              <option key={emp.id} value={emp.id}>
                                {emp.name} (%{Math.round(emp.winRate)} ·{' '}
                                {busyCount > 0
                                  ? `${busyCount} ${t('görevde', 'active')}`
                                  : t('Müsait', 'Available')}
                                )
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION B: EXECUTIVE MEETINGS ORGANIZER & BOARDROOM MINUTES */}
      {section === 'meetings' && (
        <div className="space-y-5">
          {/* 6 Executive Summit Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {HOLDING_MEETING_TEMPLATES.map((tpl, idx) => {
              const selectedAgendaId = selectedAgendas[tpl.id] ?? tpl.agendas[0].id;
              const canAfford = state.cashTry >= tpl.costTry;
              const imgSrc = MEETING_IMAGES[idx % MEETING_IMAGES.length];
              const estimatedDealCash =
                tpl.cashBonusTry > 0 ? tpl.cashBonusTry + state.employees.length * 14_000 : 0;

              return (
                <div
                  key={tpl.id}
                  className="rounded-2xl bg-[#181A20] border border-[#2B3139] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Visual Card Header */}
                    <div className="media-hero-dark relative h-32 p-4 flex flex-col justify-between">
                      <img
                        src={imgSrc}
                        alt={lang === 'en' ? tpl.titleEn : tpl.titleTr}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="hero-scrim absolute inset-0 bg-gradient-to-t from-[#0B0E11]/95 via-[#0B0E11]/65 to-[#0B0E11]/30" />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#0B0E11]/85 border border-white/15 text-[10px] font-mono font-bold text-[#FCD535]">
                          {state.employees.length + 1} {t('Katılımcı', 'Attendees')}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#0ECB81]/20 border border-[#0ECB81]/40 text-[10px] font-mono font-bold text-[#0ECB81]">
                          +{tpl.xpReward} XP
                        </span>
                      </div>

                      <div className="relative z-10">
                        <h3 className="font-display font-extrabold text-sm sm:text-base text-white leading-snug">
                          {lang === 'en' ? tpl.titleEn : tpl.titleTr}
                        </h3>
                      </div>
                    </div>

                    <div className="p-4 space-y-3">
                      <p className="text-xs text-[#B7BDC6] leading-relaxed">
                        {lang === 'en' ? tpl.subtitleEn : tpl.subtitleTr}
                      </p>

                      {/* Agenda Picker */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#848E9C]">
                          {t('Toplantı Gündemi Seç', 'Select Meeting Agenda')}
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {tpl.agendas.map((ag) => {
                            const active = selectedAgendaId === ag.id;
                            return (
                              <button
                                key={ag.id}
                                type="button"
                                onClick={() =>
                                  setSelectedAgendas((prev) => ({ ...prev, [tpl.id]: ag.id }))
                                }
                                className={`px-3 py-2 rounded-xl text-left text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between ${
                                  active
                                    ? 'bg-[#FCD535]/15 border-[#FCD535] text-[#FCD535]'
                                    : 'bg-[#0B0E11] border-[#2B3139] text-[#EAECEF] hover:border-[#474D57]'
                                }`}
                              >
                                <span className="truncate">
                                  {lang === 'en' ? ag.labelEn : ag.labelTr}
                                </span>
                                {active && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Impact Grid */}
                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] text-[11px] font-mono tabular-nums">
                        <div>
                          <div className="font-sans text-[10px] text-[#848E9C]">
                            {t('Moral', 'Morale')}
                          </div>
                          <div className="font-bold text-[#FCD535]">+{tpl.moraleDelta}%</div>
                        </div>
                        <div>
                          <div className="font-sans text-[10px] text-[#848E9C]">
                            {t('İsabet', 'Accuracy')}
                          </div>
                          <div className="font-bold text-[#0ECB81]">+{tpl.winRateBoostPct}%</div>
                        </div>
                        <div className="text-right">
                          <div className="font-sans text-[10px] text-[#848E9C]">
                            {t('Kredi Notu', 'Credit')}
                          </div>
                          <div className="font-bold text-[#38BDF8]">+{tpl.creditDelta}</div>
                        </div>
                      </div>

                      {estimatedDealCash > 0 && (
                        <div className="text-[11px] font-mono text-[#0ECB81] bg-[#0ECB81]/10 border border-[#0ECB81]/30 rounded-xl px-3 py-1.5 flex items-center justify-between">
                          <span className="font-sans font-semibold">
                            {t('Anlık Sinerji Geliri', 'Instant Synergy Cash')}
                          </span>
                          <span className="font-extrabold">
                            +{formatMoney(estimatedDealCash, state.currency, state.usdTryRate, true)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Launch Meeting Action */}
                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => organizeHoldingMeeting(tpl.id, selectedAgendaId)}
                      className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        canAfford
                          ? 'gold-gradient text-[#0B0E11] hover:brightness-105'
                          : 'bg-[#0B0E11] border border-[#2B3139] text-[#848E9C]'
                      }`}
                    >
                      <Sparkles className="w-4 h-4" />
                      {t('Toplantıyı Organize Et', 'Organize Summit')} ·{' '}
                      {formatMoney(tpl.costTry, state.currency, state.usdTryRate, true)}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recorded Meeting Minutes Archive */}
          <div className="bg-[#181A20] border border-[#2B3139] rounded-2xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#FCD535]" />
                  {t('Son Yönetim Kurulu Toplantı Tutanakları', 'Recent Boardroom Meeting Minutes')}
                </h3>
                <p className="text-xs text-[#848E9C]">
                  {t(
                    'Holding tarihçesinde alınan tüm stratejik zirve kararları ve ekip etkileri.',
                    'Archived corporate summit decisions and resulting executive buffs.'
                  )}
                </p>
              </div>
              <span className="text-xs font-mono text-[#FCD535] tabular-nums">
                {meetingsLog.length} {t('Kayıt', 'Records')}
              </span>
            </div>

            {meetingsLog.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#0B0E11] border border-dashed border-[#2B3139] text-center text-xs text-[#848E9C]">
                {t(
                  'Henüz bir yönetim kurulu toplantısı düzenlemedin. Yukarıdan bir zirve seçerek ilk toplantını başlat!',
                  'No boardroom summits recorded yet. Launch your first executive summit above!'
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {meetingsLog.slice(0, 8).map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3.5 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-display font-bold text-xs sm:text-sm text-white truncate">
                        {lang === 'en' ? rec.titleEn : rec.titleTr}
                      </div>
                      <span className="text-[10px] font-mono text-[#FCD535] shrink-0">
                        {t('Gün', 'Day')} #{rec.day}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#38BDF8]">
                      {t('Gündem', 'Agenda')}: {lang === 'en' ? rec.agendaLabelEn : rec.agendaLabelTr}{' '}
                      · {rec.attendeeCount} {t('Kişi', 'Execs')}
                    </div>
                    <p className="text-[11px] text-[#848E9C] leading-relaxed">
                      {lang === 'en' ? rec.summaryEn : rec.summaryTr}
                    </p>
                    <div className="text-[10px] font-mono font-bold text-[#0ECB81] flex items-center gap-1 pt-0.5">
                      <Flame className="w-3 h-3" />
                      {rec.buffSummary}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
