import React, { useEffect, useState } from 'react';
import {
  Award,
  Building2,
  CheckCircle2,
  LogOut,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  X,
} from 'lucide-react';
import {
  ExperienceLevelOption,
  FavoriteMarketOption,
  useAuth,
} from '../contexts/AuthContext';
import { GameEngine } from '../hooks/useGameEngine';
import { formatMoney } from '../utils/formatters';
import { RankEmblem } from './RankEmblem';

interface MemberProfileModalProps {
  engine: GameEngine;
}

const AVATAR_COLORS = [
  '#FCD535',
  '#0ECB81',
  '#38BDF8',
  '#A78BFA',
  '#F97316',
  '#EC4899',
  '#14B8A6',
  '#EF4444',
];

const FAVORITE_MARKETS: FavoriteMarketOption[] = [
  'Kripto',
  'BIST 100',
  'ABD Hisse',
  'Emtia & Altın',
  'Forex',
];

const EXPERIENCE_LEVELS: ExperienceLevelOption[] = [
  'Başlangıç',
  'Orta Düzey',
  'İleri Düzey',
  'Kurumsal',
];

export const MemberProfileModal: React.FC<MemberProfileModalProps> = ({ engine }) => {
  const {
    user,
    profile,
    authLoading,
    needsRegistration,
    authError,
    profileModalOpen,
    setProfileModalOpen,
    signInWithGoogle,
    saveMemberProfile,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const { state, levelInfo, netWorthTry, updatePlayerName, updateHoldingName } = engine;

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [holdingName, setHoldingName] = useState('');
  const [bio, setBio] = useState('');
  const [favoriteMarket, setFavoriteMarket] = useState<FavoriteMarketOption>('Kripto');
  const [experienceLevel, setExperienceLevel] =
    useState<ExperienceLevelOption>('Orta Düzey');
  const [avatarColor, setAvatarColor] = useState('#FCD535');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!profileModalOpen) return;
    clearAuthError();
    setSavedNotice(false);
    if (profile) {
      setDisplayName(profile.displayName);
      setUsername(profile.username);
      setHoldingName(profile.holdingName);
      setBio(profile.bio);
      setFavoriteMarket(profile.favoriteMarket);
      setExperienceLevel(profile.experienceLevel);
      setAvatarColor(profile.avatarColor || '#FCD535');
    } else if (user) {
      const baseName = user.displayName || state.playerName || 'Broker Üyesi';
      const defaultHandle = (user.email?.split('@')[0] || baseName)
        .toLowerCase()
        .replace(/[^a-z0-9_.]/g, '')
        .slice(0, 20);
      setDisplayName(baseName);
      setUsername(defaultHandle.length >= 3 ? defaultHandle : `broker_${user.uid.slice(0, 6)}`);
      setHoldingName(state.holdingName || `${baseName.split(' ')[0]} Holding A.Ş.`);
      setBio('Teknik analiz, algoritmik risk yönetimi ve küresel piyasa stratejileri.');
      setFavoriteMarket('Kripto');
      setExperienceLevel('Orta Düzey');
      setAvatarColor('#FCD535');
    }
  }, [profileModalOpen, profile, user, state.playerName, state.holdingName, clearAuthError]);

  if (!profileModalOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await saveMemberProfile({
      displayName,
      username,
      bio,
      holdingName,
      favoriteMarket,
      experienceLevel,
      avatarColor,
      rankTitle: levelInfo.title,
      level: levelInfo.level,
    });
    if (ok) {
      updatePlayerName(displayName);
      updateHoldingName(holdingName);
      setSavedNotice(true);
      setTimeout(() => {
        setSavedNotice(false);
        setProfileModalOpen(false);
      }, 900);
    }
  };

  const initials = (displayName || user?.displayName || 'BA')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={() => {
        if (!needsRegistration) setProfileModalOpen(false);
      }}
    >
      <div
        className="w-full max-w-2xl bg-[#181A20] border border-[#2B3139] rounded-2xl overflow-hidden shadow-2xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#12151A] border-b border-[#2B3139] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCD535]/15 border border-[#FCD535]/40 flex items-center justify-center">
              <UserCheck className="w-5 h-5 text-[#FCD535]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-white">
                {!user
                  ? 'Üye Girişi & Broker Kayıt Sistemi'
                  : needsRegistration
                  ? 'Broker Kaydını Tamamla'
                  : 'Profesyonel Üye Profil Yönetimi'}
              </h3>
              <p className="text-[11px] text-[#848E9C]">
                {!user
                  ? 'Google hesabınla saniyeler içinde kayıt ol, canlı piyasa sohbetine ve topluluk forumuna katıl.'
                  : 'Profilin bulut hesabında güvenle saklanır ve canlı piyasa sohbetinde görünür.'}
              </p>
            </div>
          </div>
          {!needsRegistration && (
            <button
              onClick={() => setProfileModalOpen(false)}
              className="w-8 h-8 rounded-lg bg-[#1E2329] text-[#848E9C] hover:text-white flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="p-6">
          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-[#F6465D]/15 border border-[#F6465D]/40 text-xs text-[#FCA5A5]">
              {authError}
            </div>
          )}

          {savedNotice && (
            <div className="mb-4 p-3 rounded-xl bg-[#0ECB81]/15 border border-[#0ECB81]/40 text-xs text-[#0ECB81] flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Üye profilin başarıyla bulut hesabına kaydedildi!
            </div>
          )}

          {!user ? (
            /* Unauthenticated Sign-In & Registration Landing */
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    icon: Sparkles,
                    title: 'Canlı Sohbete Katıl',
                    desc: 'Gerçek fiyatlara göre konuşan analist botlarla ve diğer üyelerle anlık sohbet et.',
                    color: 'text-[#FCD535]',
                  },
                  {
                    icon: TrendingUp,
                    title: 'Piyasa Analizi Paylaş',
                    desc: 'Topluluk forumunda canlı fiyat etiketli analizler yayınla, itibar kazan.',
                    color: 'text-[#0ECB81]',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Kurumsal Broker Kimliği',
                    desc: 'Holding adını, biyografini, uzmanlık piyasanı ve üye profil kartını özelleştir.',
                    color: 'text-[#38BDF8]',
                  },
                ].map((feat) => {
                  const Icon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5"
                    >
                      <Icon className={`w-5 h-5 ${feat.color}`} />
                      <div className="text-xs font-bold text-white">{feat.title}</div>
                      <p className="text-[11px] text-[#848E9C] leading-relaxed">{feat.desc}</p>
                    </div>
                  );
                })}
              </div>

              <div className="p-5 rounded-2xl bg-[#0B0E11] border border-[#FCD535]/30 flex flex-col items-center text-center gap-4">
                <div className="space-y-1">
                  <div className="text-sm font-display font-bold text-white">
                    Tek Tıkla Güvenli Google Girişi & Üyelik
                  </div>
                  <p className="text-xs text-[#848E9C] max-w-md">
                    İlk girişinde kurumsal Broker & Holding profil kayıt ekranı açılır; sonraki
                    girişlerde hesabına anında erişirsin.
                  </p>
                </div>

                <button
                  onClick={signInWithGoogle}
                  disabled={authLoading}
                  className="w-full sm:w-auto min-w-[280px] px-6 py-3 rounded-xl bg-white hover:bg-[#F3F4F6] text-[#0B0E11] font-bold text-sm flex items-center justify-center gap-3 shadow-lg transition-all cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  {authLoading ? 'Bağlanıyor...' : 'Google ile Giriş Yap / Kayıt Ol'}
                </button>
              </div>
            </div>
          ) : (
            /* Authenticated Member Registration / Professional Profile Editor */
            <form onSubmit={handleSave} className="space-y-5">
              {/* Live Executive Profile Card Preview */}
              <div className="p-4 rounded-2xl bg-[#0B0E11] border border-[#2B3139] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-2xl object-cover border-2"
                      style={{ borderColor: avatarColor }}
                    />
                  ) : (
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center font-display font-extrabold text-lg text-[#0B0E11]"
                      style={{ backgroundColor: avatarColor }}
                    >
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-bold text-base text-white truncate">
                        {displayName || 'Broker Üyesi'}
                      </span>
                      <span className="text-[11px] font-mono text-[#848E9C]">
                        @{username || 'broker'}
                      </span>
                    </div>
                    <div className="text-xs text-[#FCD535] font-semibold flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-3.5 h-3.5" />
                      {holdingName || state.holdingName}
                    </div>
                    <div className="text-[11px] text-[#848E9C] mt-0.5">{user.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-[#181A20] border border-[#2B3139] rounded-xl px-3.5 py-2 shrink-0">
                  <RankEmblem
                    level={levelInfo.level}
                    accent={levelInfo.accent}
                    secondaryAccent={levelInfo.secondaryAccent}
                    size="sm"
                  />
                  <div>
                    <div className="text-[10px] text-[#848E9C]">SV.{levelInfo.level} RÜTBE</div>
                    <div className="text-xs font-bold text-white">{levelInfo.title}</div>
                    <div className="text-[11px] font-mono text-[#0ECB81] tabular-nums">
                      {formatMoney(netWorthTry, state.currency, state.usdTryRate, true)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Editable Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#B7BDC6] mb-1.5">
                    Ad Soyad / Broker Ünvanı *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Örn: Mert Karahan"
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#B7BDC6] mb-1.5">
                    Kullanıcı Adı (@handle) *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={32}
                    value={username}
                    onChange={(e) =>
                      setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))
                    }
                    placeholder="mert.karahan"
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs font-mono text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#B7BDC6] mb-1.5">
                    Holding / Yatırım Şirketi Adı *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={holdingName}
                    onChange={(e) => setHoldingName(e.target.value)}
                    placeholder="Örn: Karahan Yatırım Holding A.Ş."
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#B7BDC6] mb-1.5">
                    Uzmanlık Piyasası
                  </label>
                  <select
                    value={favoriteMarket}
                    onChange={(e) => setFavoriteMarket(e.target.value as FavoriteMarketOption)}
                    className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    {FAVORITE_MARKETS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Experience Level Selector */}
              <div>
                <label className="block text-[11px] font-semibold text-[#B7BDC6] mb-1.5 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#FCD535]" />
                  Yatırımcı Deneyim Seviyesi
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => setExperienceLevel(lvl)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        experienceLevel === lvl
                          ? 'bg-[#FCD535]/15 border-[#FCD535] text-[#FCD535]'
                          : 'bg-[#0B0E11] border-[#2B3139] text-[#848E9C] hover:text-white'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bio */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-semibold text-[#B7BDC6]">
                    Trader Biyografisi & Strateji Özeti
                  </label>
                  <span className="text-[10px] font-mono text-[#848E9C]">
                    {bio.length}/240
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={240}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="İşlem tarzın, takip ettiğin formasyonlar ve hedeflerin..."
                  className="w-full bg-[#0B0E11] border border-[#2B3139] focus:border-[#FCD535] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none resize-none"
                />
              </div>

              {/* Avatar Accent Color */}
              <div>
                <label className="block text-[11px] font-semibold text-[#B7BDC6] mb-1.5 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-[#38BDF8]" />
                  Profil Rozet Rengi
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setAvatarColor(color)}
                      className={`w-8 h-8 rounded-xl border-2 transition-transform cursor-pointer ${
                        avatarColor === color
                          ? 'border-white scale-110 shadow-lg'
                          : 'border-transparent opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: color }}
                      aria-label={`Renk ${color}`}
                    />
                  ))}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-3 border-t border-[#2B3139] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={signOutUser}
                  className="px-4 py-2.5 rounded-xl bg-[#2A151B] border border-[#F6465D]/40 hover:bg-[#3A1C24] text-xs font-semibold text-[#FCA5A5] flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Oturumu Kapat
                </button>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="px-6 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {authLoading
                    ? 'Kaydediliyor...'
                    : needsRegistration
                    ? 'Kaydı Tamamla ve Başla'
                    : 'Profili Kaydet'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
