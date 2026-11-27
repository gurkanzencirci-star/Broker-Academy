/**
 * Bulletproof Zero-Conflict Turkish -> English Live i18n Bridge
 *
 * Key Architectural Guarantee:
 * - Only records & restores text nodes and attributes that THIS bridge actually translated.
 * - Never touches or caches React-managed English text, live numbers, or `data-no-i18n="true"` subtrees.
 * - When toggling EN -> TR, restores ONLY nodes whose current value still equals the bridge's translation,
 *   eliminating all React reconciliation race conditions and button-state glitches.
 */

const EXACT_PHRASES: [string, string][] = [
  // Core Navigation & Common Actions
  ['Ana Ekran', 'Dashboard'],
  ['Genel Bakış', 'Overview'],
  ['Ana Sayfa', 'Home'],
  ['Ana Sayfaya Geç', 'Go to Dashboard'],
  ['Trading', 'Trading'],
  ['Borsa & Vadeli', 'Trade & Futures'],
  ['Holding', 'Holding'],
  ['Holding & İK', 'Holding & HR'],
  ['Akademi', 'Academy'],
  ['Oyun & Lig', 'Arena & League'],
  ['Oyun Arenası', 'Game Arena'],
  ['Otomatik İK', 'Auto-HR'],
  ['Otomatik İşe Alım', 'Auto-Hire'],
  ['Otomatik Kovma', 'Auto-Fire'],
  ['Profil', 'Profile'],
  ['Profilim', 'My Profile'],
  ['Mağaza', 'Store'],
  ['VIP & Mağaza', 'VIP & Store'],
  ['VIP & PRO Mağaza', 'VIP & PRO Store'],
  ['Rehber & Yasal', 'Guide & Legal'],
  ['Hızlı Arama', 'Quick Search'],
  ['Ara', 'Search'],
  ['Kapat', 'Close'],
  ['Kaydet', 'Save'],
  ['İptal', 'Cancel'],
  ['Geri', 'Back'],
  ['İleri', 'Next'],
  ['Devam Et', 'Continue'],
  ['Onayla', 'Confirm'],
  ['Uygula', 'Apply'],
  ['Sıfırla', 'Reset'],
  ['Yenile', 'Refresh'],
  ['Tümü', 'All'],
  ['Hepsi', 'All'],
  ['Aktif', 'Active'],
  ['Pasif', 'Inactive'],
  ['Açık', 'Open'],
  ['Kapalı', 'Closed'],
  ['AÇIK', 'OPEN'],
  ['KAPALI', 'CLOSED'],
  ['Tamamlandı', 'Completed'],
  ['Devam Ediyor', 'In Progress'],
  ['Bekliyor', 'Pending'],
  ['Kilitli', 'Locked'],
  ['Başla', 'Start'],
  ['Önizle', 'Preview'],
  ['Yönet', 'Manage'],
  ['İncele', 'Inspect'],
  ['Detay', 'Details'],
  ['Satın Al', 'Buy'],
  ['Yükselt', 'Upgrade'],
  ['Sat', 'Sell'],
  ['Al', 'Buy'],
  ['AL', 'BUY'],
  ['SAT', 'SELL'],
  ['ALIM', 'BUY'],
  ['SATIŞ', 'SELL'],
  ['Kasa', 'Cash'],
  ['KASA', 'CASH'],
  ['Likit Kasa', 'Available Cash'],
  ['Net Servet', 'Net Worth'],
  ['Toplam Servet', 'Total Net Worth'],
  ['Toplam Net Servet', 'Total Net Worth'],
  ['Günlük Pasif Gelir', 'Daily Passive Income'],
  ['Günlük Pasif', 'Daily Passive'],
  ['Günlük Gelir', 'Daily Income'],
  ['Günlük Gider', 'Daily Expense'],
  ['Günlük Net Kâr', 'Daily Net Profit'],
  ['Kredi Notu', 'Credit Score'],
  ['Kredi Puanı', 'Credit Score'],
  ['Seviye', 'Level'],
  ['SEVİYE', 'LEVEL'],
  ['Gün', 'Day'],
  ['GÜN', 'DAY'],
  ['Canlı', 'Live'],
  ['Canlı Veri', 'Live Feed'],
  ['Simülasyon', 'Simulation'],
  ['Ödülü Al', 'Claim Reward'],
  ['Günlük Ödül', 'Daily Bonus'],
  ['İşlem Aç', 'Open Trade'],
  ['İşlem Terminali', 'Trade Terminal'],
  ['Hızlı Emir', 'Quick Order'],
  ['Pozisyonlar', 'Positions'],
  ['Balina', 'Whales'],
  ['Balina Akışı', 'Whale Flow'],

  // Footer, Info Modals & Compliance
  ['Kurumsal & Yasal', 'Corporate & Legal'],
  ['Hakkımızda', 'About Us'],
  ['Sıkça Sorulanlar', 'FAQ'],
  ['Sıkça Sorulan Sorular', 'Frequently Asked Questions'],
  ['SSS', 'FAQ'],
  ['Yasal Uyarılar & KVKK', 'Legal & Privacy'],
  ['Yasal & KVKK', 'Legal & Privacy'],
  ['İletişim & Destek', 'Contact & Support'],
  ['İletişim', 'Contact'],
  ['Yasal Uyarı & Sermaye Piyasası Risk Bilgilendirmesi', 'Legal Disclaimer & Market Risk Notice'],
  ['Tam Yasal Metni Oku', 'Read Full Legal Notice'],
  ['Yatırım Tavsiyesi Değildir:', 'Not Investment Advice:'],
  ['Risk Bildirimi', 'Risk Disclosure'],
  ['Kullanım Koşulları', 'Terms of Use'],
  ['Gizlilik & KVKK', 'Privacy Policy'],
  ['Canlı Veri Akışı', 'Live Market Feed'],
  ['Canlı Binance', 'Live Binance'],
  ['Şirket Hattı', 'Executive Line'],
  ['Mesajı Aç', 'Open Message'],
  ['Şirket Yönetici Mesajları & Bilanço', 'Executive Messages & Balance Sheet'],
  ['Canlı Binance Balina & İşlem Bildirimleri', 'Live Whale & Trade Notifications'],
  ['Ses Efektleri Açık', 'Sound Effects On'],
  ['Ses Efektleri Kapalı', 'Sound Effects Off'],
  ['Gelişmiş Profil & Hesap Yönetimi', 'Advanced Profile & Account'],
  ['Tüm hakları saklıdır.', 'All rights reserved.'],

  // Trade, Futures, Options, Quant, Bots, Scanner, Journal, Backtest, Copy Trade
  ['Vadeli & Spot', 'Futures & Spot'],
  ['Vadeli', 'Futures'],
  ['Spot', 'Spot'],
  ['Opsiyon & Varant', 'Options Desk'],
  ['Opsiyon Masası', 'Options Desk'],
  ['Quant & Analiz', 'Quant Suite'],
  ['Quant Masası', 'Quant Desk'],
  ['Bot & Halka Arz', 'Bots & IPO'],
  ['Çoklu Grafik', 'Multi-Chart'],
  ['Piyasa Tarayıcı', 'Market Scanner'],
  ['Tarayıcı', 'Scanner'],
  ['Sinyaller', 'Signals'],
  ['Portföy', 'Portfolio'],
  ['Portföy Raporu', 'Portfolio Report'],
  ['Sepet Yap', 'Baskets'],
  ['Analizler', 'Research'],
  ['125x Hesap', '125x Calc'],
  ['Risk Hesaplayıcı', 'Risk Calculator'],
  ['Strateji Backtest', 'Strategy Backtest'],
  ['İşlem Günlüğü', 'Trading Journal'],
  ['Grafik', 'Chart'],
  ['Emir Defteri', 'Order Book'],
  ['Son İşlemler', 'Recent Trades'],
  ['İşlem Yap', 'Trade'],
  ['Gösterge (Mark)', 'Mark Price'],
  ['Gösterge Fiyatı', 'Mark Price'],
  ['Endeks', 'Index Price'],
  ['Endeks Fiyatı', 'Index Price'],
  ['Fonlama / Geri Sayım', 'Funding / Countdown'],
  ['Fonlama Oranı', 'Funding Rate'],
  ['24s Yüksek', '24h High'],
  ['24s Düşük', '24h Low'],
  ['24s Hacim', '24h Volume'],
  ['24s Değişim', '24h Change'],
  ['Açık Faiz (OI)', 'Open Interest (OI)'],
  ['İzole', 'Isolated'],
  ['Çapraz', 'Cross'],
  ['Tek Yön', 'One-Way'],
  ['Kaldıraç Ayarı', 'Leverage Control'],
  ['Piyasa Emri', 'Market Order'],
  ['Limit Emri', 'Limit Order'],
  ['Stop-Limit Emri', 'Stop-Limit Order'],
  ['Piyasa', 'Market'],
  ['Limit', 'Limit'],
  ['Açık Pozisyonlar', 'Open Positions'],
  ['Açık Emirler', 'Open Orders'],
  ['Bekleyen Emirler', 'Pending Orders'],
  ['Varlıklarım', 'My Assets'],
  ['Spot Cüzdan', 'Spot Wallet'],
  ['İşlem Geçmişi', 'Trade History'],
  ['Fiyat Alarmları', 'Price Alerts'],
  ['Alarm Kur', 'Set Alert'],
  ['Açık vadeli işlem pozisyonunuz bulunmuyor.', 'You have no open futures positions.'],
  ['İlk Pozisyonu Aç', 'Open First Position'],
  ['Büyüklük', 'Size'],
  ['Kontrat / Hacim', 'Contracts / Size'],
  ['Teminat', 'Margin'],
  ['Başlangıç Teminatı', 'Initial Margin'],
  ['Sürdürme Teminatı', 'Maintenance Margin'],
  ['Giriş Fiyatı', 'Entry Price'],
  ['Çıkış Fiyatı', 'Exit Price'],
  ['Güncel Fiyat', 'Current Price'],
  ['Likidasyon', 'Liquidation'],
  ['Likidasyon Fiyatı', 'Liquidation Price'],
  ['Kâr Al (TP)', 'Take Profit (TP)'],
  ['Zarar Durdur (SL)', 'Stop Loss (SL)'],
  ['Pozisyonu Kapat', 'Close Position'],
  ['Tümünü Kapat', 'Close All'],
  ['Tersine Çevir', 'Reverse Position'],
  ['Kripto Paralar', 'Crypto'],
  ['Kripto', 'Crypto'],
  ['BIST 100', 'BIST 100'],
  ['BIST Hisseleri', 'BIST Stocks'],
  ['ABD & Forex', 'US & Forex'],
  ['Küresel Hisseler', 'Global Equities'],
  ['Altın & Emtia', 'Gold & Commodities'],
  ['Emtia', 'Commodities'],
  ['TEFAS Fonları', 'TEFAS Funds'],
  ['Fonlar', 'Funds'],
  ['Favoriler', 'Favorites'],
  ['Yükselenler', 'Top Gainers'],
  ['Düşenler', 'Top Losers'],
  ['Popüler', 'Popular'],
  ['Aramaya uygun parite bulunamadı.', 'No matching market pair found.'],
  ['BIST Yerel TL Fiyatı', 'BIST Native TRY Price'],
  ['Piyasa Nabzı', 'Market Pulse'],
  ['Isı Haritası', 'Heatmap'],
  ['Piyasa Isı Haritası', 'Market Heatmap'],
  ['Korku & Açgözlülük Endeksi', 'Fear & Greed Index'],
  ['Aşırı Korku', 'Extreme Fear'],
  ['Korku', 'Fear'],
  ['Açgözlülük', 'Greed'],
  ['Aşırı Açgözlülük', 'Extreme Greed'],
  ['Yükselen', 'Advancing'],
  ['Düşen', 'Declining'],
  ['Yatay', 'Flat'],
  ['Güçlü Al', 'Strong Buy'],
  ['Güçlü Sat', 'Strong Sell'],
  ['Al Sinyali', 'Buy Signal'],
  ['Sat Sinyali', 'Sell Signal'],
  ['Bekle', 'Hold'],
  ['Destek', 'Support'],
  ['Direnç', 'Resistance'],
  ['Alım Bölgesi', 'Demand Zone'],
  ['Satım Bölgesi', 'Supply Zone'],
  ['Trend Yönü', 'Trend Direction'],
  ['Yükseliş Trendi', 'Uptrend'],
  ['Düşüş Trendi', 'Downtrend'],
  ['Yatay Piyasa', 'Sideways'],
  ['Volatilite', 'Volatility'],
  ['Korelasyon', 'Correlation'],
  ['Sharpe Oranı', 'Sharpe Ratio'],
  ['Maksimum Düşüş', 'Max Drawdown'],
  ['Kazanma Oranı', 'Win Rate'],
  ['Kâr Faktörü', 'Profit Factor'],
  ['Toplam İşlem', 'Total Trades'],
  ['CSV Dışa Aktar', 'Export CSV'],
  ['Kopyala', 'Copy'],
  ['Takip Et', 'Follow'],
  ['Takipten Çık', 'Unfollow'],
  ['Kopyalamayı Durdur', 'Stop Copying'],
  ['Botu Başlat', 'Start Bot'],
  ['Botu Durdur', 'Stop Bot'],
  ['Grid Bot', 'Grid Bot'],
  ['Oto-DCA', 'Auto-DCA'],
  ['Backtest Çalıştır', 'Run Backtest'],
  ['Simülasyonu Başlat', 'Run Simulation'],

  // Academy (Duolingo, Drills, Glossary, Calendar, News, Forum)
  ['Dersler & Sözlük', 'Lessons & Glossary'],
  ['Grafik Pratik', 'Chart Drills'],
  ['Grafik Okuma Akademisi', 'Chart Reading Academy'],
  ['Ekonomik Takvim', 'Economic Calendar'],
  ['Canlı Haberler', 'Live News'],
  ['Tüm Haberler', 'All News'],
  ['BIST & Şirket', 'BIST & Equities'],
  ['Makro & Döviz', 'Macro & FX'],
  ['Haberler', 'News'],
  ['Topluluk', 'Community'],
  ['Forum & Sohbet', 'Forum & Community'],
  ['Profesyonel Broker Okulu ve Piyasa Araştırma Merkezi', 'Professional Broker Academy & Research Center'],
  ['120 Ders & Sınav', '120 Lessons & Exams'],
  ['Mum Formasyonları', 'Candlestick Patterns'],
  ['Finans Sözlüğü', 'Financial Glossary'],
  ['Hafıza Kartları', 'Flashcards'],
  ['Kalanlar', 'Remaining'],
  ['Bitenler', 'Completed'],
  ['Geçildi', 'Passed'],
  ['Ders Tamamlandı', 'Lesson Completed'],
  ['Broker Altın Kuralı:', 'Broker Golden Rule:'],
  ['Cevapları Kontrol Et', 'Check Answers'],
  ['Sınavı Tamamla ve Ödülü Al', 'Complete Exam & Claim Reward'],
  ['Sonraki Ders', 'Next Lesson'],
  ['Sonraki Formasyon →', 'Next Pattern →'],
  ['Yükseliş (Boğa)', 'Bullish (Up)'],
  ['Düşüş (Ayı)', 'Bearish (Down)'],
  ['Kararsızlık / Nötr', 'Indecision / Neutral'],
  ['Formasyon Çözümlemesi', 'Pattern Breakdown'],
  ['Doğru Okudun!', 'Spot On!'],
  ['Yanlış Tahmin', 'Wrong Call'],
  ['İncelendi', 'Reviewed'],
  ['Terimi Göster', 'Show Term'],
  ['Cevabı Çevir', 'Flip Card'],
  ['← Önceki Kart', '← Previous Card'],
  ['Sonraki Kart', 'Next Card'],
  ['Tanımı görmek için karta tıkla', 'Click card to reveal definition'],
  ['Temel Kavramlar', 'Core Concepts'],
  ['Kaldıraç & Vadeli', 'Leverage & Futures'],
  ['Teknik Analiz', 'Technical Analysis'],
  ['Risk Yönetimi', 'Risk Management'],
  ['Kripto & DeFi', 'Crypto & DeFi'],
  ['BIST & Hisse', 'BIST & Equities'],
  ['Makroekonomi', 'Macroeconomics'],
  ['Ekonomik Veri Takvimi', 'Economic Calendar'],
  ['Beklenti', 'Forecast'],
  ['Önceki', 'Previous'],
  ['Gerçekleşen', 'Actual'],
  ['Önem', 'Impact'],
  ['Yüksek Etki', 'High Impact'],
  ['Orta Etki', 'Medium Impact'],
  ['Düşük Etki', 'Low Impact'],
  ['Mesaj Gönder', 'Send Message'],
  ['Paylaş', 'Post'],
  ['Beğen', 'Like'],
  ['Yorumlar', 'Comments'],

  // Holding, Banking, IPO, HR, Boardroom
  ['Yönetim Kurulu', 'Boardroom'],
  ['Halka Arz (IPO)', 'IPO Launchpad'],
  ['Halka Arz', 'IPO'],
  ['Banka & Kredi', 'Bank & Credit'],
  ['Kurumsal Banka', 'Corporate Bank'],
  ['Şirketler & Tesis', 'Companies & Plants'],
  ['Operasyon & İK', 'Operations & HR'],
  ['Toplantı & Görevler', 'Meetings & Missions'],
  ['Agresif Büyüme', 'Aggressive Growth'],
  ['Dengeli Kurumsal', 'Balanced Corporate'],
  ['Nakit Koruması', 'Cash Defense'],
  ['Maaşlı Broker Ekibi', 'Salaried Broker Team'],
  ['Mining Pasif Geliri', 'Mining Passive Yield'],
  ['Danışmanlık Portföyleri', 'Advisory Portfolios'],
  ['Asistan Bilanço Postası', 'Assistant Balance Sheet Mail'],
  ['Mining Çiftliği', 'Mining Farm'],
  ['Danışmanlık', 'Consulting'],
  ['Asistan Posta', 'Executive Mail'],
  ['Günlük Toplam Maaş Gideri:', 'Total Daily Payroll:'],
  ['Henüz maaşlı çalışan almadın', 'No salaried staff hired yet'],
  ['İşe Al', 'Hire'],
  ['Kov', 'Fire'],
  ['Feshet', 'Terminate'],
  ['Prim Ver', 'Pay Bonus'],
  ['Otomatik İK', 'Auto-HR'],
  ['Toplantı Organize Et', 'Organize Meeting'],
  ['Kredi Çek', 'Take Loan'],
  ['Krediyi Kapat', 'Repay Loan'],
  ['Vadeli Mevduat Aç', 'Open Term Deposit'],
  ['Mevduatı Boz', 'Withdraw Deposit'],
  ['Aktif Krediler', 'Active Loans'],
  ['Vadeli Mevduatlar', 'Term Deposits'],
  ['Kredi Limiti', 'Credit Limit'],
  ['Gong Çal & Halka Arz Et', 'Ring Bell & Launch IPO'],
  ['Temettü Dağıt', 'Distribute Dividend'],
  ['Geri Alım Yap', 'Share Buyback'],

  // Tycoon, Arena, League, Duels, Auctions, Badges
  ['Görevler & Çark', 'Missions & Wheel'],
  ['Broker Ligi', 'Broker League'],
  ['Canlı İhale', 'Live Auctions'],
  ['Canlı İhale Arenası', 'Live Auction Arena'],
  ['1v1 Düello', '1v1 Duels'],
  ['İnşaat Projeleri', 'Mega Projects'],
  ['Küresel Şehirler', 'Global Cities'],
  ['VC & Startup', 'VC & Startups'],
  ['İmparatorluk', 'Empire'],
  ['Rozetler', 'Badges'],
  ['Başarımlar', 'Achievements'],
  ['Genel Merkez', 'Headquarters'],
  ['Lüks Koleksiyon', 'Luxury Fleet'],
  ['Ortaklık & Davet', 'Partners & Invite'],
  ['Mevcut Genel Merkez', 'Current Headquarters'],
  ['MEVCUT GENEL MERKEZ', 'CURRENT HEADQUARTERS'],
  ['Yatlar', 'Yachts'],
  ['Özel Jetler', 'Private Jets'],
  ['Süper Otomobiller', 'Supercars'],
  ['Lüks Saatler', 'Luxury Watches'],
  ['Tarım & Hayvancılık', 'Agri & Farming'],
  ['İnşaat & AVM', 'Real Estate & Malls'],
  ['Enerji & Maden', 'Energy & Mining'],
  ['Teknoloji & Finans', 'Tech & Finance'],
  ['Savunma Sanayii', 'Defense Industry'],
  ['Teklif Ver', 'Place Bid'],
  ['Düelloya Başla', 'Start Duel'],
  ['Çarkı Çevir', 'Spin Wheel'],
  ['Sıralama', 'Leaderboard'],
  ['Sezon Bileti', 'Season Pass'],

  // Ranks, Tiers & Levels
  ['Jr. Piyasa Analisti', 'Jr. Market Analyst'],
  ['Kıdemli Piyasa Analisti', 'Senior Market Analyst'],
  ['Lisanslı Broker', 'Licensed Broker'],
  ['Kıdemli Yatırım Uzmanı', 'Senior Investment Specialist'],
  ['Türev & Kaldıraç Stratejisti', 'Derivatives Strategist'],
  ['Portföy Yönetim Direktörü', 'Portfolio Director'],
  ['Hazine & Fon Başkanı', 'Head of Treasury & Funds'],
  ['Yatırım Bankası Direktörü', 'Investment Banking Director'],
  ['Holding İcra Başkanı (CEO)', 'Holding Chief Executive (CEO)'],
  ['Yönetim Kurulu Başkanı', 'Chairman of the Board'],
  ['Küresel Sermaye Lideri', 'Global Capital Leader'],
  ['Grandmaster Finans Mimarı', 'Grandmaster Financial Architect'],
  ['Bronz Kademe', 'Bronze Tier'],
  ['Gümüş Kademe', 'Silver Tier'],
  ['Altın Kademe', 'Gold Tier'],
  ['Platin Kademe', 'Platinum Tier'],
  ['Elmas Kademe', 'Diamond Tier'],
  ['Zümrüt Kademe', 'Emerald Tier'],
  ['Kraliyet Zirvesi', 'Royal Summit'],
  ['Başlangıç', 'Beginner'],
  ['Orta', 'Intermediate'],
  ['İleri', 'Advanced'],
  ['Profesyonel', 'Professional'],
  ['Kurumsal', 'Institutional'],
  ['Endüstriyel', 'Industrial'],
  ['Efsanevi', 'Legendary'],
  ['Düşük Risk', 'Low Risk'],
  ['Orta Risk', 'Medium Risk'],
  ['Yüksek Risk', 'High Risk'],
  ['Yüksek Getiri', 'High Yield'],
  ['Düşük', 'Low'],
  ['Yüksek', 'High'],
  ['Kritik', 'Critical'],
  ['Pozitif', 'Positive'],
  ['Negatif', 'Negative'],
  ['Nötr', 'Neutral'],
  ['Güçlü', 'Strong'],

  // Profile, Auth & Store
  ['Google ile Giriş Yap', 'Sign in with Google'],
  ['Çıkış Yap', 'Sign Out'],
  ['Misafir Hesap', 'Guest Account'],
  ['Bulut Senkronizasyonu', 'Cloud Sync'],
  ['Ücretsiz Plan', 'Free Plan'],
  ['PRO Plan', 'PRO Plan'],
  ['VIP Plan', 'VIP Plan'],
  ['Aktif Plan', 'Active Plan'],
  ['Hesabı Sıfırla', 'Reset Account'],
  ['Tercihler', 'Preferences'],
  ['İstatistikler', 'Statistics'],
  ['Kariyer', 'Career'],
  ['Hesap', 'Account'],
];

const W_START = '(?<![a-zA-ZçğıöşüÇĞİÖŞÜ])';
const W_END = '(?![a-zA-ZçğıöşüÇĞİÖŞÜ])';
const wb = (phrase: string) => new RegExp(`${W_START}${phrase}${W_END}`, 'g');

const SEGMENT_REPLACEMENTS: [RegExp, string][] = [
  // Full Sentences & Hero Taglines
  [
    /Gerçek zamanlı piyasa verileriyle sıfır riskli işlem antrenmanı, kurumsal broker eğitimi ve holding yönetimi tek platformda\./g,
    'Zero-risk trading simulator with real-time global market feeds, institutional broker academy, and holding management on one platform.',
  ],
  [
    /Broker Academy & Trading Simulator, finansal okuryazarlık ve teknik analiz antrenmanı amacıyla geliştirilmiş sanal bir işlem simülatörüdür\. Canlı piyasa verileri ve göstergeler SPK mevzuatı kapsamında yatırım danışmanlığı oluşturmaz; platformda gerçek para ile işlem yapılmaz\./g,
    'Broker Academy & Trading Simulator is a virtual trading platform built for financial literacy and technical analysis training. Live market quotes and indicators do not constitute licensed investment advice; no real money is traded.',
  ],
  [
    /Yapılandırılmış 120 derslik müfredat, 200\+ formasyonlu interaktif grafik antrenmanı, 165\+ terim sözlüğü, canlı haber odası ve gerçek piyasa verili topluluk forumu\./g,
    'Structured 120-lesson Duolingo-style path, 200+ chart pattern drills, 165+ financial glossary, live newsroom, and community desk.',
  ],
  [
    /Maaşlı trader'larına sermaye tahsis et, yüksek verimli ASIC & AI GPU çiftliklerinden pasif gelir üret, asistanından günlük bilanço raporları al\./g,
    'Allocate capital to salaried traders, generate passive yield from ASIC & AI GPU mining farms, and receive daily balance sheet reports.',
  ],
  [/Otonom Trader Ekibi, Veri Merkezi & Danışmanlık Masası/g, 'Autonomous Trading Desk, Data Center & Advisory'],
  [/HOLDİNG OPERASYON · BROKER KADROSU · GPU MİNİNG TESİSİ/g, 'HOLDING OPS · BROKER TEAM · GPU MINING FACILITY'],
  [/0’DAN PROFESYONELE BROKER MÜFREDATI/g, 'ZERO-TO-PRO BROKER CURRICULUM'],
  [/PROFESYONEL FİNANS & BROKER YETERLİLİK SERTİFİKASI/g, 'PROFESSIONAL FINANCE & BROKER CERTIFICATION'],
  [/İNTERAKTİF UYGULAMA LABORATUVARI/g, 'INTERACTIVE RISK & LEVERAGE LAB'],
  [/HIZLI FİNANS KAVRAM KARTLARI/g, 'RAPID FINANCE FLASHCARDS'],
  [/MUM FORMASYONU TESTİ/g, 'CANDLESTICK PATTERN DRILL'],
  [/Bu Mum Formasyonu Hangi Yönü İşaret Ediyor\?/g, 'Which Direction Does This Pattern Signal?'],
  [
    /Kaldıraç ve Stop-Loss oranını canlı kaydırarak likidasyon güvenliğini test et/g,
    'Slide leverage and stop-loss distance to test liquidation safety live',
  ],
  [/Güvenli: Stop-Loss Likidasyondan Önce Çalışır/g, 'Safe: Stop-Loss Triggers Before Liquidation'],
  [/Dikkat: Stop-Loss Öncesi Likidasyon Riski!/g, 'Warning: Liquidation Occurs Before Stop-Loss!'],
  [
    /Soldaki mum dizilimini incele, fitil uzunluklarına ve son mumun gövdesine dikkat et\. Bir yön seçtiğinde formasyonun adı ve profesyonel yorumu burada açılacak\./g,
    'Analyze the candlestick sequence on the left—check wick lengths and body structure. Pick a direction to reveal the pattern name and pro analysis.',
  ],
  [
    /Tüm soruları doğru bil, ödül ve sertifika puanı kazan/g,
    'Answer all questions correctly to earn cash, XP & diploma credit',
  ],
  [/Çalışanlar senin yerine otomatik işlem açar\./g, 'Staff execute automated trades on your behalf.'],
  [/Çalışan ata & yönetim primi kazan/g, 'Assign staff & earn management fees'],
  [/likidasyon mesafesini daraltır\./g, 'narrows liquidation buffer.'],
  [/canlı grafiğini aç/g, 'open live chart'],

  // Multi-word Financial & UI Phrases
  [/Kaldıraç Oranı/g, 'Leverage Ratio'],
  [/Stop-Loss Mesafesi/g, 'Stop-Loss Distance'],
  [/Likidasyon Tamponu/g, 'Liquidation Buffer'],
  [/Likidasyon Mesafesi/g, 'Liquidation Distance'],
  [/2R Hedef Kâr/g, '2R Target Profit'],
  [/Stop Zarar Limiti/g, 'Stop Loss Cap'],
  [/Ders Değerlendirme Sınavı/g, 'Lesson Assessment Quiz'],
  [/Toplam Hashrate/g, 'Total Hashrate'],
  [/Aktif Kadro/g, 'Active Staff'],
  [/Aktif Çalışan Kadron/g, 'Active Executive Team'],
  [/Günlük Toplam Maaş/g, 'Total Daily Salary'],
  [/Günlük Maaş/g, 'Daily Salary'],
  [/Günlük Net/g, 'Daily Net'],
  [/Günlük Getiri/g, 'Daily Yield'],
  [/Günlük Kâr/g, 'Daily Profit'],
  [/Toplam Kâr\/Zarar/g, 'Total PnL'],
  [/Gerçekleşen K\/Z/g, 'Realized PnL'],
  [/Anlık K\/Z/g, 'Unrealized PnL'],
  [/Net K\/Z/g, 'Net PnL'],
  [/Toplam Güç/g, 'Total Power'],
  [/okunmamış rapor/g, 'unread reports'],
  [/Günlük rapor aktif/g, 'Daily reports active'],
  [/Aday Havuzu/g, 'Talent Pool'],
  [/Sermaye Tahsisi/g, 'Allocated Capital'],
  [/Başarı Oranı/g, 'Win Rate'],
  [/Bekleyen Prim/g, 'Pending Bonus'],
  [/Ödenen Prim/g, 'Paid Bonus'],
  [/İşe Alım Maliyeti/g, 'Hiring Cost'],
  [/Yeni Teklifleri Tara/g, 'Refresh Offers'],
  [/Bilanço Raporu İste/g, 'Request Balance Sheet'],
  [/finansal gösterge/g, 'financial metrics'],
  [/Yüksek kaldıraç/g, 'High leverage'],
  [/Holding Seviye Çarpanı:/g, 'Holding Level Multiplier:'],
  [/Korku & Açgözlülük/g, 'Fear & Greed'],
  [/Piyasa Değeri/g, 'Market Cap'],
  [/İşlem Hacmi/g, 'Trading Volume'],
  [/Giriş Fiyatı/g, 'Entry Price'],
  [/Çıkış Fiyatı/g, 'Exit Price'],
  [/Hedef Fiyat/g, 'Target Price'],
  [/Zarar Kes/g, 'Stop Loss'],
  [/Kâr Al/g, 'Take Profit'],
  [/Risk \/ Ödül/g, 'Risk / Reward'],
  [/Risk\/Ödül/g, 'Risk/Reward'],
  [/Kredi Limiti/g, 'Credit Limit'],
  [/Kredi Notu/g, 'Credit Score'],
  [/Faiz Oranı/g, 'Interest Rate'],
  [/Vade Süresi/g, 'Term Length'],
  [/Aylık Taksit/g, 'Monthly Payment'],
  [/Günlük Taksit/g, 'Daily Payment'],
  [/Sınav Sorusu/g, 'Exam Questions'],
  [/Şans Çarkı/g, 'Prize Wheel'],
  [/GRAFİK İSABET/g, 'CHART ACCURACY'],
  [/Borsa İstanbul/g, 'Borsa Istanbul'],
  [/Gram Altın/g, 'Gram Gold'],
  [/Gram Gümüş/g, 'Gram Silver'],
  [/Dolar \/ TL/g, 'USD / TRY'],
  [/Euro \/ TL/g, 'EUR / TRY'],

  // Dynamic Turkish Patterns (Day, Level, Time Ago, Units)
  [/\bGün\s+(\d+)/g, 'Day $1'],
  [/\bSv\.(\d+)/g, 'Lv.$1'],
  [/(\d+)\s+saat önce/gi, '$1h ago'],
  [/(\d+)\s+dk önce/gi, '$1m ago'],
  [/(\d+)\s+dakika önce/gi, '$1m ago'],
  [/(\d+)\s+sn önce/gi, '$1s ago'],
  [/(\d+)\s+gün önce/gi, '$1d ago'],
  [/Az önce/gi, 'Just now'],
  [/\/gün\b/g, '/day'],
  [/\/saat\b/g, '/hr'],
  [/\/ay\b/g, '/mo'],
  [/Katrilyon ₺/g, 'Q ₺'],
  [/Trilyon ₺/g, 'T ₺'],
  [/Mr ₺/g, 'B ₺'],
  [/Bin ₺/g, 'K ₺'],
  [/Katrilyon \$/g, 'Q $'],
  [/Trilyon \$/g, 'T $'],
  [/Mr \$/g, 'B $'],
  [/Bin \$/g, 'K $'],

  // Word-Boundary Safe Individual Terms
  [wb('Kaldıraç'), 'Leverage'],
  [wb('Sürekli'), 'Perpetual'],
  [wb('Hacim'), 'Volume'],
  [wb('Fiyat'), 'Price'],
  [wb('Miktar'), 'Quantity'],
  [wb('Toplam'), 'Total'],
  [wb('Bakiye'), 'Balance'],
  [wb('Kullanılabilir'), 'Available'],
  [wb('Komisyon'), 'Fee'],
  [wb('Maliyet'), 'Cost'],
  [wb('Ödül'), 'Reward'],
  [wb('Sertifika'), 'Certificate'],
  [wb('Dersler'), 'Lessons'],
  [wb('Ders'), 'Lesson'],
  [wb('Sorular'), 'Questions'],
  [wb('Soru'), 'Question'],
  [wb('Çalışanlar'), 'Staff'],
  [wb('Çalışan'), 'Staff'],
  [wb('Müşteriler'), 'Clients'],
  [wb('Müşteri'), 'Client'],
  [wb('Teklifler'), 'Offers'],
  [wb('Teklif'), 'Offer'],
  [wb('E-Posta'), 'Email'],
  [wb('Pozisyonlar'), 'Positions'],
  [wb('Pozisyon'), 'Position'],
  [wb('Emirler'), 'Orders'],
  [wb('Emir'), 'Order'],
  [wb('Alarmlar'), 'Alerts'],
  [wb('Alarm'), 'Alert'],
  [wb('Hedef'), 'Target'],
  [wb('Strateji'), 'Strategy'],
  [wb('Stratejiler'), 'Strategies'],
  [wb('Kâr'), 'Profit'],
  [wb('Zarar'), 'Loss'],
  [wb('Nakit'), 'Cash'],
  [wb('Borç'), 'Debt'],
  [wb('Varlıklar'), 'Assets'],
  [wb('Varlık'), 'Asset'],
  [wb('Hisseler'), 'Stocks'],
  [wb('Hisse'), 'Stock'],
  [wb('Şirketler'), 'Companies'],
  [wb('Şirket'), 'Company'],
  [wb('Projeler'), 'Projects'],
  [wb('Proje'), 'Project'],
  [wb('İhaleler'), 'Auctions'],
  [wb('İhale'), 'Auction'],
  [wb('Düellolar'), 'Duels'],
  [wb('Düello'), 'Duel'],
  [wb('Görevler'), 'Missions'],
  [wb('Görev'), 'Mission'],
  [wb('Rozetler'), 'Badges'],
  [wb('Rozet'), 'Badge'],
  [wb('Toplantılar'), 'Meetings'],
  [wb('Toplantı'), 'Meeting'],
  [wb('Gündem'), 'Agenda'],
  [wb('Departman'), 'Department'],
  [wb('Temettü'), 'Dividend'],
  [wb('Bilanço'), 'Balance Sheet'],
  [wb('Yatırımcı'), 'Investor'],
  [wb('Piyasalar'), 'Markets'],
  [wb('Piyasa'), 'Market'],
  [wb('Üyelik'), 'Membership'],
  [wb('Geliştirme'), 'Upgrade'],
  [wb('Prestij'), 'Prestige'],
  [wb('Kredi'), 'Credit'],
  [wb('Faiz'), 'Interest'],
  [wb('Vade'), 'Term'],
  [wb('Mevduat'), 'Deposit'],
  [wb('Kasa'), 'Cash'],
  [wb('Günlük'), 'Daily'],
  [wb('Aylık'), 'Monthly'],
  [wb('Yıllık'), 'Annual'],
  [wb('Haftalık'), 'Weekly'],
  [wb('Saatlik'), 'Hourly'],
  [wb('Moral'), 'Morale'],
  [wb('Şimdi'), 'Now'],
  [wb('Maks'), 'Max'],
  [wb('Ort\\.'), 'Avg.'],
  [wb('Tavan'), 'Limit-Up'],
  [wb('Taban'), 'Limit-Down'],
  [wb('Seviye'), 'Level'],
  [wb('SEVİYE'), 'LEVEL'],
  [wb('DERS'), 'LESSONS'],
  [wb('Kart'), 'Card'],
  [wb('dk'), 'min'],
  [wb('sn'), 's'],
  [wb('gün'), 'd'],
  [wb('kalıp'), 'patterns'],
  [wb('terim'), 'terms'],
  [/Örnek:/g, 'Example:'],
  [/Doğru!/g, 'Correct!'],
  [/Tekrar dene:/g, 'Try again:'],
  [/Doğru Yanıt:/g, 'Correct Answer:'],
  [/Galibiyet/g, 'Wins'],
  [/Mağlubiyet/g, 'Losses'],
  [/Pratik/g, 'Drills'],
  [/Sözlük/g, 'Glossary'],
  [/Haber/g, 'News'],
  [/Grafik/g, 'Chart'],
  [/Analiz/g, 'Analysis'],
  [/Sinyal/g, 'Signal'],
  [/Portföy/g, 'Portfolio'],
  [/Rapor/g, 'Report'],
  [/Yatırım/g, 'Investment'],
  [/İşlem/g, 'Trade'],
  [/Özet/g, 'Summary'],
  [/Durum/g, 'Status'],
  [/Başarılı/g, 'Success'],
  [/Hata/g, 'Error'],
  [/Uyarı/g, 'Warning'],
  [/Yetersiz Bakiye/g, 'Insufficient Balance'],
];

const EXACT_MAP = new Map<string, string>(EXACT_PHRASES);

interface BridgeRecord {
  orig: string;
  translated: string;
}

const translatedTextMap = new WeakMap<Text, BridgeRecord>();
const translatedPlaceholderMap = new WeakMap<Element, BridgeRecord>();
const translatedTitleMap = new WeakMap<Element, BridgeRecord>();

const TURKISH_DETECTOR =
  /[çğıöşüÇĞİÖŞÜ]|\b(Ana|Ders|Dersler|Kasa|Günlük|Toplam|Aktif|Pasif|Seviye|Hacim|Fiyat|Miktar|Strateji|Portföy|Akademi|Piyasa|Piyasalar|Kaldıraç|Bilanço|Toplantı|Görev|Rozet|Ödül|Hisse|Maliyet|Bakiye|Kredi|Teminat|Komisyon|Sertifika|Mevduat|Tarayıcı|Sinyaller|Analizler|Haberler|Kapat|İptal|Kaydet|Başla|Tümü|Sürekli|Maks|Halka|Arz|Prim|Kov|Al|Sat|Gün|Sv\.|Kart|Soru|Ort\.|Bin|Mr|Trilyon|Katrilyon|Galibiyet|Pratik|Grafik|Analiz|Sinyal|Rapor|Durum|Hata|Moral|Vade|Faiz|Hedef|Emir|Pozisyon|Alarm|Nakit|Varlık|Teklif|Proje|Vadeli|Aylık|Yıllık|Haftalık|Saatlik|Bekle|Destek|Direnç|Kopyala|Paylaş)\b/;

export function translateTrToEn(raw: string): string {
  if (!raw || raw.trim().length === 0) return raw;
  const trimmed = raw.trim();
  const exact = EXACT_MAP.get(trimmed);
  if (exact) {
    return raw.replace(trimmed, exact);
  }
  if (!TURKISH_DETECTOR.test(raw)) return raw;

  let out = raw;
  // Convert Turkish percent format "+%12,45" or "%45" -> "+12.45%" or "45%"
  out = out.replace(/([+-]?)%(\d+(?:[.,]\d+)?)/g, (_, sign: string, num: string) => {
    return `${sign}${num.replace(',', '.')}%`;
  });

  for (const [pattern, replacement] of SEGMENT_REPLACEMENTS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

function shouldSkipElement(el: Element | null): boolean {
  if (!el) return true;
  const tag = el.tagName;
  if (
    tag === 'SCRIPT' ||
    tag === 'STYLE' ||
    tag === 'NOSCRIPT' ||
    tag === 'TEXTAREA' ||
    tag === 'CODE' ||
    tag === 'KBD'
  ) {
    return true;
  }
  if (el.closest('[data-no-i18n="true"]')) return true;
  return false;
}

function syncTextNode(node: Text, lang: 'tr' | 'en') {
  const parent = node.parentElement;
  if (shouldSkipElement(parent)) return;

  if (lang === 'en') {
    const current = node.nodeValue ?? '';
    if (!current.trim()) return;

    const existing = translatedTextMap.get(node);
    if (existing && existing.translated === current) {
      return; // Already translated by bridge
    }

    const translated = translateTrToEn(current);
    // CRITICAL: Only record and mutate if we ACTUALLY translated something!
    // Never cache already-English React nodes or live numeric values.
    if (translated !== current) {
      translatedTextMap.set(node, { orig: current, translated });
      node.nodeValue = translated;
    } else if (existing) {
      // React overwrote this node with fresh content; drop stale bridge ownership
      translatedTextMap.delete(node);
    }
  } else {
    const existing = translatedTextMap.get(node);
    if (existing) {
      // CRITICAL: Only restore original TR if bridge STILL owns the current text!
      // If React already rendered fresh TR (e.g. via t()), never overwrite it.
      if (node.nodeValue === existing.translated) {
        node.nodeValue = existing.orig;
      }
      translatedTextMap.delete(node);
    }
  }
}

function syncAttr(
  el: Element,
  attr: 'placeholder' | 'title',
  map: WeakMap<Element, BridgeRecord>,
  lang: 'tr' | 'en'
) {
  const val = el.getAttribute(attr);
  if (val === null) return;

  if (lang === 'en') {
    const existing = map.get(el);
    if (existing && existing.translated === val) return;
    const translated = translateTrToEn(val);
    if (translated !== val) {
      map.set(el, { orig: val, translated });
      el.setAttribute(attr, translated);
    } else if (existing) {
      map.delete(el);
    }
  } else {
    const existing = map.get(el);
    if (existing) {
      if (val === existing.translated) {
        el.setAttribute(attr, existing.orig);
      }
      map.delete(el);
    }
  }
}

function syncElementAttributes(el: Element, lang: 'tr' | 'en') {
  if (shouldSkipElement(el)) return;
  syncAttr(el, 'placeholder', translatedPlaceholderMap, lang);
  syncAttr(el, 'title', translatedTitleMap, lang);
}

export function applyDomLanguageSync(root: Node, lang: 'tr' | 'en'): void {
  if (typeof document === 'undefined') return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let cur: Node | null = walker.currentNode;
  while (cur) {
    if (cur.nodeType === Node.TEXT_NODE) {
      syncTextNode(cur as Text, lang);
    } else if (cur.nodeType === Node.ELEMENT_NODE) {
      syncElementAttributes(cur as Element, lang);
    }
    cur = walker.nextNode();
  }
}

export function startDomLanguageObserver(getLang: () => 'tr' | 'en'): () => void {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
    return () => {};
  }
  let scheduled = false;
  const pendingNodes = new Set<Node>();

  const flush = () => {
    scheduled = false;
    const lang = getLang();
    if (lang !== 'en') {
      pendingNodes.clear();
      return;
    }
    pendingNodes.forEach((n) => {
      if (n.isConnected) {
        if (n.nodeType === Node.TEXT_NODE) {
          syncTextNode(n as Text, 'en');
        } else {
          applyDomLanguageSync(n, 'en');
        }
      }
    });
    pendingNodes.clear();
  };

  const observer = new MutationObserver((mutations) => {
    if (getLang() !== 'en') return;
    for (const m of mutations) {
      if (m.type === 'childList') {
        m.addedNodes.forEach((n) => pendingNodes.add(n));
      } else if (m.type === 'characterData' && m.target.nodeType === Node.TEXT_NODE) {
        const txt = m.target as Text;
        const existing = translatedTextMap.get(txt);
        const val = txt.nodeValue ?? '';
        // Skip our own mutation
        if (existing && existing.translated === val) continue;
        if (TURKISH_DETECTOR.test(val)) {
          pendingNodes.add(txt);
        }
      }
    }
    if (!scheduled && pendingNodes.size > 0) {
      scheduled = true;
      requestAnimationFrame(flush);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => observer.disconnect();
}
