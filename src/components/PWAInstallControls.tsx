import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'sidebar';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const { t } = useAppSettings();
  const [showGuide, setShowGuide] = useState(false);

  // Automatically suppress once running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      {variant === 'sidebar' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full h-8 px-2.5 rounded-lg bg-[#0E1219] hover:bg-[#1A202B] border border-[#FCD535]/35 hover:border-[#FCD535]/70 text-[11px] font-bold text-[#FCD535] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {isInstallable
              ? t('Uygulamayı Yükle', 'Install App')
              : t('Telefona Kur (PWA)', 'Install PWA App')}
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="h-8 px-2.5 rounded-lg bg-[#12161E] hover:bg-[#1A202B] border border-[#FCD535]/40 hover:border-[#FCD535] text-[11px] font-bold text-[#FCD535] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title={t('Android / iOS / Masaüstüne Uygulama Olarak Kur', 'Install as Native-Like App')}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">
            {t('Uygulamayı Yükle', 'Install App')}
          </span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#12161E] border border-[#2B3139] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#FCD535]/15 border border-[#FCD535]/40 flex items-center justify-center shrink-0">
                  <Smartphone className="w-4.5 h-4.5 text-[#FCD535]" />
                </div>
                <div>
                  <h3 className="text-sm font-display font-bold text-white">
                    {isIOS
                      ? t('iPhone / iPad Kurulumu', 'Install on iPhone / iPad')
                      : isAndroid
                      ? t('Android Telefona Uygulama Olarak Kur', 'Install on Android Phone')
                      : t('Cihaza Uygulama Olarak Kur (PWA)', 'Install as Standalone App (PWA)')}
                  </h3>
                  <p className="text-[11px] text-[#848E9C]">
                    {t('Tam ekran, uygulama ikonlu ve ücretsiz kurulum', 'Full-screen standalone icon experience')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1 rounded-lg text-[#848E9C] hover:text-white hover:bg-[#1E2532] cursor-pointer"
                aria-label={t('Kapat', 'Close')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-xs text-[#D1D5DB] leading-relaxed list-decimal list-inside">
                <li>
                  {t(
                    'Bu sayfayı Safari tarayıcısında açın ve alt menüdeki Paylaş butonuna dokunun.',
                    'Open this page in Safari and tap the Share icon in the toolbar.'
                  )}
                </li>
                <li>
                  {t(
                    'Aşağı kaydırıp "Ana Ekrana Ekle" seçeneğine dokunun.',
                    'Scroll down and tap "Add to Home Screen".'
                  )}
                </li>
                <li>
                  {t(
                    'Sağ üstten "Ekle" dediğinizde BrokerAcademy telefonunuza tam ekran uygulama olarak kurulur.',
                    'Tap "Add" to install BrokerAcademy as a full-screen app on your home screen.'
                  )}
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-[#D1D5DB] leading-relaxed list-decimal list-inside">
                <li>
                  {t(
                    'Uygulamanın paylaşılan bağlantısını Android telefonunuzda Chrome tarayıcısında açın.',
                    'Open the shared app link in Google Chrome on your Android device.'
                  )}
                </li>
                <li>
                  {t(
                    'Sağ üstteki üç nokta (⋮) menüsüne dokunun ve "Uygulamayı yükle" veya "Ana ekrana ekle" seçeneğini seçin.',
                    'Tap the three-dot (⋮) menu in the top-right and select "Install app" or "Add to Home screen".'
                  )}
                </li>
                <li>
                  {t(
                    'Onayladığınızda BrokerAcademy kendi ikonuyla uygulama çekmecenize eklenir ve tarayıcı çubuğu olmadan tam ekran açılır.',
                    'Confirm to add BrokerAcademy with its own launcher icon and full-screen standalone display.'
                  )}
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-xl gold-gradient text-[#0A0D12] font-extrabold text-xs cursor-pointer"
            >
              {t('Anladım', 'Got It')}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useAppSettings();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-16 lg:bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#181A20] border border-[#FCD535]/60 px-3 py-2 text-xs font-semibold text-[#FCD535] shadow-xl">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {t(
          'Çevrimdışı Mod — Önbellekteki veriler kullanılıyor',
          'Offline Mode — Using cached data'
        )}
      </span>
    </div>
  );
};
