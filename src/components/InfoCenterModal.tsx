import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Info,
  Mail,
  Scale,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAppSettings } from '../contexts/AppSettingsContext';
import { FAQ_ITEMS } from '../data/holdingAndBots';
import { BrandLogo } from './BrandLogo';

export type InfoModalTab = 'about' | 'faq' | 'contact' | 'legal';

interface InfoCenterModalProps {
  open: boolean;
  initialTab?: InfoModalTab;
  onClose: () => void;
}

const EN_FAQ_ITEMS = [
  {
    q: 'Does Broker Academy use real money?',
    a: 'No. All spot trades, 125x leveraged futures, options, and holding investments run strictly on virtual simulator funds for zero-risk education and entertainment.',
  },
  {
    q: 'Are market prices live?',
    a: 'Yes. Crypto pairs stream live from Binance, while BIST 100 stocks, US equities, FX rates, and precious metals sync continuously with real-time market feeds.',
  },
  {
    q: 'Why are BIST stocks priced in Turkish Lira (₺)?',
    a: 'Borsa Istanbul shares natively trade in TRY, so the terminal always displays BIST prices in ₺ TRY to prevent currency confusion even when your global account display is set to $ USD.',
  },
  {
    q: 'How do Holding Staff, Auto-HR, and Mining Farms work?',
    a: 'Salaried brokers trade automatically for your holding, GPU/ASIC mining rigs generate daily passive income, and Auto-HR automatically hires new talent, replaces or dismisses underperformers, and awards profit bonuses.',
  },
  {
    q: 'How is my progress saved?',
    a: 'Your entire portfolio, academy progress, and holding empire save locally in your browser automatically, and you can also sync to the cloud by signing in with Google from your Profile.',
  },
];

export const InfoCenterModal: React.FC<InfoCenterModalProps> = ({
  open,
  initialTab = 'about',
  onClose,
}) => {
  const { lang, t } = useAppSettings();
  const [tab, setTab] = useState<InfoModalTab>(initialTab);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactTopic, setContactTopic] = useState('general');
  const [contactMsg, setContactMsg] = useState('');
  const [sent, setSent] = useState(false);

  React.useEffect(() => {
    if (open) {
      setTab(initialTab);
      setSent(false);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMsg.trim()) return;
    setSent(true);
    setContactMsg('');
  };

  const faqList = lang === 'en' ? EN_FAQ_ITEMS : FAQ_ITEMS;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-[#181A20] border border-[#2B3139] rounded-2xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-[#2B3139] flex items-center justify-between gap-4 bg-[#0B0E11]">
          <BrandLogo size="sm" showSubtitle />
          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'about', label: t('Hakkımızda', 'About'), icon: Info },
                { id: 'faq', label: t('SSS', 'FAQ'), icon: HelpCircle },
                { id: 'legal', label: t('Yasal Uyarılar', 'Legal'), icon: Scale },
                { id: 'contact', label: t('İletişim', 'Contact'), icon: Mail },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    tab === item.id
                      ? 'gold-gradient text-[#0B0E11]'
                      : 'bg-[#181A20] border border-[#2B3139] text-[#EAECEF] hover:border-[#FCD535]/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-[#181A20] border border-[#2B3139] text-[#848E9C] hover:text-white flex items-center justify-center cursor-pointer ml-1"
              aria-label={t('Kapat', 'Close')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {tab === 'about' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                  {t(
                    'Broker Academy Nedir? Nasıl Oynanır?',
                    'What is Broker Academy & How Does It Work?'
                  )}
                </h2>
                <p className="text-sm text-[#B7BDC6] leading-relaxed">
                  <strong className="text-[#FCD535]">Broker Academy &amp; Trading Simulator</strong>{' '}
                  {t(
                    "gerçek zamanlı küresel piyasa verileriyle sıfır risk ve sıfır maliyetle işlem antrenmanı yapabileceğin, 0'dan profesyonele 120 derslik finansal okuryazarlık eğitimi alabileceğin ve elde ettiğin kazançlarla kendi finansal holdingini kurabileceğin yeni nesil bir broker simülasyon platformudur.",
                    'is a next-generation trading & finance simulation platform where you can practice live markets risk-free, master 120 structured lessons from beginner to institutional pro, and reinvest profits into your own global financial holding.'
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    title: t('1. Canlı Pro İşlem Terminali', '1. Live Pro Trading Terminal'),
                    desc: t(
                      "Kripto, BIST 100, ABD hisseleri, Forex ve Emtia paritelerinde anlık mum grafikleri, EMA/SMA/VWAP/BOLL/RSI/MACD indikatörleri, AL/SAT sinyalleri ve 125x'e kadar kaldıraçlı işlem deneyimi.",
                      'Real-time candlestick charts across Crypto, BIST 100, US equities, FX & Commodities with EMA/SMA/VWAP/BOLL/RSI/MACD overlays, live signals, and up to 125x leverage.'
                    ),
                  },
                  {
                    title: t('2. Copy Trade & Analist Masası', '2. Copy Trade & Quant Suite'),
                    desc: t(
                      "Platformdaki başarılı lider trader'ların işlemlerini tek tıkla kopyala, canlı işlem akışını izle ve anlık verilere göre güncellenen analist yorumlarını incele.",
                      'Mirror top-performing algorithmic traders in one click, run backtests, price Black-Scholes options, and monitor real-time institutional whale flow.'
                    ),
                  },
                  {
                    title: t('3. Holding, Çalışanlar & Mining', '3. Holding, HR & Mining Farms'),
                    desc: t(
                      'Kazandığın sanal sermayeyle maaşlı çalışanlar işe al, kâr ettirene prim ver, kripto mining çiftliği kur, kurumsal danışmanlık tekliflerini yönet ve asistanından günlük bilanço e-postası al.',
                      'Hire salaried brokers, enable Auto-HR bonuses and dismissals, deploy ASIC/GPU mining farms, host boardroom meetings, and take your holding public via IPO.'
                    ),
                  },
                  {
                    title: t('4. Broker Akademi & Sertifikalar', '4. Broker Academy & Certification'),
                    desc: t(
                      '12 seviye, 120 ders, 240 sınav sorusu, interaktif risk laboratuvarı, mum formasyonu testleri ve 165+ finans terimiyle profesyonel seviyeye ulaş.',
                      'Progress through 12 levels, 120 interactive lessons, 240 exam questions, live candlestick pattern drills, and a 165+ financial glossary.'
                    ),
                  },
                ].map((card) => (
                  <div
                    key={card.title}
                    className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5"
                  >
                    <div className="font-display font-bold text-sm text-[#FCD535] flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 shrink-0" />
                      {card.title}
                    </div>
                    <p className="text-xs text-[#B7BDC6] leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#0ECB81]/35 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0ECB81] shrink-0 mt-0.5" />
                <div className="text-xs text-[#EAECEF] leading-relaxed">
                  <strong className="text-[#0ECB81]">
                    {t('Eğitim & Simülasyon Beyanı: ', 'Educational Simulation Notice: ')}
                  </strong>
                  {t(
                    'Broker Academy içerisinde gerçekleştirilen tüm alım-satım, kaldıraç, Copy Trade, mining ve holding işlemleri tamamen sanal bakiye ile eğitim ve finansal okuryazarlık amacıyla yapılır. Gerçek para yatırılmaz ve yatırım tavsiyesi niteliği taşımaz.',
                    'All trading, leverage, Copy Trade, mining, and holding actions inside Broker Academy operate strictly with virtual funds for education and entertainment. No real money is deposited or risked.'
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'faq' && (
            <div className="space-y-3">
              <div>
                <h2 className="font-display font-extrabold text-xl text-white">
                  {t('Sıkça Sorulan Sorular (SSS)', 'Frequently Asked Questions (FAQ)')}
                </h2>
                <p className="text-xs text-[#848E9C] mt-0.5">
                  {t(
                    'Kaldıraç, likidasyon, çalışan primleri, mining ve canlı piyasa verileri hakkında en çok merak edilenler',
                    'Common questions about leverage, liquidation, BIST pricing, holding management, and live data'
                  )}
                </p>
              </div>

              <div className="space-y-2.5">
                {faqList.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={idx}
                      className="rounded-xl bg-[#0B0E11] border border-[#2B3139] overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[#1E2329]/50"
                      >
                        <span className="text-xs sm:text-sm font-bold text-white">{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#FCD535] shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-[#B7BDC6] leading-relaxed border-t border-[#2B3139]/60">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'contact' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display font-extrabold text-xl text-white">
                  {t('İletişim & Destek Masası', 'Contact & Support Desk')}
                </h2>
                <p className="text-xs text-[#848E9C] mt-0.5">
                  {t(
                    'Öneri, hata bildirimi, yeni parite talebi veya kurumsal iş birliği için bize doğrudan ulaşabilirsin.',
                    'Reach out directly for feature suggestions, bug reports, new ticker requests, or partnerships.'
                  )}
                </p>
              </div>

              {sent ? (
                <div className="p-6 rounded-2xl bg-[#12261F] border border-[#0ECB81]/50 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-[#0ECB81] mx-auto" />
                  <div className="font-display font-bold text-lg text-white">
                    {t(
                      'Mesajın Broker Academy Ekibine İletildi!',
                      'Your Message Has Been Sent!'
                    )}
                  </div>
                  <p className="text-xs text-[#B7BDC6]">
                    {t(
                      'Geri bildirimin için teşekkürler. Destek ekibimiz en kısa sürede inceleyecektir.',
                      'Thank you for your feedback. Our team will review it shortly.'
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-2 px-4 py-2 rounded-xl bg-[#181A20] border border-[#2B3139] text-xs font-bold text-[#FCD535] cursor-pointer"
                  >
                    {t('Yeni Mesaj Yaz', 'Write Another Message')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitContact} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-[#848E9C] mb-1">
                        {t('Adın Soyadın', 'Full Name')}
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder={t('Örn. Emre Yılmaz', 'e.g. Alex Morgan')}
                        className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FCD535]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#848E9C] mb-1">
                        {t('E-Posta Adresin', 'Email Address')}
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder={t('ornek@brokeracademy.app', 'you@brokeracademy.app')}
                        className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FCD535]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#848E9C] mb-1">
                      {t('Konu', 'Subject')}
                    </label>
                    <select
                      value={contactTopic}
                      onChange={(e) => setContactTopic(e.target.value)}
                      className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FCD535]"
                    >
                      <option value="general">{t('Genel Destek & Öneri', 'General Support & Feedback')}</option>
                      <option value="pair">{t('Yeni Parite / İndikatör Talebi', 'New Market Pair / Indicator')}</option>
                      <option value="bug">{t('Teknik Hata Bildirimi', 'Bug Report')}</option>
                      <option value="academy">{t('Akademi & Eğitim İçeriği', 'Academy & Curriculum')}</option>
                      <option value="partner">{t('Kurumsal İş Birliği', 'Enterprise Partnership')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs text-[#848E9C] mb-1">
                      {t('Mesajın', 'Message')}
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder={t(
                        'Görüşünü veya talebini detaylıca yazabilirsin...',
                        'Share your feedback or request in detail...'
                      )}
                      className="w-full bg-[#0B0E11] border border-[#2B3139] rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#FCD535] resize-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="text-xs text-[#848E9C]">
                      {t('Kurumsal E-Posta:', 'Support Email:')}{' '}
                      <span className="font-mono text-[#FCD535]">destek@brokeracademy.app</span>
                    </div>
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-xl gold-gradient text-[#0B0E11] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {t('Mesajı Gönder', 'Send Message')}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {tab === 'legal' && (
            <div className="space-y-4">
              <div>
                <h2 className="font-display font-extrabold text-xl text-white flex items-center gap-2">
                  <Scale className="w-5 h-5 text-[#FCD535]" />
                  {t(
                    'Yasal Uyarılar, Risk Bildirimi ve Gizlilik Politikası',
                    'Legal Disclaimer, Risk Disclosure & Privacy Policy'
                  )}
                </h2>
                <p className="text-xs text-[#848E9C] mt-1">
                  {t(
                    'Broker Academy & Trading Simulator kullanım koşulları ve sermaye piyasası bilgilendirmesi',
                    'Terms of use, capital markets disclaimer, and privacy standards'
                  )}
                </p>
              </div>

              <div className="space-y-3 text-xs text-[#B7BDC6] leading-relaxed">
                <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#FCD535]/30 space-y-1.5">
                  <div className="font-display font-bold text-sm text-[#FCD535]">
                    {t(
                      '1. Yatırım Tavsiyesi Değildir (SPK Bilgilendirmesi)',
                      '1. Not Investment Advice'
                    )}
                  </div>
                  <p>
                    {t(
                      'Bu uygulamada yer alan tüm fiyat verileri, teknik analiz göstergeleri (EMA, RSI, MACD, Bollinger), otomatik al-sat sinyalleri, backtest sonuçları, analist yorumları ve finansal haber özetleri yalnızca eğitim ve bilgilendirme amaçlıdır. Hiçbir içerik yatırım danışmanlığı veya alım-satım tavsiyesi niteliği taşımaz.',
                      'All price feeds, technical indicators (EMA, RSI, MACD, Bollinger), trade signals, backtest outputs, and financial news summaries in this application are strictly for educational and informational purposes and do not constitute financial or investment advice.'
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5">
                  <div className="font-display font-bold text-sm text-white">
                    {t(
                      '2. Sanal Eğitim & Simülasyon Platformu Beyanı',
                      '2. Virtual Simulation Environment'
                    )}
                  </div>
                  <p>
                    {t(
                      'Broker Academy & Trading Simulator üzerinden gerçekleştirilen tüm spot, kaldıraçlı vadeli işlem, copy trade, staking, holding yatırımı ve banka kredisi işlemleri tamamen sanal bakiye ile yürütülür. Platform gerçek para yatırma, çekme veya gerçek borsa emri iletimi gerçekleştirmez.',
                      'All spot trades, leveraged futures, copy trading, holding investments, and bank loans use virtual balances exclusively. No real deposits, withdrawals, or live brokerage orders take place.'
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5">
                  <div className="font-display font-bold text-sm text-white">
                    {t('3. Kaldıraç ve Piyasa Riski Bildirimi', '3. Leverage & Market Risk Notice')}
                  </div>
                  <p>
                    {t(
                      'Gerçek finansal piyasalarda kripto varlık, hisse senedi, döviz ve yüksek kaldıraçlı türev işlemleri yüksek volatilite ve anapara kaybı riski barındırır. Simülasyon ortamında elde edilen sanal kazançlar gerçek piyasa performansının garantisi değildir.',
                      'Real-world trading in cryptocurrencies, equities, forex, and leveraged derivatives involves substantial risk of capital loss. Simulated gains never guarantee real-market results.'
                    )}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B0E11] border border-[#2B3139] space-y-1.5">
                  <div className="font-display font-bold text-sm text-white">
                    {t('4. Gizlilik Politikası & KVKK Uyumu', '4. Privacy Policy & Data Control')}
                  </div>
                  <p>
                    {t(
                      'Oyun içi portföy verileriniz, eğitim ilerlemeniz, işlem günlüğünüz ve holding kayıtlarınız yerel tarayıcı depolamanızda (ve isteğe bağlı Google bulut hesabınızda) güvenle saklanır. Dilediğiniz zaman Profil menüsünden sıfırlayabilirsiniz.',
                      'Your portfolio, academy progress, trade journal, and holding state are stored securely in local browser storage (and optionally synced to your signed-in cloud account). You may export or reset your data anytime in Profile.'
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
