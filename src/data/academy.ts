import { AcademyModule, AcademyTrack, QuizQuestion } from '../types';

export const ACADEMY_TRACKS: AcademyTrack[] = [
  {
    id: 'track_01',
    stageNumber: 1,
    title: '0’dan Borsa ve Finans Temelleri',
    subtitle: 'Piyasa katılımcıları, pariteler, lot, makas ve portföy disiplini',
    tier: 'Başlangıç',
    accentColor: '#0ECB81',
    certificateTitle: 'Temel Yatırımcı Sertifikası',
  },
  {
    id: 'track_02',
    stageNumber: 2,
    title: 'Emir Defteri & Piyasa Mikroyapısı',
    subtitle: 'Order Book okuma, Piyasa/Limit/Stop emirleri, Maker-Taker ve likidite',
    tier: 'Başlangıç',
    accentColor: '#38BDF8',
    certificateTitle: 'Emir İletim Uzmanı Sertifikası',
  },
  {
    id: 'track_03',
    stageNumber: 3,
    title: 'Mum Formasyonları & Price Action',
    subtitle: 'Çekiç, Yutan Boğa, Doji, Pin Bar, İç Bar ve likidite fitilleri',
    tier: 'Başlangıç',
    accentColor: '#FCD535',
    certificateTitle: 'Price Action Okuyucu Sertifikası',
  },
  {
    id: 'track_04',
    stageNumber: 4,
    title: 'Teknik İndikatörler & Osilatörler',
    subtitle: 'EMA 9/21/200, RSI uyumsuzlukları, MACD, Bollinger, ATR ve VWAP',
    tier: 'Orta',
    accentColor: '#A78BFA',
    certificateTitle: 'Teknik İndikatör Analisti Sertifikası',
  },
  {
    id: 'track_05',
    stageNumber: 5,
    title: 'Trend, Destek-Direnç & Grafik Formasyonları',
    subtitle: 'Yükselen kanal, OBO/TOBO, bayrak, üçgen kırılımları ve retest',
    tier: 'Orta',
    accentColor: '#0ECB81',
    certificateTitle: 'Klasik Grafik Stratejisti Sertifikası',
  },
  {
    id: 'track_06',
    stageNumber: 6,
    title: 'Smart Money Concepts (SMC) & Likidite',
    subtitle: 'BOS, CHoCH, Order Block, Fair Value Gap (FVG) ve Stop Hunt okuması',
    tier: 'Orta',
    accentColor: '#F97316',
    certificateTitle: 'Kurumsal Akış Analisti Sertifikası',
  },
  {
    id: 'track_07',
    stageNumber: 7,
    title: '1x–125x Kaldıraç, Vadeli & Likidasyon Mühendisliği',
    subtitle: 'İzole vs Çapraz marjin, MMR, Fonlama Oranı (Funding) ve likidasyon matematiği',
    tier: 'İleri',
    accentColor: '#F6465D',
    certificateTitle: 'Vadeli İşlemler Mühendisi Sertifikası',
  },
  {
    id: 'track_08',
    stageNumber: 8,
    title: 'Risk Yönetimi & Pozisyon Boyutlandırma',
    subtitle: '%1-%2 kuralı, R:R oranı, Kelly kriteri, drawdown kontrolü ve kademeli kâr',
    tier: 'İleri',
    accentColor: '#FCD535',
    certificateTitle: 'Risk ve Sermaye Yöneticisi Sertifikası',
  },
  {
    id: 'track_09',
    stageNumber: 9,
    title: 'Kripto, DeFi, Balina Takibi & On-Chain',
    subtitle: 'Borsa giriş/çıkışları, açık pozisyon (OI), tasfiye haritaları ve tokenomics',
    tier: 'İleri',
    accentColor: '#38BDF8',
    certificateTitle: 'Kripto & On-Chain Araştırmacı Sertifikası',
  },
  {
    id: 'track_10',
    stageNumber: 10,
    title: 'BIST 100, ABD Hisseleri & Temel Bilanço',
    subtitle: 'F/K, PD/DD, FAVÖK, serbest nakit akışı, temettü verimi ve bilanço sezonu',
    tier: 'İleri',
    accentColor: '#0ECB81',
    certificateTitle: 'Hisse Senedi Değerleme Uzmanı Sertifikası',
  },
  {
    id: 'track_11',
    stageNumber: 11,
    title: 'Forex, Altın, Emtia & Küresel Makroekonomi',
    subtitle: 'FED/TCMB faiz kararları, enflasyon (TÜFE), DXY korelasyonu ve jeopolitik risk',
    tier: 'Profesyonel',
    accentColor: '#F59E0B',
    certificateTitle: 'Makro & Emtia Stratejisti Sertifikası',
  },
  {
    id: 'track_12',
    stageNumber: 12,
    title: 'Trader Psikolojisi, Algoritmik Sistem & Prop-Firm Finali',
    subtitle: 'FOMO/İntikam işlemi engelleme, işlem günlüğü, backtest ve kurumsal sınav',
    tier: 'Profesyonel',
    accentColor: '#FCD535',
    certificateTitle: 'Kıdemli Broker & Fon Direktörü Diploması',
  },
];

interface RawLessonSpec {
  title: string;
  subtitle: string;
  concept: string;
  practice: string;
  rule: string;
  q1: QuizQuestion;
  q2: QuizQuestion;
}

const CURRICULUM_DATA: Record<string, RawLessonSpec[]> = {
  track_01: [
    {
      title: 'Finansal Piyasalar Nasıl Çalışır?',
      subtitle: 'Alıcı, satıcı, piyasa yapıcı ve takas mekanizması',
      concept:
        'Borsalar, alıcı ve satıcıların şeffaf fiyat oluşumu içinde buluştuğu organize pazarlardır. Bir varlığın fiyatı son gerçekleşen işlemin eşleşme değeridir; talep arzı aştığında fiyat yükselir, satış baskısı arttığında geriler.',
      practice:
        'Global kripto borsaları veya BIST ekranında gördüğün anlık fiyat, saniyeler içinde binlerce emrin eşleşmesiyle güncellenir. Hacim yüksekse fiyat adımları pürüzsüz, hacim düşükse sıçramalı ilerler.',
      rule: 'Fiyat tek başına ucuzluk veya pahalılık göstergesi değildir; piyasa değeri ve işlem hacmiyle birlikte okunmalıdır.',
      q1: {
        question: 'Bir varlığın borsadaki anlık fiyatını belirleyen temel unsur nedir?',
        options: [
          'Aracı kurumun sabit belirlediği liste fiyatı',
          'Alıcı ve satıcı emirlerinin arz-talep dengesinde eşleşmesi',
          'Sadece önceki günün kapanış değeri',
        ],
        correctIndex: 1,
        explanation: 'Piyasa fiyatı canlı emir defterindeki arz ve talep eşleşmesiyle anlık olarak oluşur.',
      },
      q2: {
        question: 'Düşük hacimli bir paritede büyük bir piyasa emri verirsen ne olur?',
        options: [
          'Fiyat kayması (slippage) yaşanır ve beklenenden kötü fiyattan eşleşir',
          'Komisyon tamamen sıfırlanır',
          'Fiyat hiçbir şekilde hareket etmez',
        ],
        correctIndex: 0,
        explanation: 'Sığ tahtalarda yeterli karşı emir olmadığından büyük piyasa emirleri kademeleri süpürerek kayma oluşturur.',
      },
    },
    {
      title: 'Spot İşlem ile Vadeli (Futures) İşlem Farkı',
      subtitle: 'Gerçek varlık mülkiyeti vs çift yönlü kontrat',
      concept:
        'Spot piyasada elindeki nakit kadar gerçek varlık (örneğin BTC veya THYAO hissesi) satın alırsın ve likidasyon riski yaşamazsın. Vadeli (Futures) piyasada ise teminat yatırarak fiyatın hem yükselişine (LONG) hem düşüşüne (SHORT) kaldıraçlı işlem açabilirsin.',
      practice:
        'Yeni başlayan bir yatırımcı sermayesinin ana bölümünü spot sepetlerde değerlendirirken, vadeli işlemleri küçük teminat ve net stop-loss disipliniyle hedge veya kısa vadeli fırsatlar için kullanır.',
      rule: 'Spot işlemde varlık sıfırlanmadıkça pozisyonun kapanmaz; vadeli işlemde ters hareket teminatını eritirse zorunlu likidasyon gerçekleşir.',
      q1: {
        question: 'Spot piyasada 100.000 ₺ ile BTC aldığında fiyat %20 düşerse ne olur?',
        options: [
          'Pozisyon otomatik likide olur ve tüm para gider',
          'BTC adedin sabit kalır, portföy değerin 80.000 ₺ görünür',
          'Borsa hesabına ekstra borç yazar',
        ],
        correctIndex: 1,
        explanation: 'Spot işlemlerde kaldıraç olmadığı için likidasyon yoktur; varlık adedin elinde kalmaya devam eder.',
      },
      q2: {
        question: 'Fiyatın düşeceğini öngören bir trader hangi işlem türünü kullanır?',
        options: ['Spot Alım', 'Vadeli SHORT pozisyon', 'Sadece temettü bekleme'],
        correctIndex: 1,
        explanation: 'Vadeli piyasalarda SHORT pozisyon açarak düşüş yönlü fiyat hareketlerinden kâr elde edilebilir.',
      },
    },
    {
      title: 'Alış-Satış Makası (Spread) ve Komisyon Maliyeti',
      subtitle: 'İşlem açıldığı an neden hafif ekside başlar?',
      concept:
        'En yüksek alış (Bid) ile en düşük satış (Ask) fiyatı arasındaki farka Spread (makas) denir. Piyasa emriyle işlem açtığında hem bu makası hem de borsa komisyonunu ödersin; bu yüzden her işlem mikro düzeyde negatif başlar.',
      practice:
        'BTC/USDT gibi ultra likit paritelerde spread %0,01 altındayken, sığ altcoin veya gece saatlerindeki döviz kurlarında makas %0,5-%2’ye çıkabilir.',
      rule: 'Sık al-sat (scalping) yapıyorsan düşük komisyonlu ve dar spreadli majör pariteleri seçmek uzun vadede kârını doğrudan korur.',
      q1: {
        question: 'Spread (Alış-Satış Makası) hangi iki fiyat arasındaki farktır?',
        options: [
          'Günün en yüksek ve en düşük fiyatı',
          'Emir defterindeki en iyi alış (Bid) ve en iyi satış (Ask) fiyatı',
          'Açılış ve kapanış mumları',
        ],
        correctIndex: 1,
        explanation: 'Spread, o anki en iyi alıcı teklifi ile en iyi satıcı teklifi arasındaki mesafedir.',
      },
      q2: {
        question: 'Geniş makaslı (yüksek spreadli) bir varlıkta sık piyasa emri vermek neye yol açar?',
        options: [
          'Her giriş-çıkışta görünmez maliyet birikmesine',
          'Likidasyon fiyatının uzaklaşmasına',
          'Kesin kâr garantisine',
        ],
        correctIndex: 0,
        explanation: 'Geniş makas ve komisyon birleştiğinde kısa vadeli işlemlerin başa baş noktası ciddi ölçüde zorlaşır.',
      },
    },
    {
      title: 'Parite Mantığı: Baz ve Karşıt Para Birimi',
      subtitle: 'BTC/TRY, EUR/USD ve XAU/USD okuma rehberi',
      concept:
        'Her finansal parite iki bileşenden oluşur: ilk sembol "Baz Varlık", ikinci sembol "Karşıt (Quote) Para Birimi"dir. EUR/USD = 1,0950 ifadesi, 1 Euro almak için 1,0950 Amerikan Doları gerektiğini gösterir.',
      practice:
        'BTC/TRY grafiği hem Bitcoin’in dolar fiyatından hem de USD/TRY kurundan etkilenir. Bu yüzden küresel teknik analiz yaparken dolar bazlı görünümü de kontrol etmek profesyonel alışkanlıktır.',
      rule: 'Parite yükseliyorsa baz varlık güçleniyor veya karşıt para birimi değer kaybediyordur.',
      q1: {
        question: 'EUR/USD paritesinde baz (base) para birimi hangisidir?',
        options: ['USD', 'EUR', 'İkisi de eşit bazdır'],
        correctIndex: 1,
        explanation: 'Paritede solda yazılan ilk para birimi (EUR) daima baz varlıktır.',
      },
      q2: {
        question: 'BTC dolar bazında sabit kalırken USD/TRY kuru yükselirse BTC/TRY fiyatı ne olur?',
        options: ['Düşer', 'Sabit kalır', 'Yükselir'],
        correctIndex: 2,
        explanation: 'Karşıt para birimi olan TL değer kaybettiğinde BTC/TRY paritesi kur etkisiyle yukarı gider.',
      },
    },
    {
      title: 'Piyasa Değeri (Market Cap) ve Dolaşımdaki Arz',
      subtitle: 'Ucuz görünen coin tuzağından kurtulmak',
      concept:
        'Bir varlığın birim fiyatının düşük olması (örneğin 0,001 ₺) onun ucuz olduğu anlamına gelmez. Gerçek büyüklük "Piyasa Değeri = Fiyat × Dolaşımdaki Arz" formülüyle ölçülür.',
      practice:
        '100 milyar arzlı bir tokenin 10 $ olması için 1 trilyon dolar piyasa değerine ulaşması gerekir; bu gerçekçi olmayan beklentileri elemenin ilk filtresidir.',
      rule: 'Birim fiyata değil, toplam piyasa değerine (Market Cap) ve tam seyreltilmiş değere (FDV) bak.',
      q1: {
        question: 'Piyasa değeri (Market Cap) nasıl hesaplanır?',
        options: [
          '24 saatlik hacim × Kaldıraç',
          'Güncel birim fiyat × Dolaşımdaki toplam adet',
          'En yüksek fiyat - En düşük fiyat',
        ],
        correctIndex: 1,
        explanation: 'Market Cap, bir hissenin veya kriptonun güncel fiyatının dolaşımdaki toplam arzıyla çarpımıdır.',
      },
      q2: {
        question: '0,01 ₺ fiyatlı ve 10 trilyon arzlı bir varlık, 1000 ₺ fiyatlı ve 1 milyon arzlı varlıktan daha mı küçüktür?',
        options: [
          'Evet, birim fiyatı küçük olduğu için',
          'Hayır, 100 milyar ₺ piyasa değeriyle çok daha büyüktür',
          'İkisi de aynıdır',
        ],
        correctIndex: 1,
        explanation: '0,01 × 10 trilyon = 100 milyar ₺ iken, 1000 × 1 milyon = 1 milyar ₺ piyasa değeridir.',
      },
    },
    {
      title: 'Bileşik Getiri ve Zamanın Gücü',
      subtitle: 'Küçük ama istikrarlı büyümenin matematiği',
      concept:
        'Bileşik getiri, kazandığın kârların da yeniden getiri üretmesidir. Ayda istikrarlı %5 büyüme sağlayan disiplinli bir portföy, bir yılda %60 değil yaklaşık %79,6 büyür.',
      practice:
        'Tek işlemde zengin olma arayışı genellikle büyük sermaye kayıplarıyla sonuçlanır. Profesyonel fon yöneticileri düşük oynaklık ve sürdürülebilir bileşik getiriye odaklanır.',
      rule: 'Büyük zararları önlemek, büyük kâr kovalamaktan daha güçlü bir bileşik getiri motorudur: %50 kaybı telafi etmek için %100 kâr gerekir.',
      q1: {
        question: 'Portföyün %50 değer kaybederse başlangıç sermayene dönmek için yüzde kaç kazanmalısın?',
        options: ['%50', '%75', '%100'],
        correctIndex: 2,
        explanation: '100.000 ₺ %50 düşerse 50.000 ₺ olur; 50.000 ₺’nin tekrar 100.000 ₺ olması için %100 artış gerekir.',
      },
      q2: {
        question: 'Bileşik getiriyi en hızlı bozan faktör hangisidir?',
        options: [
          'Düzenli kâr realizasyonu',
          'Kontrolsüz büyük sermaye erimesi (derin drawdown)',
          'Çeşitlendirilmiş sepet',
        ],
        correctIndex: 1,
        explanation: 'Derin kayıplar matematiksel olarak telafisi zor asimetrik bariyerler yaratır.',
      },
    },
    {
      title: 'Volatilite ve Likidite Kavramları',
      subtitle: 'Piyasa hızı ve işlem kolaylığı dengesi',
      concept:
        'Volatilite bir varlığın fiyatının belirli sürede ne kadar sert dalgalandığını ölçer. Likidite ise varlığı fiyatı bozmadan hızlıca nakde çevirebilme kabiliyetidir.',
      practice:
        'Kripto piyasası 7/24 açık ve yüksek volatilitelidir; altın ve büyük BIST hisseleri daha dengeli volatilite sunar. Kaldıraç oranını mutlaka volatiliteye göre düşürmelisin.',
      rule: 'Volatilite arttıkça pozisyon büyüklüğünü ve kaldıraç oranını küçült.',
      q1: {
        question: 'Yüksek volatilite bir trader için ne ifade eder?',
        options: [
          'Fiyatın neredeyse hiç hareket etmediğini',
          'Hem kâr fırsatının hem de zarar/likidasyon riskinin yüksek olduğunu',
          'İşlemlerin sadece hafta içi açık olduğunu',
        ],
        correctIndex: 1,
        explanation: 'Yüksek oynaklık çift yönlü geniş fiyat salınımları üretir; risk kontrolü şarttır.',
      },
      q2: {
        question: 'Likiditesi yüksek bir piyasada aşağıdakilerden hangisi beklenir?',
        options: [
          'Dar spread ve hızlı emir eşleşmesi',
          'Emirlerin saatlerce beklemesi',
          'Sürekli dev fiyat boşlukları',
        ],
        correctIndex: 0,
        explanation: 'Yüksek likidite, derin emir defteri sayesinde düşük kayma ve dar makas sağlar.',
      },
    },
    {
      title: 'Boğa (Bull) ve Ayı (Bear) Piyasası Döngüleri',
      subtitle: 'Birikim, yükseliş, dağıtım ve düşüş fazları',
      concept:
        'Tüm finansal piyasalar dört ana döngüden geçer: Akümülasyon (birikim), Markup (boğa trendi), Distribüsyon (dağıtım) ve Markdown (ayı trendi). Her fazda farklı strateji kazanır.',
      practice:
        'Boğa piyasasında geri çekilmelerde alım (Buy the Dip) çalışırken, ayı piyasasında tepki yükselişleri genellikle satış fırsatıdır.',
      rule: 'Piyasa döngüsüyle kavga etme; önce ana trendin hangi fazda olduğunu tespit et.',
      q1: {
        question: 'Kurumsal oyuncuların sessizce mal topladığı yatay dip dönemine ne ad verilir?',
        options: ['Akümülasyon (Birikim)', 'Panik satışı', 'Dağıtım zirvesi'],
        correctIndex: 0,
        explanation: 'Akümülasyon fazı, düşüş sonrası fiyatın yatayda dengelenip güçlü ellerce toplandığı süreçtir.',
      },
      q2: {
        question: 'Boğa piyasasının temel yapısal özelliği nedir?',
        options: [
          'Sürekli daha düşük dipler',
          'Daha yüksek tepeler (HH) ve daha yüksek dipler (HL)',
          'Hacmin tamamen sıfırlanması',
        ],
        correctIndex: 1,
        explanation: 'Sağlıklı yükseliş trendi ardışık Higher High ve Higher Low yapısıyla tanımlanır.',
      },
    },
    {
      title: 'Portföy Çeşitlendirme ve Varlık Sepeti',
      subtitle: 'Korelasyon riskini azaltan çoklu varlık dağılımı',
      concept:
        'Tüm sermayeyi tek bir hisseye veya tek bir altcoine bağlamak firma/proje riskini %100 üstlenmektir. Hisse, kripto, altın ve nakit dengesi toplam portföy oynaklığını dramatik biçimde düşürür.',
      practice:
        'Risk iştahı orta olan bir yatırımcı örneğin %40 BIST/ABD hisse, %25 Altın/Emtia, %20 Kripto ve %15 Fırsat Nakdi şeklinde dengeli sepet kurabilir.',
      rule: 'Nakit de bir pozisyondur; panik düşüşlerinde fırsat yakalamak için daima likit rezerv bulundur.',
      q1: {
        question: 'Portföy çeşitlendirmesinin ana amacı nedir?',
        options: [
          'Tek bir varlıktaki beklenmedik çöküşün tüm sermayeyi bitirmesini önlemek',
          'Daha fazla komisyon ödemek',
          'Takibi zorlaştırmak',
        ],
        correctIndex: 0,
        explanation: 'Düşük korelasyonlu varlıkları birleştirerek spesifik varlık riskini dengelersin.',
      },
      q2: {
        question: 'Sepetinde bir miktar nakit tutmak neden stratejiktir?',
        options: [
          'Piyasa sert düştüğünde ucuzlayan varlıkları eklemek ve teminat desteklemek için',
          'Borsa kuralları gereği zorunlu olduğu için',
          'Nakit her zaman hisseden fazla getiri verdiği için',
        ],
        correctIndex: 0,
        explanation: 'Likit rezerv, kriz anlarında panik satışı yapmak yerine fırsat alımı yapmanı sağlar.',
      },
    },
    {
      title: 'Seviye 1 Bitirme: İlk İşlem Planı Nasıl Yazılır?',
      subtitle: 'Giriş, hedef, stop ve neden kontrol listesi',
      concept:
        'Profesyonel broker "hissiyatla" değil, yazılı işlem planıyla hareket eder. Alım tuşuna basmadan önce giriş seviyesi, geçersizlik (stop-loss) noktası, hedef kâr (take-profit) ve riske atılan tutar net olmalıdır.',
      practice:
        'Broker Academy terminalinde her işlem öncesi "Eğer yanılırsam ne kadar kaybedeceğim?" sorusunu 5 saniyede yanıtlamak seni amatörlerin %90’ından ayırır.',
      rule: 'Çıkış planı belli olmayan hiçbir işleme giriş yapma.',
      q1: {
        question: 'Bir işlem açılmadan önce mutlaka belirlenmesi gereken üç seviye nedir?',
        options: [
          'Sadece giriş fiyatı',
          'Giriş fiyatı, Stop-Loss ve Take-Profit seviyeleri',
          'Sosyal medya yorum sayısı',
        ],
        correctIndex: 1,
        explanation: 'Planlı işlem; giriş, zarar kesme ve kâr alma noktalarının baştan tanımlanmasıyla başlar.',
      },
      q2: {
        question: 'Planın dışına çıkıp zarar eden pozisyona plansız ekleme yapmak hangi hatadır?',
        options: ['Disiplinli risk yönetimi', 'Duygusal ortalama düşürme (kayıp büyütme)', 'Arbitraj'],
        correctIndex: 1,
        explanation: 'Plansız zarar büyütme, özellikle kaldıraçlı işlemlerde hesap sıfırlanmasının baş nedenidir.',
      },
    },
  ],
  track_02: [
    {
      title: 'Emir Defteri (Order Book) Anatomisi',
      subtitle: 'Yeşil Bid duvarları ve kırmızı Ask duvarları',
      concept:
        'Emir defteri, bekleyen tüm limit alış (Bid) ve limit satış (Ask) emirlerinin fiyat kademelerine göre canlı listesidir. Derinlik grafiği hangi seviyede yoğun alıcı veya satıcı yığıldığını anında gösterir.',
      practice:
        'Pro Terminalde ortadaki canlı emir defterinden herhangi bir fiyata tıkladığında o seviye otomatik olarak Limit Emir kutuna aktarılır.',
      rule: 'Büyük emir duvarları kısa vadeli destek/direnç yaratır ancak piyasa yapıcılar sahte duvarları (spoofing) son saniyede silebilir.',
      q1: {
        question: 'Emir defterindeki kırmızı üst bölüm (Ask) neyi temsil eder?',
        options: [
          'Alıcıların beklediği alış tekliflerini',
          'Satıcıların satış için beklediği limit emirlerini',
          'Geçmişte kapanmış işlemleri',
        ],
        correctIndex: 1,
        explanation: 'Ask tarafı satıcıların belirli fiyatlardan satış yapmak üzere tahtaya koyduğu limit emirleridir.',
      },
      q2: {
        question: 'Alış tarafında (Bid) çok yoğun hacim birikmesi kısa vadede ne sinyali verebilir?',
        options: ['O bölgede güçlü alıcı desteği oluştuğunu', 'Varlığın borsadan çıkacağını', 'Komisyonun arttığını'],
        correctIndex: 0,
        explanation: 'Yoğun Bid kademeleri fiyat o seviyeye indiğinde satış baskısını emecek talep duvarını gösterir.',
      },
    },
    {
      title: 'Piyasa Emri (Market Order) vs Limit Emir',
      subtitle: 'Hız mı, fiyat kontrolü mü?',
      concept:
        'Piyasa emri anında en iyi karşı kademeden eşleşerek hız garantisi verir ancak kayma (slippage) riski taşır. Limit emir ise sadece belirlediğin veya daha avantajlı bir fiyattan gerçekleşir.',
      practice:
        'Kırılım anında acil giriş veya acil çıkışta Piyasa Emri, destek/direnç beklerken ise Limit Emir tercih edilir.',
      rule: 'Acele etmediğin tüm destek alımlarında Limit Emir kullanarak hem fiyat avantajı hem düşük Maker komisyonu kazan.',
      q1: {
        question: 'Fiyat 100 ₺ iken 96 ₺ seviyesine Limit Alış emri verirsen ne olur?',
        options: [
          'Emir anında 100 ₺’den gerçekleşir',
          'Emir defterinde bekler, fiyat 96 ₺ veya altına inince gerçekleşir',
          'Emir otomatik iptal olur',
        ],
        correctIndex: 1,
        explanation: 'Limit alış emri belirlenen fiyat veya daha düşük bir seviyede eşleşmek üzere tahtada bekler.',
      },
      q2: {
        question: 'Hangi emir tipi gerçekleşme hızını garanti eder ama kesin fiyatı garanti etmez?',
        options: ['Limit Emir', 'Piyasa Emri (Market Order)', 'Post-Only Emir'],
        correctIndex: 1,
        explanation: 'Piyasa emri mevcut likiditeyi anında tüketir; volatil anlarda fiyat kayması olabilir.',
      },
    },
    {
      title: 'Maker ve Taker Komisyon Yapısı',
      subtitle: 'Likidite üreten mi, tüketen mi?',
      concept:
        'Tahtaya bekleyen limit emir koyarak piyasa derinliğine katkı sağlayan kullanıcı "Maker" (piyasa yapıcı), tahtadaki mevcut emirleri anında eşleştirip tüketen kullanıcı "Taker" (piyasa alıcı) olarak adlandırılır.',
      practice:
        'Borsalar likiditeyi ödüllendirmek için Maker komisyonlarını Taker komisyonlarından daha düşük tutar. Yüksek hacimli traderlar yılda binlerce dolar komisyon tasarrufu sağlar.',
      rule: 'Mümkün olan her senaryoda Maker tarafında kalmak uzun vadeli net kârlılığı belirgin artırır.',
      q1: {
        question: 'Emir defterine bekleyen limit emir girerek likidite ekleyen trader hangisidir?',
        options: ['Taker', 'Maker', 'Likidatör'],
        correctIndex: 1,
        explanation: 'Maker emirleri anında eşleşmez, deftere derinlik katar ve genelde daha düşük komisyon öder.',
      },
      q2: {
        question: 'Anında gerçekleşen Piyasa Emri hangi komisyon sınıfına girer?',
        options: ['Taker', 'Maker', 'Komisyonsuz'],
        correctIndex: 0,
        explanation: 'Piyasa emri tahtadaki hazır likiditeyi tükettiği için Taker olarak ücretlendirilir.',
      },
    },
    {
      title: 'Stop-Loss ve Take-Profit Tetikleme Mekanizması',
      subtitle: 'Otomatik koruma ve uyurken kâr kilitleme',
      concept:
        'Stop-Loss (zarar durdur) fiyat aleyhine döndüğünde kaybı sınırlamak için pozisyonu otomatik kapatır. Take-Profit (kâr al) ise hedef fiyata ulaşıldığında kazancı realize eder.',
      practice:
        'Simülatör terminalimizde açık her pozisyona sonradan da "TP/SL Düzenle" ile anlık hedef ve stop ekleyebilirsin.',
      rule: 'Stop-loss emrini zihinsel değil sistem içi otomatik emir olarak tanımla; sert haber mumları manuel müdahaleye fırsat vermez.',
      q1: {
        question: 'LONG pozisyonda Stop-Loss seviyesi giriş fiyatına göre nerede olmalıdır?',
        options: ['Giriş fiyatının altında', 'Giriş fiyatının üstünde', 'Likidasyon fiyatının da altında'],
        correctIndex: 0,
        explanation: 'LONG işlemde zarar fiyat düştükçe oluşur; bu yüzden Stop-Loss girişin altında ve likidasyonun üstünde konumlanır.',
      },
      q2: {
        question: 'Stop-Loss seviyesini likidasyon fiyatından daha uzağa koyarsan ne olur?',
        options: [
          'Stop-Loss çalışmadan önce pozisyon likide olur',
          'Likidasyon iptal olur',
          'Borsa ekstra bonus verir',
        ],
        correctIndex: 0,
        explanation: 'Fiyat önce likidasyon eşiğine çarparsa sistem tüm marjini tasfiye eder; SL mutlaka likidasyondan önce gelmelidir.',
      },
    },
    {
      title: 'Mark Price (Gösterge Fiyat) vs Last Price',
      subtitle: 'İğne fitilleriyle haksız likidasyonu önleme',
      concept:
        'Son işlem fiyatı (Last Price) tek bir borsadaki ani bir emirle kısa süreliğine sapabilir. Gösterge Fiyat (Mark Price) ise birden fazla büyük borsanın spot fiyat ortalamasından hesaplanır ve likidasyonlarda esas alınır.',
      practice:
        'Vadeli işlemlerde gerçekleşmemiş K/Z ve tasfiye tetiklemeleri Mark Price üzerinden takip edilerek manipülatif fitil avlarının etkisi azaltılır.',
      rule: 'Vadeli işlemlerde stop ve likidasyon mesafesini her zaman Mark Price farkını gözeterek hesapla.',
      q1: {
        question: 'Borsalar vadeli likidasyonlarda neden Last Price yerine Mark Price kullanır?',
        options: [
          'Tek borsadaki ani manipülatif iğnelerin haksız tasfiye üretmesini önlemek için',
          'İşlem hızını yavaşlatmak için',
          'Sadece grafik güzel görünsün diye',
        ],
        correctIndex: 0,
        explanation: 'Mark Price çoklu borsa endeksine dayandığı için lokal flash crash iğnelerine karşı koruma sağlar.',
      },
      q2: {
        question: 'Mark Price hangi verilerden türetilir?',
        options: [
          'Sadece son 1 saniyedeki tek işlem',
          'Küresel spot endeks fiyatı ve fonlama bazlı adil değer',
          'Yalnızca haftalık kapanış',
        ],
        correctIndex: 1,
        explanation: 'Mark Price küresel spot borsaların ağırlıklı ortalaması ve fonlama tabanına göre hesaplanır.',
      },
    },
    {
      title: 'Slippage (Fiyat Kayması) ve Kademe Derinliği',
      subtitle: 'Yüksek hacimli emirlerde maliyeti düşürmek',
      concept:
        'Slippage, emri gönderdiğin an gördüğün fiyat ile emrin gerçekte ortalama eşleştiği fiyat arasındaki farktır. Özellikle haber anlarında ve yüksek kaldıraçlı piyasa emirlerinde ciddi etki yaratır.',
      practice:
        'Büyük bir pozisyonu tek seferde piyasa emriyle kapatmak yerine %25-%50 dilimler halinde veya limit emirle parçalamak kaymayı azaltır.',
      rule: 'Haber açıklaması saniyelerinde piyasa emri yerine kademeli limit emirler tercih et.',
      q1: {
        question: 'Slippage (fiyat kayması) en çok hangi durumda artar?',
        options: [
          'Sakin piyasa ve limit emirde',
          'Sert haber volatilitesi ve sığ tahtada büyük piyasa emrinde',
          'Borsa kapalıyken',
        ],
        correctIndex: 1,
        explanation: 'Hızlı hareket ve ince emir defteri birleştiğinde piyasa emirleri birkaç kademe kayarak eşleşir.',
      },
      q2: {
        question: 'Slippage riskini tamamen sıfırlayan emir türü hangisidir?',
        options: ['Limit Emir', 'Piyasa Emri', 'Stop-Market Emir'],
        correctIndex: 0,
        explanation: 'Limit emir belirlediğin fiyattan daha kötü bir fiyata kesinlikle eşleşmez.',
      },
    },
    {
      title: 'Son İşlemler Akışı (Time & Sales / Tape)',
      subtitle: 'Agresif alıcıları ve satıcıları saniyesinde yakalamak',
      concept:
        'Emir defterinin yanındaki "Son İşlemler" (Trade Tape) akışı, saniye saniye gerçekleşen alım (yeşil) ve satım (kırmızı) emirlerinin hızını ve büyüklüğünü gösterir.',
      practice:
        'Önemli bir direnç bölgesinde yeşil renkli büyük hacimli emirler hızla akmaya başlarsa agresif alıcıların kırılımı zorladığı anlaşılır.',
      rule: 'Emir defteri niyeti, Son İşlemler akışı ise gerçekleşen gerçek parayı gösterir.',
      q1: {
        question: 'Time & Sales (Son İşlemler) akışı ile Emir Defteri arasındaki temel fark nedir?',
        options: [
          'Emir defteri bekleyen emirleri, Son İşlemler gerçekleşmiş gerçek işlemleri gösterir',
          'İkisi tamamen aynı veridir',
          'Son İşlemler sadece günlük kapanışı verir',
        ],
        correctIndex: 0,
        explanation: 'Bekleyen emirler iptal edilebilir ama gerçekleşen işlemler (Tape) gerçek para akışıdır.',
      },
      q2: {
        question: 'Destek seviyesinde agresif yeşil işlemlerin hızlanması neye işaret eder?',
        options: ['Alıcıların aktif biçimde devreye girdiğine', 'Tahtanın kapandığına', 'Kaldıracın düştüğüne'],
        correctIndex: 0,
        explanation: 'Agresif alım akışı destekten tepki veya alıcı hakimiyeti başladığını gösterir.',
      },
    },
    {
      title: 'Trailing Stop (İz Süren Zarar Durdur)',
      subtitle: 'Kâr büyürken stopu otomatik yukarı taşımak',
      concept:
        'İz süren stop, fiyat lehine hareket ettikçe belirlediğin yüzde veya fiyat mesafesinden geride kalarak stop seviyesini otomatik günceller; fiyat tersine döndüğünde ise sabit kalıp kârı korur.',
      practice:
        'Güçlü trendlerde erken kâr alıp dev ralliyi kaçırmamak için pozisyonun %50’sini hedefte kapatıp kalan %50’ye iz süren mantık uygulamak çok etkilidir.',
      rule: 'Kârdaki işlemin tekrar zarara dönmesine izin verme; girişe (Break-Even) stop çekmeyi alışkanlık haline getir.',
      q1: {
        question: 'LONG pozisyonda fiyat yükseldikçe Trailing Stop nasıl davranır?',
        options: [
          'Aşağı doğru iner',
          'Fiyatı belirli mesafeden takip ederek yukarı taşınır, düşüşte sabit kalır',
          'Pozisyonu hemen kapatır',
        ],
        correctIndex: 1,
        explanation: 'Trailing stop sadece kâr yönünde ilerler, geri çekilmede sabitlenerek kazanılan kârı kilitler.',
      },
      q2: {
        question: 'Break-Even (başa baş) stop ne demektir?',
        options: [
          'Stop seviyesini giriş maliyetine çekerek işlemi risksiz hale getirmek',
          'Pozisyonu ikiye katlamak',
          'Stopu tamamen silmek',
        ],
        correctIndex: 0,
        explanation: 'Fiyat yeterince kâra geçtiğinde stopu girişe almak ana parayı tamamen koruma altına alır.',
      },
    },
    {
      title: 'BIST Devre Kesici ve Kripto 7/24 Kesintisiz Pazar',
      subtitle: 'Seans kuralları, tavan/taban marjı ve hafta sonu riski',
      concept:
        'BIST hisselerinde günlük %10 tavan/taban fiyat marjı ve ani düşüşlerde devre kesici sistemi vardır; piyasa hafta içi belirli saatlerde açıktır. Kripto ise 7/24 açıktır ve tavan/taban limiti yoktur.',
      practice:
        'Cuma akşamı BIST kapanırken taşınan pozisyonlar pazartesi açılış boşluğu (Gap) riski taşır; kriptoda ise gece 03:00’te bile sert hareketler yaşanabilir.',
      rule: 'İşlem yaptığın piyasanın çalışma saatlerini ve tavan/taban kurallarını bilmeden pozisyon taşıma.',
      q1: {
        question: 'BIST pay piyasasında bir hissenin günlük standart fiyat değişim marjı nedir?',
        options: ['±%10', '±%50', 'Limitsiz'],
        correctIndex: 0,
        explanation: 'BIST pay piyasasında hisseler günlük referans fiyatına göre +%10 tavan ve -%10 taban sınırında işlem görür.',
      },
      q2: {
        question: 'Kripto piyasasında BIST’ten farklı olarak hangi risk 7/24 geçerlidir?',
        options: [
          'Gece veya hafta sonu kesintisiz volatilite ve likidasyon riski',
          'Hafta sonu seans kapanışı',
          'Günlük %10 tavan sınırı',
        ],
        correctIndex: 0,
        explanation: 'Kripto piyasası hiç kapanmadığı için korumasız kaldıraçlı pozisyonlar gece uyurken likide olabilir.',
      },
    },
    {
      title: 'Seviye 2 Bitirme: Kusursuz Emir İletim Protokolü',
      subtitle: 'Hatalı tuşlama (Fat Finger) ve kademeli giriş sanatı',
      concept:
        'Kurumsal masalarda tek seferde tüm parayla işlem açılmaz; sermaye 2-3 kademeye bölünür, emir tipi ve kaldıraç onay ekranında tekrar kontrol edilir.',
      practice:
        'Terminaldeki canlı hesap özetinden komisyon, pozisyon hacmi ve likidasyon fiyatını onaylamadan "AL / LONG / SHORT" butonuna basma.',
      rule: 'Hız değil doğruluk kazandırır; 3 saniyelik son kontrol, haftalık kazancını tek hatadan korur.',
      q1: {
        question: 'Sermayeyi 3 farklı destek kademesine bölerek limit emir girmek ne avantaj sağlar?',
        options: [
          'Ortalama giriş maliyetini iyileştirir ve zamanlama hatasını azaltır',
          'Her zaman zarara yol açar',
          'Kaldıracı otomatik 125x yapar',
        ],
        correctIndex: 0,
        explanation: 'Kademeli giriş (scaling in) tek fiyat noktasına mahkûm kalmadan daha sağlıklı ortalama oluşturur.',
      },
      q2: {
        question: 'Emir göndermeden önce kontrol edilmesi gereken en kritik üçlü nedir?',
        options: [
          'Sadece grafik rengi',
          'Yön (Long/Short), Kaldıraç/Teminat ve Likidasyon/Stop seviyesi',
          'Sadece varlığın harf sayısı',
        ],
        correctIndex: 1,
        explanation: 'Yanlış yön veya yüksek kaldıraç seçimi en pahalı kullanıcı hatalarıdır.',
      },
    },
  ],
  track_03: [
    {
      title: 'Japon Mum Çubuğu (Candlestick) Anatomisi',
      subtitle: 'Açılış, Kapanış, En Yüksek, En Düşük (OHLC)',
      concept:
        'Her mum çubuğu belirli zaman dilimindeki (1dk, 15dk, 4s, 1g) alıcı-satıcı savaşının özetidir. Gövde açılış-kapanış aralığını, üst ve alt fitiller (wick) ise reddedilen uç fiyatları gösterir.',
      practice:
        'Uzun alt fitilli bir mum, satıcıların fiyatı aşağı bastırdığını ancak alıcıların o bölgeyi güçlü biçimde geri aldığını anlatır.',
      rule: 'Bir mumun gerçek sinyali ancak mum kapandığında kesinleşir; açık muma bakarak erken karar verme.',
      q1: {
        question: 'Yeşil (yükseliş) bir mumda açılış fiyatı gövdenin neresindedir?',
        options: ['Üst kenarında', 'Alt kenarında', 'Fitilin en tepesinde'],
        correctIndex: 1,
        explanation: 'Yeşil mumda kapanış açılıştan yüksek olduğu için açılış gövdenin altında, kapanış üstündedir.',
      },
      q2: {
        question: 'Uzun üst fitil (reddedilme iğnesi) neyi gösterir?',
        options: [
          'Üst seviyelerde güçlü satış baskısı ve alıcıların reddedildiğini',
          'Kesin yükseliş garantisini',
          'Hacmin olmadığını',
        ],
        correctIndex: 0,
        explanation: 'Fiyat yukarı çıkıp kapanışa kadar geri itildiyse o bölgede güçlü arz (satıcı) vardır.',
      },
    },
    {
      title: 'Çekiç (Hammer) ve Asılı Adam Formasyonu',
      subtitle: 'Dipte dönüş vs zirvede uyarı farkı',
      concept:
        'Küçük gövde ve gövdenin en az 2 katı uzunluğunda alt fitile sahip mum, düşüş trendi dibinde oluşursa "Çekiç" (boğa dönüşü), uzun yükseliş zirvesinde oluşursa "Asılı Adam" (uyarı) olarak yorumlanır.',
      practice:
        'Çekiç mumu önemli bir destek bölgesi ve yüksek hacimle birleştiğinde başarı oranı ciddi biçimde yükselir.',
      rule: 'Aynı mum şekli trendin neresinde oluştuğuna göre tamamen farklı anlam taşır; bağlam (context) her şeydir.',
      q1: {
        question: 'Çekiç (Hammer) formasyonunun görsel tanımı nedir?',
        options: [
          'Küçük gövde, çok uzun alt fitil ve neredeyse yok denecek kadar kısa üst fitil',
          'Çok uzun gövde ve sıfır fitil',
          'Sadece uzun üst fitil',
        ],
        correctIndex: 0,
        explanation: 'Çekiç, dip bölgesinde sert satışın alıcılarca emildiğini gösteren uzun alt fitilli yapıdır.',
      },
      q2: {
        question: 'Çekiç formasyonunun güvenilirliğini en çok ne artırır?',
        options: [
          'Güçlü destek bölgesinde oluşması ve sonraki yeşil teyit mumu',
          'Trend ortasında rastgele görünmesi',
          '1 dakikalık hacimsiz grafik',
        ],
        correctIndex: 0,
        explanation: 'Destek konumu ve teyit mumu sahte dönüş sinyallerini eler.',
      },
    },
    {
      title: 'Yutan Boğa (Bullish Engulfing) ve Yutan Ayı',
      subtitle: 'Momentumun tek mumda el değiştirmesi',
      concept:
        'Yutan Boğa formasyonunda ikinci yeşil mumun gövdesi, önceki kırmızı mumun gövdesini tamamen içine alır. Bu, kontrolün satıcılardan alıcılara sert biçimde geçtiğini gösterir.',
      practice:
        'Yutan Ayı (Bearish Engulfing) ise direnç tepesinde oluştuğunda kâr realizasyonu veya SHORT kurulumu için güçlü bir uyarıdır.',
      rule: 'Yutan mumda hacim de önceki mumun üzerindeyse kurumsal katılım ihtimali yüksektir.',
      q1: {
        question: 'Yutan Boğa (Bullish Engulfing) formasyonunda ikinci mum nasıl olmalıdır?',
        options: [
          'Önceki kırmızı mumdan küçük bir Doji',
          'Önceki kırmızı mumun gövdesini tamamen kapsayan büyük yeşil mum',
          'Büyük kırmızı mum',
        ],
        correctIndex: 1,
        explanation: 'Güçlü yeşil gövdenin önceki düşüş gövdesini tamamen yutması alıcı hakimiyetini kanıtlar.',
      },
      q2: {
        question: 'Direnç bölgesinde yüksek hacimli Yutan Ayı mumu görürsen ne yapmalısın?',
        options: [
          'Körlemesine LONG artırmak',
          'LONG pozisyonda kâr korumaya geçmek veya SHORT teyidi aramak',
          'Grafiği kapatmak',
        ],
        correctIndex: 1,
        explanation: 'Dirençte Yutan Ayı, yükseliş momentumunun sert biçimde satıcıya devredildiğini gösterir.',
      },
    },
    {
      title: 'Doji Türleri ve Piyasa Kararsızlığı',
      subtitle: 'Yusufçuk Doji, Mezar Taşı Doji ve Uzun Bacaklı Doji',
      concept:
        'Açılış ve kapanış fiyatının neredeyse eşit olduğu mumlara Doji denir. Alıcı ve satıcılar arasında geçici denge ve kararsızlık kurulduğunu, yön kırılımının yaklaştığını haber verir.',
      practice:
        'Dipte oluşan Yusufçuk (Dragonfly) Doji güçlü alıcı savunmasını, tepede oluşan Mezar Taşı (Gravestone) Doji ise sert satış reddini gösterir.',
      rule: 'Doji tek başına işlem sinyali değil, bir sonraki mumun kırılım yönüne hazırlık uyarısıdır.',
      q1: {
        question: 'Doji mumunun temel özelliği nedir?',
        options: [
          'Açılış ve kapanış fiyatlarının neredeyse aynı olması',
          'Hiç fitilinin olmaması',
          'Sadece yeşil renkte olması',
        ],
        correctIndex: 0,
        explanation: 'Doji çok ince veya çizgi şeklinde gövdesiyle kararsız dengeyi temsil eder.',
      },
      q2: {
        question: 'Zirvede oluşan Mezar Taşı (Gravestone) Doji hangi yönde uyarı verir?',
        options: ['Düşüş / alıcı yorgunluğu uyarısı', 'Kesin ralli devamı', 'Hiçbir anlamı yoktur'],
        correctIndex: 0,
        explanation: 'Yukarı giden fiyatın tüm kazancını geri verip açılışta kapanması sert direnç işaretidir.',
      },
    },
    {
      title: 'Sabah Yıldızı (Morning Star) ve Akşam Yıldızı',
      subtitle: 'Üç mumluk kurumsal trend dönüşü',
      concept:
        'Sabah Yıldızı 3 mumdan oluşur: güçlü kırmızı mum, ardından dipte küçük kararsız bir gövde (yıldız) ve üçüncü olarak ilk mumun en az yarısını geri alan güçlü yeşil mum. Akşam Yıldızı bunun tepedeki tersidir.',
      practice:
        '4 saatlik ve günlük grafiklerde oluşan Sabah/Akşam Yıldızları swing trade yapanlar için en yüksek olasılıklı dönüş modellerindendir.',
      rule: 'Üçüncü mum ilk mumun %50 gövdesinin üzerinde kapanmadan formasyon tamamlanmış sayılmaz.',
      q1: {
        question: 'Sabah Yıldızı (Morning Star) kaç mumdan oluşur ve neyi işaret eder?',
        options: [
          '1 mum — düşüş',
          '3 mum — düşüşten yükselişe dönüş',
          '5 mum — yatay piyasa',
        ],
        correctIndex: 1,
        explanation: 'Sabah Yıldızı üç aşamalı (satış -> yavaşlama -> güçlü alım) bir boğa dönüş formasyonudur.',
      },
      q2: {
        question: 'Akşam Yıldızı formasyonu nerede arandığında en anlamlıdır?',
        options: ['Uzun bir yükseliş sonrası direnç bölgesinde', 'Dip desteğinde', 'Hacimsiz gece aralığında'],
        correctIndex: 0,
        explanation: 'Akşam Yıldızı zirvede yükselişin tükendiğini gösteren ayı dönüş modelidir.',
      },
    },
    {
      title: 'Kayan Yıldız (Shooting Star) ve Ters Çekiç',
      subtitle: 'Dirençte tuzak kırılımları yakalamak',
      concept:
        'Yükseliş trendinin tepesinde uzun üst fitil ve dipte küçük gövde bırakan mum "Kayan Yıldız"dır. Alıcılar direnci kırmaya çalışmış ancak kurumsal satışlarla geri püskürtülmüştür.',
      practice:
        'Kayan Yıldız mumunun en düşük seviyesinin kırılması, agresif SHORT girişi için net bir tetikleyici ve tepe üstü ideal stop bölgesidir.',
      rule: 'Üst fitil gövdenin en az 2-3 katı uzunluğundaysa satış baskısı çok belirgindir.',
      q1: {
        question: 'Kayan Yıldız (Shooting Star) mumu yükseliş tepesinde ne anlatır?',
        options: [
          'Alıcıların tepeyi kolayca geçtiğini',
          'Yukarı hamlenin sert satışla reddedildiğini ve düşüş riski doğduğunu',
          'Piyasanın kapandığını',
        ],
        correctIndex: 1,
        explanation: 'Uzun üst fitil, tepe fiyatlarda yoğun satış geldiğini ve alıcıların yenildiğini gösterir.',
      },
      q2: {
        question: 'Kayan Yıldız ile SHORT açıldığında teknik Stop-Loss nereye yerleştirilir?',
        options: ['Üst fitilin hemen üzerine', 'Girişin altına', 'Rastgele %50 uzağa'],
        correctIndex: 0,
        explanation: 'Fiyat üst fitili aşarsa reddedilme tezi geçersizleşir; dolayısıyla stop fitil üstüne konur.',
      },
    },
    {
      title: 'Marubozu: Saf Momentum ve Kurumsal İvme',
      subtitle: 'Fitilsiz dev mumların gücü',
      concept:
        'Açılışından kapanışına kadar neredeyse hiç fitil bırakmadan tek yöne uzanan tam gövdeli muma Marubozu denir. Piyasada o yönde ezici tek taraflı hakimiyet olduğunu kanıtlar.',
      practice:
        'Direnç kırılımının yeşil bir Marubozu ile yapılması kırılımın gerçek olduğunu destekler; ancak hemen tepesinden atlamak yerine %50 gövde geri çekilmesi beklenebilir.',
      rule: 'Güçlü bir Marubozu mumunun karşısına teyitsiz ters işlem açma.',
      q1: {
        question: 'Yeşil Marubozu mumu neyi ifade eder?',
        options: [
          'Açılıştan kapanışa kadar kesintisiz alıcı hakimiyetini',
          'Tam kararsızlığı',
          'Düşüş trendi başlangıcını',
        ],
        correctIndex: 0,
        explanation: 'Fitilsiz uzun yeşil gövde alıcıların tüm periyot boyunca kontrolü hiç bırakmadığını gösterir.',
      },
      q2: {
        question: 'Dev bir Marubozu sonrasında akıllı giriş stratejisi nedir?',
        options: [
          'Körlemesine 100x ters işlem açmak',
          'Mum gövdesinin ortasına/kırılan dirence sağlıklı geri çekilmeyi izlemek',
          'Tüm parayı tek saniyede harcamak',
        ],
        correctIndex: 1,
        explanation: 'İmpulsif mumların ardından gelen küçük retestler çok daha iyi Risk/Ödül oranı sunar.',
      },
    },
    {
      title: 'İç Bar (Inside Bar) ve Sıkışma Patlamaları',
      subtitle: 'Volatilite daralması sonrası yönlü kırılım',
      concept:
        'İkinci mumun tüm yüksek-düşük aralığı, önceki ana mumun (Mother Bar) sınırları içinde kalıyorsa buna Inside Bar denir. Enerji birikimini ve yaklaşan sert kırılımı temsil eder.',
      practice:
        'Ana trend yönünde oluşan Inside Bar kırılımları, düşük stop mesafesiyle yüksek R:R sunan favori kurumsal devam kalıbıdır.',
      rule: 'Inside Bar’ı daima üst zaman dilimi trend yönünde kırıldığında değerlendir.',
      q1: {
        question: 'Inside Bar formasyonu nasıl oluşur?',
        options: [
          'Yeni mumun tamamen önceki ana mumun tepe ve dip aralığı içinde kalmasıyla',
          'İki mumun tamamen kopuk açılmasıyla',
          'Üç ardışık kırmızı mumla',
        ],
        correctIndex: 0,
        explanation: 'İç bar volatilite daralmasını ve piyasanın yön kırılımı öncesi nefes toplamasını gösterir.',
      },
      q2: {
        question: 'Inside Bar stratejisinin en büyük avantajı nedir?',
        options: [
          'Ana mumun karşı ucuna dar ve net stop-loss koyabilme imkânı',
          'Hiç zarar etmemesi',
          'Kaldıraç gerektirmemesi',
        ],
        correctIndex: 0,
        explanation: 'Dar sıkışma alanı sayesinde risk mesafesi küçük, kırılım potansiyeli geniş olur.',
      },
    },
    {
      title: 'Çoklu Zaman Dilimi (Multi-Timeframe) Uyumu',
      subtitle: 'Günlük trend, 4 saatlik yapı, 15 dakikalık giriş',
      concept:
        '15 dakikalık grafikte yükseliş gibi görünen hareket, günlük grafikte devasa bir düşüş trendinin sıradan tepkisi olabilir. Profesyoneller yukarıdan aşağıya (Top-Down) analiz yapar.',
      practice:
        'Önce 1d ve 4h ile ana yönü ve ana destek-direnci çiz; ardından 15m veya 5m grafiğe inerek keskin giriş zamanlaması yap.',
      rule: 'Büyük zaman dilimi daima küçük zaman dilimini ezer.',
      q1: {
        question: 'Top-Down (Yukarıdan Aşağıya) analizde doğru sıra hangisidir?',
        options: [
          '1m -> 5m -> 1d',
          'Günlük/4 Saatlik ana yön -> 1 Saatlik bölge -> 15dk giriş teyidi',
          'Sadece 1 dakikalık grafiğe bakmak',
        ],
        correctIndex: 1,
        explanation: 'Önce büyük resmin yönünü görmek, küçük periyotlardaki gürültü tuzaklarından korur.',
      },
      q2: {
        question: 'Günlük grafikte sert düşüş varken 1 dakikalık yeşil muma bakıp yüksek kaldıraçlı LONG açmak neden risklidir?',
        options: [
          'Ana trendin tersine işlem açıldığı için hareket kolayca ezilebilir',
          '1 dakikalık grafikte komisyon 10 kattır',
          'Hiçbir riski yoktur',
        ],
        correctIndex: 0,
        explanation: 'Üst zaman dilimindeki kurumsal satış akışı küçük periyot tepkilerini hızla söndürür.',
      },
    },
    {
      title: 'Seviye 3 Bitirme: Price Action Konfluans (Çakışma) Kuralı',
      subtitle: 'Tek sinyalle değil, en az 3 kanıtla işlem açmak',
      concept:
        'Konfluans, birden fazla bağımsız teknik kanıtın aynı fiyat bölgesinde birleşmesidir: örneğin yükselen trend desteği + yatay destek + Çekiç mumu + artan hacim.',
      practice:
        'Akademideki "Grafik Okuma Antrenmanı" bölümünde her gün 5 canlı senaryo çözerek göz refleksini profesyonelleştir.',
      rule: 'Tek bir mum şekline güvenme; en az 3 teknik kanıt aynı hikâyeyi anlatıyorsa tetiği çek.',
      q1: {
        question: 'Teknik analizde "Konfluans (Çakışma)" ne demektir?',
        options: [
          'Birden fazla bağımsız teknik göstergenin aynı bölgede aynı yönü onaylaması',
          'Aynı anda hem LONG hem SHORT açmak',
          'Tüm indikatörleri silmek',
        ],
        correctIndex: 0,
        explanation: 'Konfluans arttıkça kurulumun başarı ihtimali istatistiksel olarak yükselir.',
      },
      q2: {
        question: 'Aşağıdakilerden hangisi güçlü bir LONG konfluansıdır?',
        options: [
          'Direnç tepesinde Kayan Yıldız',
          'Yatay destek + EMA21 teması + yüksek hacimli Yutan Boğa mumu',
          'Haber öncesi rastgele fiyat',
        ],
        correctIndex: 1,
        explanation: 'Bölge (destek) + dinamik ortalama (EMA21) + mum teyidi (Yutan Boğa) yüksek kaliteli birleşimdir.',
      },
    },
  ],
  track_04: [
    {
      title: 'EMA 9 / 21 / 50 / 200: Hareketli Ortalamalar',
      subtitle: 'Dinamik destek-direnç ve trend yön filtresi',
      concept:
        'Üssel Hareketli Ortalama (EMA) son mumlara daha yüksek ağırlık vererek fiyat değişimlerine SMA’dan daha hızlı tepki verir. EMA 9/21 kısa vadeli momentumu, EMA 200 ise ana boğa-ayı sınırını gösterir.',
      practice:
        'Pro Terminal grafiğindeki "EMA 9/21" butonunu aç: EMA 9’un EMA 21’i yukarı kesmesi kısa vadeli alıcı ivmesini, aşağı kesmesi satış baskısını işaret eder.',
      rule: 'Fiyat EMA 200’ün üzerindeyken LONG, altındayken SHORT ağırlıklı düşünmek istatistiksel avantaj sağlar.',
      q1: {
        question: 'EMA’nın basit hareketli ortalamadan (SMA) temel farkı nedir?',
        options: [
          'Son fiyat hareketlerine daha fazla ağırlık vererek daha hızlı tepki vermesi',
          'Sadece hacmi hesaplaması',
          'Yalnızca BIST hisselerinde çalışması',
        ],
        correctIndex: 0,
        explanation: 'Üssel ağırlıklandırma sayesinde EMA trend dönüşlerini daha erken yakalar.',
      },
      q2: {
        question: 'EMA 50’nin EMA 200’ü yukarı yönlü kesmesi hangi ünlü sinyaldir?',
        options: ['Death Cross (Ölüm Kesişimi)', 'Golden Cross (Altın Kesişim)', 'Bollinger Sıkışması'],
        correctIndex: 1,
        explanation: 'Golden Cross orta ve uzun vadeli güçlü boğa trendinin kurumsal teyidi olarak izlenir.',
      },
    },
    {
      title: 'RSI (14): Aşırı Alım, Aşırı Satım ve Momentum',
      subtitle: '70/30 bantlarını amatör gibi değil pro gibi okumak',
      concept:
        'Göreceli Güç Endeksi (RSI) 0-100 arasında salınır. 70 üstü aşırı alım, 30 altı aşırı satım bölgesidir; ancak güçlü trendlerde RSI uzun süre 70 üstünde kalabilir.',
      practice:
        'RSI’ı tek başına "70 oldu satayım" şeklinde kullanmak yerine, 50 orta çizgisinin üstünde kalıcılığı trend gücü olarak oku.',
      rule: 'Güçlü boğa rallisinde RSI 70 üstüne çıktı diye trende karşı SHORT açmak en pahalı amatör hatasıdır.',
      q1: {
        question: 'RSI göstergesinde standart aşırı satım eşiği hangisidir?',
        options: ['30 ve altı', '50', '85 ve üstü'],
        correctIndex: 0,
        explanation: 'RSI 30’un altına indiğinde satışların aşırılaştığı ve tepki olasılığının arttığı izlenir.',
      },
      q2: {
        question: 'Güçlü yükseliş trendinde RSI 75’e ulaştığında doğru yaklaşım nedir?',
        options: [
          'Anında 50x SHORT açmak',
          'Momentumun çok güçlü olduğunu bilip dönüş teyidi olmadan tersine işlem açmamak',
          'Grafiği silmek',
        ],
        correctIndex: 1,
        explanation: 'Güçlü trendlerde aşırı alım uzun süre korunabilir; dönüş için yapı kırılımı veya uyumsuzluk beklenir.',
      },
    },
    {
      title: 'RSI Uyumsuzlukları (Pozitif & Negatif Divergence)',
      subtitle: 'Trend yorgunluğunu fiyattan önce yakalamak',
      concept:
        'Fiyat yeni bir daha yüksek tepe yaparken RSI daha düşük bir tepe yapıyorsa buna "Negatif Uyumsuzluk" (yükseliş zayıflıyor) denir. Fiyat yeni dip yaparken RSI daha yüksek dip yaparsa "Pozitif Uyumsuzluk" oluşur.',
      practice:
        'Özellikle 4 saatlik ve günlük grafiklerde oluşan uyumsuzluklar büyük dönüşlerin erken habercisidir.',
      rule: 'Uyumsuzluk erken uyarıdır; giriş için mutlaka trend çizgisi veya mum kırılımı teyidi al.',
      q1: {
        question: 'Fiyat daha düşük bir dip yaparken RSI daha yüksek bir dip yapıyorsa bu nedir?',
        options: ['Pozitif (Boğa) Uyumsuzluk', 'Negatif (Ayı) Uyumsuzluk', 'Yatay kanal'],
        correctIndex: 0,
        explanation: 'Satış momentumu zayıflamaktadır; yukarı yönlü tepki/dönüş olasılığı artar.',
      },
      q2: {
        question: 'Negatif uyumsuzluk nerede görüldüğünde en değerlidir?',
        options: ['Güçlü bir direnç bölgesinde ve aşırı alım alanında', 'Trend başlangıcında', 'Sığ 1dk grafikte'],
        correctIndex: 0,
        explanation: 'Dirençteki negatif uyumsuzluk alıcıların güç kaybettiğini yüksek olasılıkla teyit eder.',
      },
    },
    {
      title: 'Bollinger Bantları ve Sıkışma (Squeeze) Stratejisi',
      subtitle: 'Fırtına öncesi sessizliği ölçmek',
      concept:
        'Bollinger Bantları 20 periyotluk ortalama ve ±2 standart sapmadan oluşur. Bantlar birbirine çok yaklaştığında (Squeeze) volatilite dip yapmıştır ve yakında sert bir yönlü patlama gelecektir.',
      practice:
        'TradingView grafiğimizde "Bollinger" butonunu aktif ederek fiyatın üst/alt bant temaslarını ve sıkışma bölgelerini canlı izleyebilirsin.',
      rule: 'Bant sıkışmasında ilk sahte kırılıma (fakeout) dikkat et; hacimli kapanışı bekle.',
      q1: {
        question: 'Bollinger Bantlarının aşırı daralması (Squeeze) neyin habercisidir?',
        options: [
          'Yakında yüksek volatiliteli sert bir fiyat hareketinin geleceğinin',
          'Varlığın sonsuza kadar sabit kalacağının',
          'Komisyon indiriminin',
        ],
        correctIndex: 0,
        explanation: 'Volatilite döngüseldir; aşırı sakinlik dönemlerini genellikle sert yönlü patlamalar izler.',
      },
      q2: {
        question: 'Bollinger orta bandı hangi hareketli ortalamayı temsil eder?',
        options: ['20 periyotluk basit hareketli ortalama (SMA 20)', '200 EMA', 'RSI 14'],
        correctIndex: 0,
        explanation: 'Standart Bollinger ayarlarında orta çizgi SMA(20), üst ve alt bantlar ±2 standart sapmadır.',
      },
    },
    {
      title: 'MACD ve Histogram Momentum Analizi',
      subtitle: 'Sıfır çizgisi, sinyal kesişimi ve ivme',
      concept:
        'MACD, 12 ve 26 dönemlik EMA farkını (MACD çizgisi) 9 dönemlik sinyal çizgisiyle kıyaslar. Histogram çubukları iki çizgi arasındaki mesafeyi ve momentumun hızlanıp yavaşladığını gösterir.',
      practice:
        'Histogram çubukları sıfırın altında kısalıp soluklaşmaya başladığında düşüş ivmesi yavaşlıyor demektir.',
      rule: 'MACD trend piyasasında çok başarılıdır; yatay (range) piyasalarda çok sayıda sahte kesişim üretebilir.',
      q1: {
        question: 'MACD çizgisinin Sinyal çizgisini sıfırın altında yukarı kesmesi ne ifade eder?',
        options: ['Yukarı yönlü momentum başlangıcı (alıcı sinyali)', 'Kesin çöküş', 'Hacim sıfırlanması'],
        correctIndex: 0,
        explanation: 'Pozitif MACD kesişimi kısa vadeli ivmenin yukarı döndüğünü gösterir.',
      },
      q2: {
        question: 'MACD hangi piyasa koşulunda en çok sahte sinyal üretir?',
        options: ['Güçlü trendlerde', 'Dar yatay (testereli) piyasalarda', 'Haftalık grafiklerde'],
        correctIndex: 1,
        explanation: 'Trend takip eden indikatörler yönsüz testereli piyasalarda gecikmeli ve yanıltıcı kesişimler verir.',
      },
    },
    {
      title: 'Hacim (Volume) ve Hacim Profili (Volume Profile)',
      subtitle: 'Gerçek kırılım ile sahte kırılım arasındaki tek fark',
      concept:
        'Fiyat yalan söyleyebilir ama hacim gerçeği fısıldar. Direnç kırılırken hacim ortalamanın en az 1,5–2 katına çıkıyorsa kurumsal para harekete eşlik ediyordur.',
      practice:
        'Düşük hacimle gelen yükselişler genellikle "boğa tuzağı" olarak hızla geri verilir.',
      rule: 'Hacimsiz kırılıma güvenme; gerçek trend hacimle onaylanır.',
      q1: {
        question: 'Bir direnç kırılımının sağlıklı ve kalıcı olduğunu gösteren en güçlü teyit nedir?',
        options: [
          'Kırılım mumunda işlem hacminin ortalamanın belirgin üzerine çıkması',
          'Hacmin tamamen düşmesi',
          'Sadece sosyal medya paylaşımı',
        ],
        correctIndex: 0,
        explanation: 'Yüksek hacim kırılımın güçlü piyasa katılımcıları tarafından desteklendiğini kanıtlar.',
      },
      q2: {
        question: 'Fiyat yükselirken işlem hacmi sürekli düşüyorsa bu neye işaret edebilir?',
        options: [
          'Yükselişin arkasındaki alıcı iştahının zayıfladığına',
          'Trendin sonsuza dek süreceğine',
          'Likiditenin sonsuzlaştığına',
        ],
        correctIndex: 0,
        explanation: 'Fiyat-hacim uyumsuzluğu hareketin yakıt kaybettiğini ve geri çekilme riskini haber verir.',
      },
    },
    {
      title: 'ATR (Average True Range) ile Akıllı Stop-Loss',
      subtitle: 'Piyasa gürültüsüne takılmayan dinamik stop',
      concept:
        'ATR bir varlığın son 14 mumda ortalama ne kadar hareket ettiğini gösterir. Stop-loss’u sabit %1 koymak yerine 1,5 × ATR mesafesine koymak piyasanın normal nefes almasında stop olmanı engeller.',
      practice:
        'Volatilitesi yüksek bir altcoinin ATR’si %3 iken %0,5 stop koymak neredeyse garanti stop olmaktır; ATR bunu matematiksel olarak çözer.',
      rule: 'Stop mesafeni duygularına değil, varlığın güncel ATR volatilitesine göre ayarla.',
      q1: {
        question: 'ATR indikatörü neyi ölçer?',
        options: ['Trend yönünü', 'Varlığın ortalama fiyat oynaklığını (volatilitesini)', 'Şirketin kârını'],
        correctIndex: 1,
        explanation: 'ATR yön vermez; yalnızca mumların ortalama hareket genişliğini ölçer.',
      },
      q2: {
        question: 'Yüksek ATR ortamında pozisyon boyutunu nasıl ayarlamalısın?',
        options: [
          'Stop mesafesi genişleyeceği için pozisyon büyüklüğünü küçülterek sabit riski korumalısın',
          'Kaldıracı iki katına çıkarmalısın',
          'Stop-Loss’u tamamen kaldırmalısın',
        ],
        correctIndex: 0,
        explanation: 'Volatilite arttığında pozisyonu küçültmek her işlemdeki TL riskini sabit tutar.',
      },
    },
    {
      title: 'VWAP: Kurumsal Fonların Referans Çizgisi',
      subtitle: 'Hacim ağırlıklı ortalama fiyat üstü/altı',
      concept:
        'VWAP (Volume Weighted Average Price), gün içi işlemlerin hacim ağırlıklı gerçek ortalama maliyetidir. Kurumsal algoritmalar VWAP altında alım, üstünde satış yapmaya çalışır.',
      practice:
        'Gün içi (intraday) işlemlerde fiyat VWAP’ın üzerinde tutunduğu sürece alıcılar, altında kaldıkça satıcılar avantajlıdır.',
      rule: 'Gün içi scalping yapıyorsan VWAP’ı pusula olarak kullan; aşırı uzaklaşmalarda ortalamaya dönüş bekle.',
      q1: {
        question: 'VWAP’ı sıradan hareketli ortalamalardan ayıran bileşen nedir?',
        options: ['Hesaplamaya işlem hacmini ağırlık olarak katması', 'Sadece yıllık çalışması', 'Kaldıraç oranını içermesi'],
        correctIndex: 0,
        explanation: 'VWAP her fiyat seviyesini o seviyede gerçekleşen hacimle ağırlıklandırır.',
      },
      q2: {
        question: 'Gün içi işlemlerde fiyat VWAP üzerinde kalıcıysa kurumsal denge kimdedir?',
        options: ['Alıcılarda (Boğalarda)', 'Satıcılarda (Ayılarda)', 'Piyasa kapalıdır'],
        correctIndex: 0,
        explanation: 'VWAP üstü, gün içi ortalama alıcıların kârda ve kontrolde olduğunu gösterir.',
      },
    },
    {
      title: 'Fibonacci Düzeltme Seviyeleri (0.382 – 0.618 Altın Oran)',
      subtitle: 'Sağlıklı geri çekilme duraklarını ölçmek',
      concept:
        'Güçlü bir yükseliş veya düşüş dalgasının ardından fiyat genellikle %38,2, %50 veya %61,8 (Altın Oran) seviyelerine kadar nefes alıp ana trendine devam eder.',
      practice:
        'Özellikle 0.618 – 0.65 aralığı ("Golden Pocket") yatay destekle çakıştığında yüksek kaliteli tepki üretir.',
      rule: 'Fibonacci tek başına sihirli değnek değildir; yatay destek ve mum teyidiyle birleştiğinde anlam kazanır.',
      q1: {
        question: 'Fibonacci düzeltmesinde "Altın Oran" olarak bilinen en kritik seviye hangisidir?',
        options: ['0.150', '0.618', '0.990'],
        correctIndex: 1,
        explanation: '0.618 oranı finansal piyasalarda en çok takip edilen geri çekilme durağıdır.',
      },
      q2: {
        question: 'Yükseliş trendinde Fibonacci düzeltme aracı nereden nereye çizilir?',
        options: [
          'Dalganın dibinden (Swing Low) tepesine (Swing High) doğru',
          'Sadece son 2 muma',
          'Rastgele iki noktaya',
        ],
        correctIndex: 0,
        explanation: 'Yükselişte dipten tepeye çekilerek olası destek düzeltme seviyeleri ölçülür.',
      },
    },
    {
      title: 'Seviye 4 Bitirme: İndikatör Çorbasından Kurtulmak',
      subtitle: 'Sade, çatışmasız 3 katmanlı gösterge kurulumu',
      concept:
        'Ekrana 12 indikatör koymak karar vermeyi hızlandırmaz, aksine "analiz felci" yaratır. Profesyonel masalarda 1 Trend filtresi (EMA), 1 Momentum osilatörü (RSI) ve Hacim yeterlidir.',
      practice:
        'Grafik her zaman temiz kalmalıdır; mumların kendisini göremiyorsan ekranda çok fazla çizgi vardır.',
      rule: 'Az ama birbiriyle çakışmayan (Trend + Momentum + Hacim) 3 araç tüm piyasalarda yeterlidir.',
      q1: {
        question: 'Aynı anda 4 farklı momentum osilatörü (RSI, Stoch, CCI, Williams) kullanmanın sorunu nedir?',
        options: [
          'Aynı bilgiyi tekrarlayarak sahte güven ve analiz karmaşası yaratması',
          'Fiyatı yavaşlatması',
          'Borsanın bunu yasaklaması',
        ],
        correctIndex: 0,
        explanation: 'Aynı kategorideki çoklu göstergeler ek bilgi değil sadece görsel gürültü üretir.',
      },
      q2: {
        question: 'Dengeli bir profesyonel indikatör paketi hangi üç farklı bilgiyi sunmalıdır?',
        options: [
          'Sadece 3 tane RSI',
          'Trend yönü + Momentum/Volatilite + Hacim',
          'Yalnızca haber başlıkları',
        ],
        correctIndex: 1,
        explanation: 'Birbirini tamamlayan farklı veri boyutları karar kalitesini maksimuma çıkarır.',
      },
    },
  ],
  track_05: [
    {
      title: 'Destek ve Direnç Bölgeleri (Çizgi Değil Alan!)',
      subtitle: 'Kırılan direnç nasıl desteğe dönüşür (S/R Flip)?',
      concept:
        'Destek, alıcıların tarihsel olarak devreye girdiği talep alanı; direnç ise satıcıların yoğunlaştığı arz alanıdır. Fiyat direnci hacimle aştığında eski direnç yeni desteğe dönüşür (Role Reversal).',
      practice:
        'Grafik aracımızdaki "Destek/Direnç Çiz" modunu açarak kritik seviyeleri kendi ellerinle işaretleyebilirsin.',
      rule: 'Destek ve direnci jilet gibi tek bir kuruş değil, küçük bir fiyat bölgesi (zone) olarak düşün.',
      q1: {
        question: 'Güçlü bir direnç seviyesi yukarı kırıldıktan sonra fiyat geri döndüğünde bu bölge genellikle ne rolü oynar?',
        options: ['Yeni destek bölgesi (S/R Flip)', 'Tamamen anlamsızlaşır', 'Sürekli likidasyon alanı'],
        correctIndex: 0,
        explanation: 'Kırılımı kaçıran alıcılar ve kısa pozisyonunu kapatmak isteyenler eski dirençte alım oluşturur.',
      },
      q2: {
        question: 'Bir destek seviyesi kısa sürede 5-6 kez sert biçimde test edilirse ne olur?',
        options: [
          'Sonsuza kadar güçlenir',
          'Bekleyen alım emirleri tükendikçe zayıflar ve kırılma ihtimali artar',
          'Fiyat otomatik tavan yapar',
        ],
        correctIndex: 1,
        explanation: 'Her sert test o bölgedeki alıcı likiditesini azaltır; zayıflayan destek sonunda kırılır.',
      },
    },
    {
      title: 'Trend Çizgileri ve Paralel Fiyat Kanalları',
      subtitle: 'Doğru temas kuralları ve kanal içi strateji',
      concept:
        'Yükselen trend çizgisi en az 2 (tercihen 3) artan dibi birleştirir. Paralel kanal oluşturulduğunda alt bant alış, üst bant kâr alma bölgesi olarak çalışır.',
      practice:
        'Trend çizgisi kırıldığında hemen panik yapmak yerine kırılım mumunun kapanışını ve olası retesti izle.',
      rule: 'Trend çizgisini fiyata uydurmak için zorlama; net görülmeyen trend çizgisi piyasanın da görmediği çizgidir.',
      q1: {
        question: 'Geçerli ve onaylı bir trend çizgisi için ideal olarak en az kaç temas gerekir?',
        options: ['1 temas', '2 temas çizim için, 3. temas onay için', '15 temas'],
        correctIndex: 1,
        explanation: 'İki nokta çizgiyi oluşturur; üçüncü temiz tepki piyasanın o çizgiyi önemsediğini onaylar.',
      },
      q2: {
        question: 'Yükselen paralel kanalın üst bandına çarpan fiyatta hangi hamle daha mantıklıdır?',
        options: [
          'LONG pozisyonda kısmi kâr almak',
          'Yeni maksimum kaldıraçlı LONG eklemek',
          'Stopu silmek',
        ],
        correctIndex: 0,
        explanation: 'Kanal üst bandı dinamik dirençtir; kâr realizasyonu için en rasyonel noktadır.',
      },
    },
    {
      title: 'İkili Tepe (M) ve İkili Dip (W) Formasyonları',
      subtitle: 'Boyun çizgisi (Neckline) kırılımı ve hedef ölçümü',
      concept:
        'Fiyat aynı direnci iki kez geçemeyip aradaki boyun çizgisini aşağı kırarsa "İkili Tepe" (düşüş), aynı destekte iki kez tutunup boyun çizgisini yukarı kırarsa "İkili Dip" (yükseliş) onaylanır.',
      practice:
        'Formasyonun minimum teknik hedefi, tepe/dip ile boyun çizgisi arasındaki dikey yükseklik kadardır.',
      rule: 'Boyun çizgisi kırılmadan İkili Tepe veya İkili Dip oluşmuş sayılmaz.',
      q1: {
        question: 'İkili Dip (W) formasyonu ne zaman resmen onaylanır?',
        options: [
          'İlk dip oluştuğunda',
          'Aradaki tepeyi oluşturan boyun çizgisi (Neckline) yukarı kırıldığında',
          'Hacim sıfıra düştüğünde',
        ],
        correctIndex: 1,
        explanation: 'Boyun çizgisi kırılmadan yapı sadece yatay aralık olarak kalır.',
      },
      q2: {
        question: 'İkili Tepe (M) formasyonunun klasik hedef mesafesi nasıl ölçülür?',
        options: [
          'Tepe ile boyun çizgisi arasındaki yükseklik kadar kırılımdan aşağı',
          'Rastgele %20',
          'Sadece 1 mum boyu',
        ],
        correctIndex: 0,
        explanation: 'Klasik formasyon yüksekliği kırılım noktasından hedef yönüne projekte edilir.',
      },
    },
    {
      title: 'OBO (Omuz Baş Omuz) ve TOBO Formasyonları',
      subtitle: 'Ana trend bitişinin en güvenilir mimarisi',
      concept:
        'Omuz-Baş-Omuz (OBO) üç zirveden oluşur: ortadaki Baş en yüksektir, sağ omuz yeni zirve yapamayarak alıcı tükenişini gösterir. Ters OBO (TOBO) ise dip dönüşlerinin lokomotifidir.',
      practice:
        'Sağ omuzda hacmin belirgin azalması ve boyun çizgisi kırılımında hacmin patlaması ders kitabı kalitesinde onaydır.',
      rule: 'OBO kırılımı sonrası boyun çizgisine yapılan geri dönüş (retest) en temiz Risk/Ödül girişidir.',
      q1: {
        question: 'Omuz Baş Omuz (OBO) formasyonunda sağ omuzun baştan düşük kalması neyi kanıtlar?',
        options: [
          'Alıcıların artık yeni yüksek tepe yapamadığını (yükseliş gücünün tükendiğini)',
          'Boğa piyasasının yeni başladığını',
          'Hacmin arttığını',
        ],
        correctIndex: 0,
        explanation: 'Daha düşük tepe (Lower High) oluşumu piyasa yapısının bozulmaya başladığını gösterir.',
      },
      q2: {
        question: 'TOBO (Ters Omuz Baş Omuz) hangi yönlü bir formasyondur?',
        options: ['Düşüşten yükselişe (Boğa) dönüş', 'Yükselişten düşüşe', 'Nötr'],
        correctIndex: 0,
        explanation: 'TOBO düşüş trendlerinin bitişinde güçlü yükseliş başlangıcını haber verir.',
      },
    },
    {
      title: 'Üçgen Formasyonları: Yükselen, Alçalan ve Simetrik',
      subtitle: 'Sıkışan yay ve kırılım yönü',
      concept:
        'Yükselen üçgende direnç yatay kalırken dipler sürekli yükselir (genellikle yukarı kırılır). Alçalan üçgende destek yatay, tepeler alçalır (genellikle aşağı kırılır). Simetrik üçgen iki yöne de patlayabilir.',
      practice:
        'Üçgenin son %25 ucuna yaklaşırken kırılım gelmesi en güçlü ivmeyi üretir.',
      rule: 'Üçgen içinde tahminle pozisyon açma; dışarıda mum kapanışını görerek kırılım yönüne katıl.',
      q1: {
        question: 'Yatay direnç ve yükselen diplerden oluşan formasyon hangisidir?',
        options: ['Yükselen Üçgen', 'Alçalan Üçgen', 'OBO'],
        correctIndex: 0,
        explanation: 'Alıcıların her düşüşte daha yüksekten devreye girmesi direncin yukarı kırılma olasılığını artırır.',
      },
      q2: {
        question: 'Simetrik üçgende doğru işlem kuralı nedir?',
        options: [
          'Kırılımın hangi yöne gerçekleştiğini mum kapanışıyla onaylayıp o yöne işlem açmak',
          'Her zaman aşağı satmak',
          'Her zaman yukarı almak',
        ],
        correctIndex: 0,
        explanation: 'Simetrik üçgen çift yönlü sıkışmadır; tahmin değil teyitli kırılım takip edilir.',
      },
    },
    {
      title: 'Bayrak (Flag) ve Flama (Pennant) Devam Formasyonları',
      subtitle: 'Hızlı rallide nefes molası',
      concept:
        'Sert bir yükseliş direğinin ardından hafif eğimli dar bir geri çekilme kanalı oluşursa buna "Boğa Bayrağı" denir. Kırıldığında genellikle ilk direk boyu kadar yeni bir dalga gelir.',
      practice:
        'Bayrak oluşumu sırasında hacmin düşmesi, kırılım anında ise yeniden patlaması kurumsal devam işaretidir.',
      rule: 'Bayraklar kısa sürelidir; geri çekilme direğin %50’sinden fazlasını yiyorsa yapı zayıflamış demektir.',
      q1: {
        question: 'Boğa Bayrağı (Bull Flag) hangi formasyon grubundadır?',
        options: ['Trend dönüş', 'Trend devam (Continuation)', 'Ayı çöküş'],
        correctIndex: 1,
        explanation: 'Bayrak ve flama, güçlü bir trendin kısa konsolidasyon sonrası devam edeceğini işaret eder.',
      },
      q2: {
        question: 'Bayrak formasyonunun teorik hedefi nasıl hesaplanır?',
        options: ['Bayrak direğinin boyu kadar kırılım noktasından ileri', 'Sadece %1', 'Hesaplanamaz'],
        correctIndex: 0,
        explanation: 'Direk yüksekliği kırılım bölgesine eklenerek hedef projeksiyonu yapılır.',
      },
    },
    {
      title: 'Fincan-Kulp (Cup & Handle) ve Çanak Kırılımları',
      subtitle: 'Uzun vadeli dev yükselişlerin hazırlığı',
      concept:
        'Geniş ve yuvarlak bir dip (Fincan) sonrasında direnç altında küçük bir konsolidasyon (Kulp) oluşur. Kulp direnci hacimli kırıldığında büyük trendler başlar.',
      practice:
        'Özellikle BIST 100 ve ABD teknoloji hisselerinin haftalık/günlük grafiklerinde yüksek başarıyla çalışır.',
      rule: 'Kulp derinliği fincanın üst üçte birinde kalmalı; aşırı derin kulplar formasyonu bozar.',
      q1: {
        question: 'Fincan-Kulp formasyonunda alım tetikleyicisi neresidir?',
        options: ['Fincanın en dibi', 'Kulp direncinin hacimli yukarı kırılımı', 'İlk kırmızı mum'],
        correctIndex: 1,
        explanation: 'Kulp kırılımı birikimin tamamlandığını ve yükseliş fazının başladığını onaylar.',
      },
      q2: {
        question: 'Sağlıklı bir Fincan-Kulp yapısında fincan şekli nasıl olmalıdır?',
        options: ['Sivri V şeklinde', 'Yumuşak U tabanlı geniş birikim şeklinde', 'Düz aşağı çizgi'],
        correctIndex: 1,
        explanation: 'U şeklindeki taban sabırlı kurumsal akümülasyonu temsil eder.',
      },
    },
    {
      title: 'Kırılım (Breakout) vs Retest (Onay) Girişi',
      subtitle: 'FOMO kırılım tuzağından korunmak',
      concept:
        'Direnç kırıldığı saniye atlamak yüksek hız sağlar ama "Fakeout" (sahte kırılım) riski taşır. Fiyatın kırılan dirence geri gelip destek olarak onaylamasını (Retest) beklemek çok daha güvenli giriş verir.',
      practice:
        'İkisini dengelemek için pozisyonun %40’ını teyitli kırılımda, %60’ını retestte açan hibrit kurumsal yöntem kullanılabilir.',
      rule: 'Kaçan trene son vagondan atlamak yerine bir sonraki duraktaki retesti bekle.',
      q1: {
        question: 'Retest (yeniden test) stratejisinin temel faydası nedir?',
        options: [
          'Sahte kırılım tuzağını azaltması ve çok daha dar stop-loss sunması',
          'Her zaman bütün fırsatları yakalaması',
          'Komisyonu kaldırması',
        ],
        correctIndex: 0,
        explanation: 'Retest onayı eski direncin gerçekten desteğe dönüştüğünü kanıtlar.',
      },
      q2: {
        question: 'Fakeout (sahte kırılım) nedir?',
        options: [
          'Fiyatın direnci kısa süreliğine aşıp hemen tekrar aralığın içine geri düşmesi',
          'Hacimli kalıcı ralli',
          'Temettü dağıtımı',
        ],
        correctIndex: 0,
        explanation: 'Sahte kırılımlar aceleci kırılım alıcılarını stoplamak için sıkça görülür.',
      },
    },
    {
      title: 'Fiyat Boşlukları (Gap) ve Kapanma Dinamikleri',
      subtitle: 'Hisse ve vadeli açılış boşluklarını okumak',
      concept:
        'Bir seansın kapanışı ile ertesi seansın açılışı arasında işlem geçmeyen fiyat boşluğuna Gap denir. Sıradan boşluklar hızla kapanırken, haber/bilanço kaynaklı "Kaçış Gap"leri yeni trend başlatır.',
      practice:
        'BIST ve ABD hisselerinde bilanço sabahı oluşan büyük boşluklarda ilk 15 dakikalık açılış volatilitesinin dinmesini beklemek profesyonel kuraldır.',
      rule: 'Her gap hemen kapanmaz; güçlü bilanço ve hacim destekli kaçış boşluklarının önüne geçme.',
      q1: {
        question: 'Bilanço sonrası rekor hacimle direnci aşan fiyat boşluğuna ne ad verilir?',
        options: ['Breakaway (Kopuş) Gap', 'Sıradan Gap', 'Yatay Gap'],
        correctIndex: 0,
        explanation: 'Kopuş boşlukları yeni ve güçlü bir trend fazının başlangıcını işaret eder.',
      },
      q2: {
        question: 'Hisse senedi açılış boşluğunda ilk 15 dakika neden tehlikelidir?',
        options: [
          'Gece biriken emirler yüzünden spread geniş ve yön oynaktır',
          'Borsa o saatte komisyonu 5 kat alır',
          'Grafikler görünmez',
        ],
        correctIndex: 0,
        explanation: 'Açılış fiyat keşfi tamamlanana kadar sert çift yönlü savrulmalar yaşanabilir.',
      },
    },
    {
      title: 'Seviye 5 Bitirme: Temiz Grafik Haritası Çizmek',
      subtitle: 'Sadece piyasanın saygı duyduğu 3 ana seviyeyi işaretlemek',
      concept:
        'Grafiği onlarca çizgiyle doldurmak yön duygunu kaybettirir. Sadece güncel fiyatın hemen üstündeki ana direnç, altındaki ana destek ve ana trend çizgisi net karar için yeterlidir.',
      practice:
        'Her sabah işlem öncesi takip listendeki 5 favori pariteye 2 dakikada ana destek-direnç haritası çıkar.',
      rule: 'Bir seviyeyi 3 saniyede gözünle göremiyorsan o seviye kurumsal düzeyde önemli değildir.',
      q1: {
        question: 'İdeal bir grafik analizinde hangi seviyeler öncelikli işaretlenmelidir?',
        options: [
          'Güncel fiyata en yakın majör destek, majör direnç ve ana trend yapısı',
          '5 yıl önceki her 1 dakikalık fitil',
          'Rastgele yatay çizgiler',
        ],
        correctIndex: 0,
        explanation: 'Yakın ve belirgin majör seviyeler aktif işlem kararlarını doğrudan belirler.',
      },
      q2: {
        question: 'Destek ve direnç arasında tam ortada (No-Man’s Land) işlem açmak neden kötüdür?',
        options: [
          'Risk/Ödül oranı bozulur; hem dirence yakınsın hem stop mesafen uzundur',
          'Borsa buna izin vermez',
          'Kaldıraç çalışmaz',
        ],
        correctIndex: 0,
        explanation: 'Yüksek R:R sadece desteğe yakın LONG veya dirence yakın SHORT kurulumlarında elde edilir.',
      },
    },
  ],
  track_06: [
    {
      title: 'Piyasa Yapısı: BOS (Break of Structure) ve CHoCH',
      subtitle: 'Kurumsal trend devamı ve ilk dönüş sinyali',
      concept:
        'Yükseliş trendinde fiyat önceki yüksek tepeyi gövdeyle kırarsa buna BOS (Yapı Kırılımı — trend devamı) denir. Fiyat son yükselen dibi aşağı kırarsa CHoCH (Karakter Değişimi — olası trend dönüşü) oluşur.',
      practice:
        'CHoCH gördüğün an trendin yön değiştirmeye başladığını anlar, tepki yükselişinde SHORT veya dip dönüşünde LONG planı kurarsın.',
      rule: 'Sadece fitil ucu değil, mum gövdesi kapanışı gerçek yapı kırılımını onaylar.',
      q1: {
        question: 'Yükselen bir piyasada son yükselen dibin aşağı kırılması SMC’de ne olarak adlandırılır?',
        options: ['CHoCH (Change of Character)', 'Boğa devamı', 'Altın kesişim'],
        correctIndex: 0,
        explanation: 'CHoCH, mevcut trend karakterinin bozulduğunu gösteren ilk yapısal dönüş uyarısıdır.',
      },
      q2: {
        question: 'BOS (Break of Structure) neyi doğrular?',
        options: ['Mevcut ana trendin gücünü koruyarak devam ettiğini', 'Piyasanın yataylaştığını', 'Hacmin bittiğini'],
        correctIndex: 0,
        explanation: 'Trend yönünde yeni tepe/dip kırılımı akışın devam ettiğini teyit eder.',
      },
    },
    {
      title: 'Likidite Havuzları ve Stop Hunt (Likidite Avı)',
      subtitle: 'Neden stop olduğun yerden fiyat hemen döner?',
      concept:
        'Bireysel yatırımcılar stoplarını genellikle belirgin eşit diplerin hemen altına ve eşit tepelerin hemen üstüne koyar. Kurumsal oyuncular büyük emirlerini doldurmak için fiyatı bu havuzlara sürer, stopları tetikler ve asıl yöne döner.',
      practice:
        'Eşit diplerin altına hızlı bir iğne atılıp mum tekrar aralığın içinde kapanırsa (Liquidity Sweep) güçlü bir ters dönüş fırsatı doğar.',
      rule: 'Likiditeyi görmüyorsan, piyasadaki likidite sensin; stopunu bariz eşit tepelerin/diplerin biraz gerisine konumla.',
      q1: {
        question: 'Kurumsal oyuncular neden belirgin destek altlarındaki stop havuzlarını hedefler?',
        options: [
          'Büyük hacimli alış emirlerini karşılayacak yoğun satış likiditesi orada biriktiği için',
          'Grafik estetiği için',
          'Borsa komisyonunu artırmak için',
        ],
        correctIndex: 0,
        explanation: 'Tetiklenen LONG stopları piyasa satışına dönüşür; kurumsallar bu satışları toplu alım fırsatı olarak kullanır.',
      },
      q2: {
        question: 'Liquidity Sweep (Likidite Süpürmesi) nasıl tanınır?',
        options: [
          'Eski dip/tepe fitille süpürülüp mumun tekrar seviyenin içinde güçlü kapanmasıyla',
          'Fiyatın sabit durmasıyla',
          'Hacmin tamamen kaybolmasıyla',
        ],
        correctIndex: 0,
        explanation: 'Hızlı süpürme ve sert geri dönüş, stop avının tamamlandığını gösterir.',
      },
    },
    {
      title: 'Order Block (Emir Bloğu) Tespiti',
      subtitle: 'Kurumsal ayak izini grafikte işaretlemek',
      concept:
        'Order Block, sert bir yapı kırılımı (BOS) başlatan güçlü yükselişten hemen önceki son zıt renkli (kırmızı) mumdur. Kurumsal oyuncular burada dolmayan emirlerini tamamlamak için fiyat bölgeye döndüğünde yeniden tepki verir.',
      practice:
        'Her zıt mum Order Block değildir; mutlaka arkasından dengesizlik (FVG) ve yapı kırılımı üretmiş olmalıdır.',
      rule: 'Yalnızca taze (daha önce test edilmemiş) ve yapı kıran Order Block bölgelerine işlem planla.',
      q1: {
        question: 'Boğa Order Block (Bullish OB) nasıl tanımlanır?',
        options: [
          'Yapı kırılımı getiren sert yükselişten önceki son düşüş mumu',
          'Herhangi bir yeşil mum',
          'En küçük Doji',
        ],
        correctIndex: 0,
        explanation: 'Kurumsal birikimin son aşaması olan o mum, fiyat geri döndüğünde güçlü talep bölgesi olur.',
      },
      q2: {
        question: 'Bir Order Block’un kalitesini belirleyen en önemli kriter nedir?',
        options: [
          'Arkasından sert momentum ve BOS (yapı kırılımı) üretmiş olması',
          'Renginin açık olması',
          '1 dakikalıkta çok sık görülmesi',
        ],
        correctIndex: 0,
        explanation: 'Yapı kıramayan bölgeler kurumsal güç barındırmaz.',
      },
    },
    {
      title: 'Fair Value Gap (FVG) — Fiyat Dengesizliği',
      subtitle: 'Üç mumluk verimsiz boşlukların mıknatıs etkisi',
      concept:
        'Fiyat tek yöne o kadar hızlı hareket eder ki 1. mumun fitili ile 3. mumun fitili arasında boşluk kalır. Bu "Adil Değer Boşluğu" (FVG) piyasa verimsizliğidir ve fiyat çoğu zaman burayı doldurmaya geri döner.',
      practice:
        'Bir Order Block’un hemen önünde FVG bulunması, fiyatın o bölgeye çekilip tepki verme olasılığını zirveye taşır.',
      rule: 'FVG’ler fiyat için mıknatıs gibidir; kâr hedeflerinde ve geri çekilme girişlerinde harika referanstır.',
      q1: {
        question: 'Fair Value Gap (FVG) kaç mumluk bir yapıda tespit edilir?',
        options: ['3 ardışık mum (1. ve 3. mum fitilleri arası boşluk)', 'Tek mum', '10 mum'],
        correctIndex: 0,
        explanation: 'Ortadaki hızlı itki mumunun bıraktığı örtüşmeyen aralık FVG’yi oluşturur.',
      },
      q2: {
        question: 'Piyasa FVG bölgelerine neden sık sık geri döner?',
        options: [
          'Hızlı hareket sırasında eşleşemeyen karşı emirleri dengelemek için',
          'Borsa yazılım hatasından',
          'Sadece hafta sonları',
        ],
        correctIndex: 0,
        explanation: 'Piyasalar doğal olarak verimsiz fiyat dengesizliklerini doldurma eğilimindedir.',
      },
    },
    {
      title: 'Premium ve Discount (Pahalı vs İskontolu Bölge)',
      subtitle: 'Aralığın %50 dengesine göre doğru yerden almak',
      concept:
        'Bir salınım dalgasının dip ve tepesini %0–%100 ölçtüğünde %50’nin üstü "Premium" (pahalı), altı "Discount" (iskontolu) alandır. Kurumsallar iskontolu bölgede LONG, pahalı bölgede SHORT arar.',
      practice:
        'Yükseliş trendinde %50 üstünden kovalamak yerine fiyatın %50 altına (Discount) inmesini beklemek R:R oranını katlar.',
      rule: 'Premium bölgede alma, Discount bölgede satma.',
      q1: {
        question: 'SMC yaklaşımında LONG pozisyonlar ideal olarak hangi bölgede aranır?',
        options: ['Discount (%50 denge çizgisinin altı)', 'En tepe Premium (%95)', 'Fark etmez'],
        correctIndex: 0,
        explanation: 'İskontolu alım, düşük stop mesafesi ve yüksek hedef kârı sağlar.',
      },
      q2: {
        question: 'Bir aralığın %50 orta noktasına ne ad verilir?',
        options: ['Equilibrium (Denge Fiyatı)', 'Likidasyon', 'Spread'],
        correctIndex: 0,
        explanation: 'Equilibrium piyasanın adil denge eksenidir.',
      },
    },
    {
      title: 'Inducement (Tuzak Çekim) Mekanizması',
      subtitle: 'Erken giren sabırsız traderları elemek',
      concept:
        'Ana Order Block’un hemen önünde cazip görünen ilk küçük destek/direnç genellikle bir tuzaktır (Inducement). Fiyat önce burayı kırıp erken girenleri stoplar, ardından asıl alt bölgeden döner.',
      practice:
        'Bir yapıda ilk gördüğün bariz bölge yerine, onun altındaki süpürülmüş likidite + FVG destekli ana bloğu bekle.',
      rule: 'Likidite alınmadan (Inducement süpürülmeden) gelen tepkilere temkinli yaklaş.',
      q1: {
        question: 'Inducement (tuzak) bölgesinin piyasadaki işlevi nedir?',
        options: [
          'Sabırsız erken alıcıları içeri çekip stoplarını ana bölge öncesi likiditeye çevirmek',
          'Ücretsiz komisyon vermek',
          'Trendi durdurmak',
        ],
        correctIndex: 0,
        explanation: 'Tuzak bölgeler ana kurumsal emir bloğu için yakıt (likidite) toplar.',
      },
      q2: {
        question: 'Inducement tuzağından nasıl korunursun?',
        options: [
          'İlk bariz desteğin süpürülmesini ve alt zaman diliminde dönüş teyidini bekleyerek',
          'Stop kullanmayarak',
          'Kaldıracı artırarak',
        ],
        correctIndex: 0,
        explanation: 'Sabırla süpürme sonrası teyit beklemek tuzakları kazanca çevirir.',
      },
    },
    {
      title: 'Breaker Block ve Mitigation Block',
      subtitle: 'Başarısız olmuş emir bloklarının yeni gücü',
      concept:
        'Güçlü bir Boğa Order Block aşağı doğru sertçe kırıldığında, orada terste kalan alıcılar fiyat tekrar o seviyeye döndüğünde başa baş çıkmak için satış yapar; böylece eski destek güçlü bir dirence (Breaker Block) dönüşür.',
      practice:
        'Kırılmış bir Order Block’un retesti, özellikle trend dönüşlerinde çok yüksek isabetli giriş verir.',
      rule: 'Tutmayan talep bölgesi, dönüşte güçlü arz bölgesine evrilir.',
      q1: {
        question: 'Breaker Block nasıl oluşur?',
        options: [
          'Bir Order Block’un sertçe kırılıp ters yönde yeni destek/direnç görevi görmesiyle',
          'Fiyatın hiç oynamamasıyla',
          'Sadece altın grafiklerinde',
        ],
        correctIndex: 0,
        explanation: 'Başarısız olan kurumsal bloklar ters yönde çok güçlü retest noktaları üretir.',
      },
      q2: {
        question: 'Breaker Block üzerinde fiyat tepki verdiğinde ne beklenir?',
        options: ['Yeni kırılım yönünde trend devamı', 'Anında eski trende dönüş', 'Hacim sıfırlanması'],
        correctIndex: 0,
        explanation: 'Terste kalan pozisyonların kapanması yeni yönü ivmelendirir.',
      },
    },
    {
      title: 'Killzone Saatleri: Londra ve New York Açılışları',
      subtitle: 'Kurumsal hacmin zirve yaptığı pencere',
      concept:
        'Küresel piyasalarda günün en yüksek hacmi ve en net yön hareketleri Londra açılışı (TSİ 10:00-13:00) ve New York açılışı (TSİ 15:30-18:30) saatlerinde oluşur. Asya seansı genellikle aralık (range) oluşturur.',
      practice:
        'Asya seansının tepe ve dip seviyeleri, Londra/NY açılışında sık sık likidite hedefi olarak süpürülür.',
      rule: 'Ölü saatlerde yatay testerede komisyon yakma; yüksek hacimli seans açılışlarına odaklan.',
      q1: {
        question: 'Küresel Forex, ABD hisse ve kriptoda en yüksek likidite çakışması ne zaman yaşanır?',
        options: ['Londra ve New York seanslarının çakıştığı öğleden sonra saatlerinde', 'Pazar sabahı 05:00', 'Gece yarısı'],
        correctIndex: 0,
        explanation: 'Avrupa ve ABD kurumsal masaları aynı anda açıkken en derin likidite ve net trendler oluşur.',
      },
      q2: {
        question: 'Asya seansının dar yatay aralığı Londra açılışında sıkça nasıl kullanılır?',
        options: [
          'Asya tepesi veya dibi süpürülerek günün ana yönü başlatılır',
          'Tamamen unutulur',
          'Borsalar kapanır',
        ],
        correctIndex: 0,
        explanation: 'Asya aralığının uçlarındaki stoplar Londra açılışında sıklıkla likidite olarak alınır.',
      },
    },
    {
      title: 'Wyckoff Birikim ve Dağıtım Şeması (Spring & UTAD)',
      subtitle: '100 yıllık kurumsal döngü haritası',
      concept:
        'Richard Wyckoff’un modeli kurumsal operatörlerin dipte son bir korkutma kırılımı ("Spring") ile küçük yatırımcıyı döküp yükselişi başlattığını, tepede ise son bir sahte yükselişle ("UTAD") malı dağıttığını gösterir.',
      practice:
        'Uzun yatay bir dip döneminin ardından gelen ani sahte kırılım ve hızlı geri dönüş (Spring) büyük boğa döngüsünün en güçlü habercisidir.',
      rule: 'Yatay bandın altındaki sahte kırılım hacimle geri alınıyorsa panikle satma, Spring olasılığını incele.',
      q1: {
        question: 'Wyckoff birikim modelinde "Spring" hareketi neyi amaçlar?',
        options: [
          'Son kalan korkak satıcıları döküp stopları toplayarak yükselişi başlatmayı',
          'Fiyatı sıfırlamayı',
          'Temettü ödemeyi',
        ],
        correctIndex: 0,
        explanation: 'Spring, dip desteğin hemen altına sarkıp hızla toparlanan klasik ayı tuzağıdır.',
      },
      q2: {
        question: 'Wyckoff dağıtım tepesindeki sahte yukarı kırılıma ne ad verilir?',
        options: ['UTAD (Upthrust After Distribution)', 'Spring', 'Golden Cross'],
        correctIndex: 0,
        explanation: 'UTAD, tepede FOMO alıcılarına mal devredip düşüşü başlatan boğa tuzağıdır.',
      },
    },
    {
      title: 'Seviye 6 Bitirme: A+ Kurumsal Kurulum Kontrol Listesi',
      subtitle: 'Yön + Likidite Süpürme + FVG/OB + CHoCH',
      concept:
        'En yüksek kaliteli SMC işlemi 4 adımı eksiksiz taşır: 1) Üst zaman dilimi yönü, 2) Belirgin likidite havuzunun süpürülmesi, 3) Alt periyotta CHoCH dönüşü, 4) FVG/Order Block’tan Discount/Premium giriş.',
      practice:
        'Haftada 50 rastgele işlem açmak yerine bu 4 şartı sağlayan 3 tane A+ kurulumu beklemek seni kârlı %5’lik gruba taşır.',
      rule: 'İşlem sayısını değil, işlem kalitesini artır.',
      q1: {
        question: 'A+ kalitede bir kurumsal işlem için en kritik sıralama hangisidir?',
        options: [
          'Likidite süpürmesi -> Yapı kırılımı (CHoCH) -> FVG/OB bölgesinden giriş',
          'Rastgele haber -> 125x giriş -> Dua etme',
          'Sadece tek yeşil mum',
        ],
        correctIndex: 0,
        explanation: 'Süpürme + yapı onayı + verimsiz bölge girişi kurumsal metodolojinin çekirdeğidir.',
      },
      q2: {
        question: 'Kurulum şartlarından sadece 1’i tutuyorsa profesyonel broker ne yapar?',
        options: ['İşlemi pas geçer ve nakitte bekler', 'Kaldıracı iki katına çıkarır', 'Yine de girer'],
        correctIndex: 0,
        explanation: 'İşlem açmamak da kârlı bir pozisyondur; sabır sermayeyi korur.',
      },
    },
  ],
  track_07: [
    {
      title: 'Kaldıraç (1x–125x) Matematiği Gerçekte Nedir?',
      subtitle: 'Kaldıraç kârı değil, pozisyon büyüklüğü ve tasfiye hızını büyütür',
      concept:
        '10.000 ₺ teminatla 10x kaldıraç açtığında 100.000 ₺ büyüklüğünde pozisyon yönetirsin. Fiyat lehine %10 giderse teminatın %100 artar; aleyhine yaklaşık %9–9,5 giderse tüm teminatın likide olur.',
      practice:
        '100x kaldıraçta fiyatın sadece %0,85 ters hareketi hesabın o pozisyondaki tüm marjinini sıfırlar; normal piyasa nefes alması bile tasfiyeye yeter.',
      rule: 'Yüksek kaldıraç ustalık göstergesi değildir; profesyonel fonlar nadiren 3x–10x efektif kaldıraç üstüne çıkar.',
      q1: {
        question: '20.000 ₺ teminatla 25x kaldıraç açıldığında toplam pozisyon hacmi (Notional) ne olur?',
        options: ['50.000 ₺', '500.000 ₺', '250.000 ₺'],
        correctIndex: 1,
        explanation: 'Pozisyon Hacmi = Teminat × Kaldıraç = 20.000 × 25 = 500.000 ₺.',
      },
      q2: {
        question: '100x kaldıraçlı bir LONG pozisyonda fiyat yaklaşık yüzde kaç düşerse likidasyon gerçekleşir?',
        options: ['%50', '%10', 'Yaklaşık %0,8 – %1 arası (bakım marjini dahil)'],
        correctIndex: 2,
        explanation: '100x’te %1’lik ters hareket ve bakım marjini teminatın tamamını eritir.',
      },
    },
    {
      title: 'İzole (Isolated) vs Çapraz (Cross) Marjin',
      subtitle: 'Riski kafeslemek mi, tüm kasayı paylaşmak mı?',
      concept:
        'İzole marjinde pozisyona ayırdığın teminat ayrı bir kasada tutulur; likide olsan bile sadece o pozisyona koyduğun tutarı kaybedersin. Çapraz marjinde ise tüm kasa bakiyen pozisyonu hayatta tutmak için teminat olarak kullanılır.',
      practice:
        'Yeni başlayanlar ve yüksek kaldıraç deneyenler için İzole Marjin zorunlu bir güvenlik duvarıdır; aksi halde tek kötü işlem tüm kasayı sıfırlayabilir.',
      rule: 'Net bir hedge stratejin yoksa varsayılan olarak daima İzole Marjin kullan.',
      q1: {
        question: '500.000 ₺ kasan varken 25.000 ₺ İzole Marjinle açtığın pozisyon likide olursa kasan ne olur?',
        options: [
          'Tüm 500.000 ₺ sıfırlanır',
          'Sadece ayrılan 25.000 ₺ (ve komisyon) kaybedilir, kalan kasa korunur',
          'Borsa 25.000 ₺ iade eder',
        ],
        correctIndex: 1,
        explanation: 'İzole marjin kaybı sadece o pozisyona tahsis edilen teminatla sınırlar.',
      },
      q2: {
        question: 'Çapraz (Cross) marjinin en büyük tehlikesi nedir?',
        options: [
          'Stop-loss kullanılmazsa tek bir ters pozisyonun tüm cüzdan bakiyesini eritebilmesi',
          'Kaldıraç açılamaması',
          'Kârın sınırlı olması',
        ],
        correctIndex: 0,
        explanation: 'Çapraz modda likidasyon mesafesi uzar ama kontrolsüz ters trendde tüm hesap riske girer.',
      },
    },
    {
      title: 'Bakım Marjini (MMR) ve Likidasyon Formülü',
      subtitle: 'Neden 10x’te %10 değil %9,5’te tasfiye olunur?',
      concept:
        'Borsalar pozisyonu iflas fiyatına düşmeden güvenle kapatabilmek için "Bakım Marjini Oranı" (MMR — genelde %0,4 ila %2) uygular. Teminatın MMR eşiğine indiğinde tasfiye motoru devreye girer.',
      practice:
        'Terminaldeki "125x Risk Hesaplayıcı" sekmesinde MMR kademelerinin likidasyon fiyatını nasıl öne çektiğini canlı simüle edebilirsin.',
      rule: 'Kaldıraç yükseldikçe MMR oranı da büyür ve hata payın katlanarak daralır.',
      q1: {
        question: 'Bakım Marjini (Maintenance Margin) ne işe yarar?',
        options: [
          'Pozisyonu açık tutmak için gereken minimum teminat eşiğidir; altına inilirse likidasyon olur',
          'Kâr bonusu oranıdır',
          'Yıllık vergi oranıdır',
        ],
        correctIndex: 0,
        explanation: 'Öz sermaye bakım marjini seviyesine gerilediğinde borsa negatif bakiyeyi önlemek için pozisyonu tasfiye eder.',
      },
      q2: {
        question: '20x İzole LONG pozisyonda likidasyon neden tam -%5’te değil, yaklaşık -%4,5’te gerçekleşir?',
        options: [
          'Bakım marjini (MMR) ve kapanış ücret tamponu nedeniyle',
          'Grafik gecikmesinden',
          'Sadece tesadüftür',
        ],
        correctIndex: 0,
        explanation: 'MMR payı düşüldüğü için gerçek likidasyon mesafesi 1/Kaldıraç oranından daima biraz daha yakındır.',
      },
    },
    {
      title: 'Fonlama Oranı (Funding Rate) Mekaniği',
      subtitle: 'Her 8 saatte kim kime ödeme yapar?',
      concept:
        'Sürekli (Perpetual) vadeli kontratların son kullanma tarihi olmadığı için fiyatın spottan kopmaması adına 8 saatte bir Funding Rate uygulanır. Oran pozitifse LONG’lar SHORT’lara, negatifse SHORT’lar LONG’lara öder.',
      practice:
        'Funding oranı aşırı pozitif (+%0,10 üstü) olduğunda herkes kaldıraçlı LONG yığmıştır; bu durum sık sık ani aşağı yönlü "Long Squeeze" tasfiyesi tetikler.',
      rule: 'Uzun süre taşıyacağın vadeli pozisyonlarda fonlama maliyetini mutlaka hesaba kat.',
      q1: {
        question: 'Funding Rate pozitif (+%0,05) olduğunda ödeme yönü nasıldır?',
        options: [
          'LONG sahipleri SHORT sahiplerine ödeme yapar',
          'SHORT sahipleri LONG sahiplerine ödeme yapar',
          'Borsa herkese para dağıtır',
        ],
        correctIndex: 0,
        explanation: 'Pozitif fonlama vadeli fiyatın spottan yüksek olduğunu gösterir; denge için LONG’lar SHORT’lara öder.',
      },
      q2: {
        question: 'Aşırı yüksek pozitif Funding Rate neyin uyarısı olabilir?',
        options: [
          'Aşırı kalabalık LONG yığılması ve ani Long Squeeze düşüş riski',
          'Piyasanın kapandığının',
          'Sıfır volatilitenin',
        ],
        correctIndex: 0,
        explanation: 'Herkes aynı yöne kaldıraç yığdığında küçük bir geri çekilme zincirleme tasfiye başlatır.',
      },
    },
    {
      title: 'ROE % vs Fiyat Değişim % Farkı',
      subtitle: 'Ekran görüntüsü yanılsamasını aşmak',
      concept:
        '50x kaldıraçta fiyat sadece %2 yükselirse ekranında "+%100 ROE" görünür. Oysa gerçek varlık hareketi yalnızca %2’dir ve aynı ölçüde ters %2 hareket seni likide eder.',
      practice:
        'Kâr hedeflerini "ROE %500 olsun" diyerek değil, grafik üzerindeki gerçek teknik direnç/destek fiyatına göre belirle.',
      rule: 'ROE kaldıraçla çarpılmış öz sermaye getirisidir; stratejini ROE’ye değil fiyat yapısına kur.',
      q1: {
        question: '20x LONG pozisyonda varlık fiyatı %3 artarsa brüt ROE yaklaşık kaç olur?',
        options: ['%3', '%23', '%60'],
        correctIndex: 2,
        explanation: 'ROE ≈ Fiyat Değişim % × Kaldıraç = %3 × 20 = %60.',
      },
      q2: {
        question: 'Take-Profit ve Stop-Loss hangi referansa göre konulmalıdır?',
        options: [
          'Grafikteki gerçek teknik destek/direnç ve piyasa yapısına göre',
          'Sadece yuvarlak %100 ROE sayısına göre',
          'Rastgele',
        ],
        correctIndex: 0,
        explanation: 'Piyasa senin kaldıraç oranını bilmez, yalnızca teknik fiyat seviyelerine tepki verir.',
      },
    },
    {
      title: 'Short Squeeze ve Long Squeeze (Zincirleme Tasfiye)',
      subtitle: 'Tasfiye dalgalarını fırsat olarak okumak',
      concept:
        'Fiyat hızla yükselirken likide olan SHORT pozisyonlar zorunlu piyasa ALIM emrine dönüşür ve fiyatı roket gibi daha da yukarı fırlatır (Short Squeeze). Tersi düşüşte Long Squeeze yaratır.',
      practice:
        'Uygulamamızdaki canlı Balina & Likidasyon bildirimleri büyük tasfiye dalgalarını anlık haber verir.',
      rule: 'Devasa bir tasfiye mumu bittiğinde piyasa genellikle yakıtını tüketip kısa vadeli dengeye döner.',
      q1: {
        question: 'Short Squeeze sırasında fiyatı agresifçe yukarı iten mekanizma nedir?',
        options: [
          'Likide olan ve stop olan SHORT pozisyonların zorunlu piyasa ALIM emrine dönüşmesi',
          'Borsanın fiyatı elle yükseltmesi',
          'Spot satışların artması',
        ],
        correctIndex: 0,
        explanation: 'SHORT kapatmak alım yapmak demektir; zincirleme tasfiyeler dikey yükseliş mumları üretir.',
      },
      q2: {
        question: 'Aşırı negatif fonlama ve direnç kırılımı birleşirse ne riski doğar?',
        options: ['Short Squeeze', 'Yatay kapanış', 'Komisyon sıfırlanması'],
        correctIndex: 0,
        explanation: 'Kalabalık SHORT pozisyonlar direnç kırılınca panikle kapanır ve sert yukarı sıkışma oluşur.',
      },
    },
    {
      title: 'Hedge (Korunma) Stratejisi: Spot + 1x Short',
      subtitle: 'Düşüşlerde varlığını satmadan değerini kilitlemek',
      concept:
        'Elinde 1 BTC spot varken düşüş bekliyorsan ama vergi/staking/strateji gereği satmak istemiyorsan, vadeli piyasada 1 BTC büyüklüğünde 1x SHORT açarak dolar değerini sabitleyebilirsin (Delta-Neutral Hedge).',
      practice:
        'Pozitif fonlama dönemlerinde Spot Al + 1x Vadeli Short (Cash & Carry) stratejisi yön riski olmadan fonlama geliri toplamak için kurumsallarca kullanılır.',
      rule: 'Vadeli piyasa kumar aracı değil, doğru kullanıldığında mükemmel bir sigorta (hedge) aracıdır.',
      q1: {
        question: 'Elindeki spot varlıkla eşit büyüklükte 1x SHORT açtığında net fiyat riskin ne olur?',
        options: ['İkiye katlanır', 'Neredeyse sıfırlanır (Delta-Nötr)', '125x olur'],
        correctIndex: 1,
        explanation: 'Spottaki düşüş kaybı, 1x SHORT pozisyondaki kâr ile birebir dengelenir.',
      },
      q2: {
        question: 'Hedge stratejisinin temel amacı nedir?',
        options: [
          'Mevcut portföyü piyasa düşüşlerine karşı sigortalamak',
          'En yüksek likidasyon riskini almak',
          'Hacmi gizlemek',
        ],
        correctIndex: 0,
        explanation: 'Hedge, sermayeyi belirsiz makro veya teknik dönemlerde koruma altına alır.',
      },
    },
    {
      title: 'Kısmi Kâr Alma (%50 Kapat) ve Kademeli Çıkış',
      subtitle: 'Psikolojiyi rahatlatan kurumsal çıkış modeli',
      concept:
        'Hedefe yaklaşıldığında pozisyonun %50’sini kapatıp kârı cebe almak, kalan %50’nin stopunu girişe çekmek hem psikolojik stresi bitirir hem de trend devam ederse büyük ralliden pay almanı sağlar.',
      practice:
        'Terminalimizdeki Açık Pozisyonlar panelinde her pozisyonun yanında bulunan "%50" butonu tam olarak bu kurumsal hamleyi tek tıkla uygular.',
      rule: 'Hiç kimse tam zirvede çıkamaz; kademeli kâr almak seni açgözlülükten kurtarır.',
      q1: {
        question: 'İlk hedefte pozisyonun %50’sini kapatıp kalanına Break-Even stop koymanın sonucu nedir?',
        options: [
          'İşlem artık kesin kârla garantilenmiş olur (risksiz koşucu)',
          'Kalan kısım anında likide olur',
          'Zarar büyür',
        ],
        correctIndex: 0,
        explanation: 'İlk yarı kârı cebine girdi, ikinci yarı ise en kötü senaryoda başa baş kapanır.',
      },
      q2: {
        question: 'Neden tüm pozisyonu tek fiyatta kapatmak yerine 2-3 hedef (TP1, TP2, TP3) belirlenir?',
        options: [
          'Hem kârı garantiye almak hem de trend uzarsa maksimum verim almak için',
          'Daha fazla komisyon ödemek için',
          'Borsa zorunlu kıldığı için',
        ],
        correctIndex: 0,
        explanation: 'Kademeli kâr alma belirsiz piyasalarda en dengeli getiri eğrisini üretir.',
      },
    },
    {
      title: 'Vadeli Komisyon ve Kaldıraç Maliyeti Gerçeği',
      subtitle: 'Komisyon teminattan değil, toplam hacimden alınır!',
      concept:
        'En çok unutulan matematik şudur: Komisyon yatırdığın 10.000 ₺ teminattan değil, 50x açtığın 500.000 ₺’lik toplam hacimden kesilir. 50x’te giriş-çıkış %0,1 toplam komisyon, teminatının tam %5’ine eşittir!',
      practice:
        '100x açıp hemen kapatırsan fiyat hiç kıpırdamasa bile teminatının yaklaşık %10’unu sadece giriş-çıkış komisyonuna ödersin.',
      rule: 'Yüksek kaldıraçlı sık al-sat, kârın büyük kısmını komisyona devreder.',
      q1: {
        question: 'Vadeli işlemlerde alım-satım komisyonu hangi tutar üzerinden hesaplanır?',
        options: [
          'Yalnızca yatırılan teminat üzerinden',
          'Toplam kaldıraçlı pozisyon hacmi (Teminat × Kaldıraç) üzerinden',
          'Sadece kâr üzerinden',
        ],
        correctIndex: 1,
        explanation: 'Borsalar komisyonu her zaman açılan toplam kontrat büyüklüğü (Notional) üzerinden tahsil eder.',
      },
      q2: {
        question: '50x kaldıraçlı bir işlemde %0,05 giriş + %0,05 çıkış komisyonu, teminatının yüzde kaçını götürür?',
        options: ['%0,1', '%5', '%0,5'],
        correctIndex: 1,
        explanation: '%0,10 × 50x kaldıraç = teminatın %5’i komisyon maliyetine gider.',
      },
    },
    {
      title: 'Seviye 7 Bitirme: Likidasyon Sıfırlama Protokolü',
      subtitle: 'Hiçbir zaman likide olmayan traderların 4 altın kuralı',
      concept:
        'Profesyonel bir vadeli trader hayatında likidasyon motorunu neredeyse hiç çalıştırmaz; çünkü her pozisyonda stop-loss likidasyondan çok önce devreye girer ve tek işlem riski kasanın %1–%2’sini aşmaz.',
      practice:
        'İşlem açmadan önce "125x Risk Hesaplayıcı" aracımızla likidasyon mesafeni ve R:R oranını her zaman doğrula.',
      rule: 'Likidasyon bir kader değil, stop-loss koymamanın matematiksel sonucudur.',
      q1: {
        question: 'Likidasyon riskini pratikte sıfırlamanın en kesin yolu nedir?',
        options: [
          'Her işlemde likidasyon fiyatından çok daha yakın bir Stop-Loss kullanmak ve makul kaldıraç seçmek',
          'Sürekli çapraz marjinle para eklemek',
          '125x açıp ekranı kapatmak',
        ],
        correctIndex: 0,
        explanation: 'Disiplinli stop-loss, fiyat likidasyona yaklaşmadan kaybı küçük ve kontrollü tutar.',
      },
      q2: {
        question: 'Pozisyon zarardayken likidasyon fiyatını uzaklaştırmak için sürekli ekstra marjin eklemenin riski nedir?',
        options: [
          'Küçük bir hatayı tüm hesabı batıran dev bir felakete çevirmesi',
          'Zararı otomatik kâra döndürmesi',
          'Hiçbir riski olmaması',
        ],
        correctIndex: 0,
        explanation: 'Yanlış teze para eklemek (martingale) trend uzadığında tüm sermayeyi yok eder.',
      },
    },
  ],
  track_08: [
    {
      title: '%1 – %2 Sermaye Risk Kuralı',
      subtitle: '20 kez üst üste yanılabilme özgürlüğü',
      concept:
        'Bir işlemde stop olduğunda toplam kasanın en fazla %1 ila %2’sini kaybetmelisin. 500.000 ₺ kasada işlem başı maksimum risk 5.000–10.000 ₺ olmalıdır. Böylece 10 kötü işlemde bile kasanın %85’inden fazlası sapasağlam kalır.',
      practice:
        'Risk tutarını sabitlediğinde duygusal panik kaybolur ve stratejini objektif uygulayabilirsin.',
      rule: 'Önce "Ne kadar kazanırım?" değil, "Yanılırsam maksimum kaç TL kaybederim?" sorusunu hesapla.',
      q1: {
        question: '500.000 ₺ kasada %1 risk kuralıyla tek bir işlemde izin verilen maksimum zarar kaç TL’dir?',
        options: ['50.000 ₺', '5.000 ₺', '100.000 ₺'],
        correctIndex: 1,
        explanation: '500.000 ₺ × %1 = 5.000 ₺ maksimum stop-loss zararı.',
      },
      q2: {
        question: 'Her işlemde kasanın %25’ini riske atarsan sadece 4 ardışık kayıpta ne olur?',
        options: ['Kasanın büyük kısmı erir ve psikoloji tamamen çöker', 'Kâra geçersin', 'Hiçbir şey olmaz'],
        correctIndex: 0,
        explanation: 'Aşırı risk alma, tamamen normal istatistiksel kayıp serilerinde hesabı bitirir.',
      },
    },
    {
      title: 'Pozisyon Boyutlandırma (Position Sizing) Formülü',
      subtitle: 'Stop mesafesine göre doğru lot/adet hesabı',
      concept:
        'Doğru pozisyon büyüklüğü şu formülle bulunur: Pozisyon Büyüklüğü = İzin Verilen Risk (₺) / Stop Mesafesi (%). Stopun %2 uzaktaysa ve 5.000 ₺ risk alıyorsan toplam pozisyon hacmin 250.000 ₺ olmalıdır.',
      practice:
        'Stop mesafesi %4’e çıkarsa aynı 5.000 ₺ riski korumak için pozisyon hacmini yarıya (125.000 ₺) indirmelisin.',
      rule: 'Pozisyon büyüklüğünü keyfine göre değil, stop mesafene göre matematiksel belirle.',
      q1: {
        question: '10.000 ₺ risk bütçen ve %2 stop-loss mesafen varsa toplam pozisyon hacmin ne olmalıdır?',
        options: ['500.000 ₺', '20.000 ₺', '1.000.000 ₺'],
        correctIndex: 0,
        explanation: '10.000 / 0,02 = 500.000 ₺ pozisyon hacmi (%2 düşüşte tam 10.000 ₺ zarar).',
      },
      q2: {
        question: 'Aynı risk bütçesiyle stop mesafesini 2 kat genişletirsen pozisyon hacmini ne yapmalısın?',
        options: ['Yarıya düşürmelisin', '2 katına çıkarmalısın', 'Değiştirmemelisin'],
        correctIndex: 0,
        explanation: 'Geniş stop = küçük pozisyon, dar stop = daha büyük pozisyon; böylece TL riskin daima sabit kalır.',
      },
    },
    {
      title: 'Risk / Ödül Oranı (R:R) ve Kazanma Oranı Dengesi',
      subtitle: '%40 başarı oranıyla nasıl servet yapılır?',
      concept:
        '1:3 Risk/Ödül (1 birim riske 3 birim kâr) ile çalışan bir sistem, işlemlerin sadece %40’ını kazansa bile 10 işlemde +6R net kâr üretir. Buna karşın 3:1 (büyük risk, küçük kâr) çalışan sistem %70 kazansa bile uzun vadede kaybeder.',
      practice:
        'İşleme girmeden önce hedef mesafesini stop mesafesine böl; oran 1:2’nin altındaysa o fırsatı pas geç.',
      rule: 'Haklı çıkmak değil, haklı çıktığında büyük kazanıp yanıldığında küçük kaybetmek zengin eder.',
      q1: {
        question: '1:3 Risk/Ödül oranında 10 işlemin 4’ünü kazanır, 6’sını kaybedersen net sonuç nedir?',
        options: ['+6R net kâr (12R kazanç - 6R kayıp)', '-2R zarar', '0 başa baş'],
        correctIndex: 0,
        explanation: '4 × 3R = +12R kazanç; 6 × 1R = -6R kayıp; net +6R kâr!',
      },
      q2: {
        question: 'Profesyonel traderlar için minimum kabul edilebilir R:R eşiği genellikle kaçtır?',
        options: ['1:0.2', 'En az 1:2', 'Önemli değildir'],
        correctIndex: 1,
        explanation: 'En az 1:2 oranı, %50’nin altındaki kazanma oranlarında bile pozitif beklenti üretir.',
      },
    },
    {
      title: 'Pozitif Beklenti (Expectancy) ve Profit Factor',
      subtitle: 'Stratejinin gerçekten para kazandırıp kazandırmadığını ölçmek',
      concept:
        'Beklenti = (Kazanma % × Ort. Kazanç) − (Kaybetme % × Ort. Kayıp). Profit Factor = Toplam Brüt Kâr / Toplam Brüt Zarar. Profit Factor 1,5’in üzerindeyse stratejin kurumsal kaliteye yaklaşmıştır.',
      practice:
        'Portföy & Raporlar modülümüzde kendi Win Rate, Profit Factor ve gerçekleşen K/Z verilerini canlı izleyebilirsin.',
      rule: 'Veriyle ölçülmeyen strateji geliştirilemez; en az 30 işlemlik istatistik biriktir.',
      q1: {
        question: 'Profit Factor (Kâr Faktörü) 1,0’ın altındaysa bu ne anlama gelir?',
        options: [
          'Strateji uzun vadede toplamda zarar üretmektedir',
          'Mükemmel kârlılık vardır',
          'Komisyon sıfırdır',
        ],
        correctIndex: 0,
        explanation: 'Toplam kazanç toplam kayıptan küçükse Profit Factor 1’in altında kalır.',
      },
      q2: {
        question: 'İki stratejiden hangisi daha sürdürülebilirdir?',
        options: [
          'Pozitif beklentisi ve 1,8 Profit Factor’ü olan disiplinli strateji',
          'Tek işlemde şansla %500 yapan plansız sistem',
          'Hiç stop koymayan strateji',
        ],
        correctIndex: 0,
        explanation: 'Tekrarlanabilir pozitif beklenti uzun vadeli servetin tek bilimsel yoludur.',
      },
    },
    {
      title: 'Maksimum Drawdown (Zirveden Erime) Kontrolü',
      subtitle: 'Günlük ve haftalık kayıp limitleriyle kendini durdurmak',
      concept:
        'Kurumsal prop-firm’ler traderlarına günlük %3–%5, toplam %10 maksimum drawdown limiti koyar. Günlük kayıp limitine ulaşıldığında o gün ekran kapatılır; çünkü öfkeli zihin daha iyi karar vermez.',
      practice:
        'Kendi kendine günlük %3 kayıp kuralı koy: üst üste 3 stop olduğunda simülasyonda akademi veya grafik egzersizine geç.',
      rule: 'Kötü bir günü büyük bir felakete çevirmemek, iyi bir günden daha değerlidir.',
      q1: {
        question: 'Maksimum Drawdown neyi ifade eder?',
        options: [
          'Portföyün gördüğü en yüksek zirveden yaşadığı en büyük yüzdelik düşüşü',
          'En yüksek tek günlük kazancı',
          'Toplam işlem sayısını',
        ],
        correctIndex: 0,
        explanation: 'Drawdown, risk kontrolünün ve sermaye dayanıklılığının ana göstergesidir.',
      },
      q2: {
        question: 'Günlük zarar limitine ulaştığında yapılması gereken en profesyonel hareket nedir?',
        options: [
          'Zararı çıkarmak için kaldıracı 100x yapmak',
          'O gün için işlem alımını durdurup zihni sıfırlamak',
          'Tüm spot hisseleri satmak',
        ],
        correctIndex: 1,
        explanation: 'İntikam işlemi (revenge trading) hesapları yok eden en yaygın psikolojik tuzaktır.',
      },
    },
    {
      title: 'Korelasyon Riski: Gizli Aşırı Kaldıraç Tuzağı',
      subtitle: 'Aynı anda 5 altcoinde LONG açmak tek işlem demektir!',
      concept:
        'BTC, ETH, SOL, AVAX ve DOGE çoğu zaman %85–95 oranında aynı yönde hareket eder. Her birinde %2 risk alarak aynı anda 5 LONG açarsan aslında tek bir Bitcoin düşüşünde %10 risk almış olursun.',
      practice:
        'Toplam açık eş-yönlü riskini (korelasyonlu kripto pozisyonları toplamı) kasanın %4–%5’i ile sınırla.',
      rule: 'Yüksek korelasyonlu varlıklardaki eş zamanlı işlemler çeşitlendirme değil, gizli kaldıraçtır.',
      q1: {
        question: 'Aynı anda BTC, ETH, SOL ve AVAX’ta %2’şer riskle LONG açtığında gerçek toplam piyasa riskin nedir?',
        options: ['Sadece %2', 'Yüksek korelasyon nedeniyle yaklaşık %8', '%0'],
        correctIndex: 1,
        explanation: 'Bitcoin sert düştüğünde tüm altcoinler birlikte düşer ve 4 stop aynı dakikada çalışır.',
      },
      q2: {
        question: 'Korelasyon riskini düşürmek için hangi kombinasyon daha dengelidir?',
        options: [
          'Kripto + Altın + BIST sanayi hissesi + Nakit',
          '4 farklı meme coin',
          'Aynı sektörden 5 banka hissesi',
        ],
        correctIndex: 0,
        explanation: 'Farklı varlık sınıfları farklı makro dinamiklere tepki verir.',
      },
    },
    {
      title: 'Kelly Kriteri ve Optimal Sermaye Tahsisi',
      subtitle: 'Matematiksel aşırı bahis sınırını bilmek',
      concept:
        'Kelly Kriteri, kazanma olasılığı ve R:R oranına göre teorik maksimum büyüme oranını verir. Ancak tam Kelly çok yüksek oynaklık ürettiği için kurumsal fonlar "Çeyrek Kelly" (%25) kullanarak güvenli büyür.',
      practice:
        'Avantajın ne kadar yüksek olursa olsun tek bir işlemde asla tüm sermayeni riske atmamalısın.',
      rule: 'Aşırı bahis pozitif beklentili bir stratejiyi bile iflasa sürükleyebilir.',
      q1: {
        question: 'Kurumsal fonlar neden Tam Kelly yerine Yarım veya Çeyrek Kelly kullanır?',
        options: [
          'Drawdown oynaklığını ciddi biçimde azaltıp sermayeyi korumak için',
          'Daha az kâr etmek istedikleri için',
          'Matematiksel hata olduğu için',
        ],
        correctIndex: 0,
        explanation: 'Kesirli Kelly, büyüme hızının çoğunu korurken düşüş stresini dramatik biçimde düşürür.',
      },
      q2: {
        question: 'Beklentisi negatif olan bir stratejide Kelly Kriteri kaç önerir?',
        options: ['0 (Hiç işlem açma)', '%50', '%100'],
        correctIndex: 0,
        explanation: 'Avantajın yoksa hiçbir pozisyon boyutlandırma formülü seni kâra geçiremez.',
      },
    },
    {
      title: 'Martingale Tuzağı vs Piramitleme (Pyramiding)',
      subtitle: 'Kaybedene değil, kazanana ekleme yapmak',
      concept:
        'Martingale (zarar ettikçe pozisyonu 2’ye katlama) kısa sürede küçük kârlar verir ama tek bir trendde tüm kasayı sıfırlar. Piramitleme ise kârdaki trend pozisyonuna stopu yukarı çekerek ekleme yapmaktır.',
      practice:
        'Trend lehine akarken ilk pozisyonun stopunu girişe çekip yeni kırılımda daha küçük ikinci dilim eklemek risksiz büyüme sağlar.',
      rule: 'Kaybeden pozisyonu besleme, kazanan pozisyonu büyüt.',
      q1: {
        question: 'Martingale stratejisinin ölümcül kusuru nedir?',
        options: [
          'Ardışık ters hareketlerde teminat ihtiyacının üstel büyüyüp hesabı tamamen sıfırlaması',
          'Çok yavaş çalışması',
          'Yalnızca spotta çalışması',
        ],
        correctIndex: 0,
        explanation: 'Sınırsız sermayen olmadığı sürece Martingale er ya da geç yıkıcı bir trende yakalanır.',
      },
      q2: {
        question: 'Piramitleme (Pyramiding) hangi durumda uygulanır?',
        options: [
          'Pozisyon kârda ve trend lehine devam ederken stopu kâra çekerek ekleme yapıldığında',
          'Pozisyon %80 zarardayken',
          'Likidasyon anında',
        ],
        correctIndex: 0,
        explanation: 'Piramitleme, önceki dilimin kârıyla yeni dilimin riskini finanse etme sanatıdır.',
      },
    },
    {
      title: 'Siyah Kuğu (Black Swan) ve Kuyruk Riski',
      subtitle: '10 yılda bir gelen şoklara karşı hayatta kalmak',
      concept:
        'Beklenmedik jeopolitik kriz, borsa iflası veya ani faiz şoku (Black Swan) normal olasılık modellerinin dışında dev hareketler yaratır. Kaldıraçsız rezerv ve hard stop-loss tek sigortadır.',
      practice:
        'Tüm varlığını tek bir vadeli cüzdanda çapraz marjinle bırakmak yerine ana sermayeni güvenli dağılımda tut.',
      rule: '100 gün boyunca günde %1 kazanıp 101. gün %100 kaybetmemek için kuyruk riskini daima hesaba kat.',
      q1: {
        question: 'Finansta "Siyah Kuğu (Black Swan)" olayı neyi tanımlar?',
        options: [
          'Öngörülmesi çok zor, nadir ama piyasada yıkıcı etki yaratan ani şok olayları',
          'Normal hafta sonu kapanışını',
          'Yıllık temettü gününü',
        ],
        correctIndex: 0,
        explanation: 'Siyah Kuğu olayları aşırı kaldıraçlı ve korumasız oyuncuları tek gecede sistem dışına iter.',
      },
      q2: {
        question: 'Kuyruk riskine karşı en etkili koruma hangisidir?',
        options: [
          'İzole marjin, sistem içi stop-loss ve çeşitlendirilmiş rezerv',
          '125x çapraz marjin',
          'Haberleri hiç takip etmemek',
        ],
        correctIndex: 0,
        explanation: 'Kayıp sınırlandırıldığında beklenmedik şoklar seni oyundan düşüremez.',
      },
    },
    {
      title: 'Seviye 8 Bitirme: Kişisel Risk Anayasası',
      subtitle: 'Asla ihlal edilmeyecek 5 demir kural',
      concept:
        'Her profesyonel traderın ekran kenarında asılı bir Risk Anayasası vardır: Maks işlem riski %1,5 · Maks günlük zarar %4 · Min R:R 1:2 · Her işlemde sistem içi SL · Kârda %50 realizasyon.',
      practice:
        'Bu 5 kuralı bozmadığın sürece stratejini geliştirmek için sınırsız zamanın ve sermayen olur.',
      rule: 'Önce sermayeni koru; kâr, korunan sermayenin doğal yan ürünüdür.',
      q1: {
        question: 'Risk Anayasasının en temel önceliği nedir?',
        options: [
          'Her koşulda hayatta kalmak ve sermayenin yıkıcı zarar görmesini önlemek',
          'Her gün 100 işlem açmak',
          'En yüksek kaldıracı denemek',
        ],
        correctIndex: 0,
        explanation: 'Oyunda kalmayı başaran trader, bileşik getiri ve tecrübe avantajıyla mutlaka öne geçer.',
      },
      q2: {
        question: 'Bir işlemde stop-loss seviyesini fiyat yaklaştıkça daha aşağı çekmek neyin işaretidir?',
        options: ['Risk disiplininin bozulduğunun', 'Profesyonelliğin', 'Kâr optimizasyonunun'],
        correctIndex: 0,
        explanation: 'Stop genişletmek planı iptal edip kontrolü duygulara teslim etmektir.',
      },
    },
  ],
  track_09: [
    {
      title: 'Blokzincir, Katman-1 (L1) ve Katman-2 (L2) Ekosistemi',
      subtitle: 'Bitcoin, Ethereum, Solana ve Arbitrum farkı',
      concept:
        'Katman-1 ağlar (BTC, ETH, SOL) kendi mutabakat ve güvenlik katmanına sahip ana blokzincirlerdir. Katman-2 çözümler (ARB, OP, Base) ise Ethereum güvenliğini kullanarak çok daha hızlı ve ucuz işlem sağlar.',
      practice:
        'Kripto portföyü kurarken çekirdeği BTC/ETH gibi oturmuş L1 varlıklarda tutup, yüksek betalı L2/AI/DeFi projelerine daha küçük pay ayırmak dengeli yaklaşımdır.',
      rule: 'Teknolojisini ve kullanım amacını bilmediğin tokene uzun vadeli sermaye bağlama.',
      q1: {
        question: 'Katman-2 (Layer 2) ağların temel amacı nedir?',
        options: [
          'Ana ağın (ör. Ethereum) güvenliğini korurken işlem hızını artırıp ücretleri düşürmek',
          'Bitcoin’i kapatmak',
          'Sadece NFT üretmek',
        ],
        correctIndex: 0,
        explanation: 'Rollup tabanlı L2 ağları ölçeklenebilirlik sorununu çözerek maliyeti cent düzeyine indirir.',
      },
      q2: {
        question: 'Aşağıdakilerden hangisi bir Katman-1 (L1) ana ağıdır?',
        options: ['Solana (SOL)', 'Sadece bir web sitesi', 'BIST 100 endeksi'],
        correctIndex: 0,
        explanation: 'Solana kendi doğrulayıcı ağına ve blok üretim mekanizmasına sahip bir L1 zinciridir.',
      },
    },
    {
      title: 'Tokenomics: Kilit Açılımları (Vesting) ve Enflasyon',
      subtitle: 'Fiyat neden iyi haberde bile düşer?',
      concept:
        'Bir kripto projesinin dolaşımdaki arzı %15 iken kalan %85’i önümüzdeki aylarda erken yatırımcılara açılacaksa (Token Unlock), sürekli satış baskısı oluşur. Buna yüksek FDV / düşük dolaşım tuzağı denir.',
      practice:
        'Bir altcoin almadan önce dolaşımdaki arz yüzdesini ve yaklaşan büyük kilit açılım tarihlerini mutlaka kontrol et.',
      rule: 'İyi teknoloji kötü tokenomics’i kurtaramaz.',
      q1: {
        question: 'Büyük bir Token Unlock (kilit açılımı) yaklaşırken piyasada genellikle ne baskısı oluşur?',
        options: ['Yeni arzın piyasaya gelmesiyle satış baskısı', 'Arzın yok olması', 'Otomatik tavan'],
        correctIndex: 0,
        explanation: 'Erken yatırımcıların kilitli tokenları serbest kaldığında kâr realizasyonu sık görülür.',
      },
      q2: {
        question: 'FDV (Fully Diluted Valuation) neyi gösterir?',
        options: [
          'Tüm maksimum arz dolaşıma girdiğinde projenin ulaşacağı toplam piyasa değerini',
          'Sadece 24 saatlik hacmi',
          'Borsa komisyonunu',
        ],
        correctIndex: 0,
        explanation: 'FDV, gelecekteki arz enflasyonunun gerçek büyüklüğünü ortaya koyar.',
      },
    },
    {
      title: 'Bitcoin Hakimiyeti (BTC.D) ve Altcoin Sezonu',
      subtitle: 'Sermaye kripto içinde nasıl döner?',
      concept:
        'BTC Dominance (BTC.D), Bitcoin’in toplam kripto piyasa değerindeki payıdır. Genellikle yeni para önce BTC’ye akar (BTC.D yükselir), ardından BTC yataylaştığında kârlar ETH ve büyük altcoinlere kayar (Altcoin Sezonu).',
      practice:
        'BTC yükselirken BTC.D de hızla yükseliyorsa altcoinler zayıf kalır; BTC yatayken BTC.D düşüyorsa altcoinlerde sert ralliler başlar.',
      rule: 'Altcoin işlemi açmadan önce daima BTC yönü ve BTC.D eğilimini kontrol et.',
      q1: {
        question: 'Klasik kripto sermaye rotasyon sırası genellikle nasıldır?',
        options: [
          'Bitcoin -> Ethereum & Büyük Altcoinler -> Orta/Küçük Altcoinler',
          'Önce en küçük meme coin -> Sonra Bitcoin',
          'Tamamen rastgele',
        ],
        correctIndex: 0,
        explanation: 'Kurumsal likidite önce en güvenli kapı olan BTC’ye girer, sonra risk eğrisinde aşağı yayılır.',
      },
      q2: {
        question: 'BTC yatay seyrederken BTC.D (Bitcoin Hakimiyeti) sert düşüyorsa ne yaşanıyordur?',
        options: ['Altcoin rallisi (Altseason) başlıyordur', 'Kripto kapanıyordur', 'Sadece dolar yükseliyordur'],
        correctIndex: 0,
        explanation: 'Sermaye Bitcoin’den altcoinlere akarak BTC’nin pazar payını düşürmektedir.',
      },
    },
    {
      title: 'On-Chain Analiz: Borsa Giriş/Çıkışları (Exchange Flows)',
      subtitle: 'Balinalar satmaya mı geliyor, soğuk cüzdana mı çekiyor?',
      concept:
        'Blokzincir şeffaftır. Borsalara büyük miktarda BTC/ETH girişi (Inflow) olası satış hazırlığına, borsalardan soğuk cüzdanlara büyük çıkış (Outflow) ise uzun vadeli biriktirmeye işaret eder.',
      practice:
        'Borsalara yüklü stablecoin (USDT/USDC) girişi ise piyasaya taze alım barutu geldiğini gösterir.',
      rule: 'Balinaların söylediklerine değil, zincir üzerinde cüzdanlarıyla ne yaptıklarına bak.',
      q1: {
        question: 'Borsalardan soğuk cüzdanlara yoğun Bitcoin çıkışı (Exchange Outflow) genellikle nasıl yorumlanır?',
        options: ['Satış arzının azaldığı biriktirme (Boğa) sinyali', 'Acil satış hazırlığı', 'Anlamsız veri'],
        correctIndex: 0,
        explanation: 'Borsa dışına çekilen coinler yakın vadede satılmayacak uzun vadeli tutumu gösterir.',
      },
      q2: {
        question: 'Borsalara aniden yüklü miktarda USDT/USDC girişi neye işaret eder?',
        options: ['Yeni alım likiditesinin (alım gücünün) hazırlandığına', 'BTC’nin silineceğine', 'Kaldıracın bittiğine'],
        correctIndex: 0,
        explanation: 'Stablecoin girişi piyasada alım yapmaya hazır nakit stoku anlamına gelir.',
      },
    },
    {
      title: 'Açık Pozisyon (Open Interest — OI) Analizi',
      subtitle: 'Trend yeni parayla mı yoksa sadece kapanmalarla mı gidiyor?',
      concept:
        'Open Interest, vadeli piyasalarda henüz kapanmamış tüm aktif kontratların toplam değeridir. Fiyat yükselirken OI de artıyorsa taze para girişiyle güçlü trend vardır; fiyat yükselirken OI düşüyorsa sadece short kapanmasıdır.',
      practice:
        'Yüksek OI + yatay fiyat sıkışması, yaklaşan dev bir volatilite patlamasının en güvenilir habercisidir.',
      rule: 'Fiyat + Hacim + Open Interest üçlüsü aynı yönde artıyorsa trend son derece sağlıklıdır.',
      q1: {
        question: 'Fiyat yükselirken Open Interest (OI) hızla artıyorsa bu ne anlama gelir?',
        options: [
          'Piyasaya yeni kaldıraçlı alıcı sermayesi girmekte ve trend güçlenmektedir',
          'Herkes piyasadan çıkmaktadır',
          'Hacim sıfırlanmıştır',
        ],
        correctIndex: 0,
        explanation: 'Artan fiyat + artan OI yeni pozisyon açılışlarıyla beslenen taze momentumu kanıtlar.',
      },
      q2: {
        question: 'Fiyat yükselirken Open Interest hızla düşüyorsa yükselişin ana kaynağı nedir?',
        options: ['Short pozisyonların kapanması (Short Covering)', 'Yeni spot alımlar', 'Temettü'],
        correctIndex: 0,
        explanation: 'OI düşerken gelen yükselişler yeni alımdan çok mevcut shortların kapanmasından kaynaklanır.',
      },
    },
    {
      title: 'DeFi, DEX, AMM ve Likidite Havuzları',
      subtitle: 'Merkeziyetsiz finans ve geçici kayıp (Impermanent Loss)',
      concept:
        'Uniswap gibi merkeziyetsiz borsalar (DEX) geleneksel emir defteri yerine Otomatik Piyasa Yapıcı (AMM) likidite havuzlarıyla çalışır. Havuza likidite sağlayanlar işlem ücreti kazanır ama fiyat ayrışmasında Geçici Kayıp (IL) yaşayabilir.',
      practice:
        'DeFi getirilerini incelerken yüksek APY rakamlarının enflasyonist token ödülünden mi yoksa gerçek işlem ücretinden mi geldiğini ayırt et.',
      rule: 'Gerçek gelirin nereden geldiğini göremiyorsan, getiri kaynağı senin ana parandır.',
      q1: {
        question: 'DEX (Merkeziyetsiz Borsa) işlemlerinde aracılık görevini ne üstlenir?',
        options: ['Akıllı sözleşmeler (Smart Contracts) ve likidite havuzları', 'Geleneksel banka şubesi', 'Telefon operatörü'],
        correctIndex: 0,
        explanation: 'DEX’ler merkezi bir kuruma gerek kalmadan blokzincir üzerindeki akıllı kontratlarla takas yapar.',
      },
      q2: {
        question: 'Likidite havuzuna iki varlık yatıran yatırımcının fiyatlar sert ayrışınca yaşadığı risk nedir?',
        options: ['Geçici Kayıp (Impermanent Loss)', 'BIST devre kesicisi', 'Kur farkı vergisi'],
        correctIndex: 0,
        explanation: 'AMM havuzunun oranı yeniden dengelerken varlıkları elde tutmaya kıyasla değer farkı doğabilir.',
      },
    },
    {
      title: 'Stablecoin Mekanikleri ve De-Peg Riski',
      subtitle: 'Rezerv destekli vs algoritmik stablecoinler',
      concept:
        'USDT ve USDC gibi merkezi stablecoinler dolar/hazine bonosu rezervleriyle 1 $ değerini korur. Algoritmik ve aşırı teminatsız modeller ise panik anlarında 1 $ çıpasını kaybedebilir (De-Peg).',
      practice:
        'Büyük nakit rezervlerini tek bir stablecoinde tutmak yerine güvenilir rezerv denetimli seçeneklere bölmek kurumsal standarttır.',
      rule: '1 $ olması gereken varlık 0,98 $’a indiyse piyasa bir stres fiyatlıyordur; haberi kontrol et.',
      q1: {
        question: 'Stablecoin "De-Peg" ne demektir?',
        options: [
          'Sabitlenmesi gereken 1 $ hedef değerinden belirgin biçimde kopması',
          'Fiyatın 100 $ olması',
          'Ücretsiz transfer',
        ],
        correctIndex: 0,
        explanation: 'De-peg, güven veya rezerv krizlerinde sabit coinin 1 dolar çıpasını kaybetmesidir.',
      },
      q2: {
        question: 'Hangi stablecoin türü kriz anlarında en yüksek çöküş riskini taşır?',
        options: ['Teminatsız saf algoritmik stablecoinler', 'Devlet tahvili karşılıklı tam rezervli modeller', 'Nakit USD'],
        correctIndex: 0,
        explanation: 'Gerçek dış teminatı olmayan algoritmik modeller ölüm sarmalına girebilir.',
      },
    },
    {
      title: 'Halving (Yarılanma) Döngüsü ve Bitcoin Arz Şoku',
      subtitle: 'Her 4 yılda bir yeni arzın yarıya inmesi',
      concept:
        'Bitcoin protokolünde her 210.000 blokta (yaklaşık 4 yılda) madenci blok ödülü yarıya iner ve toplam arz kesin olarak 21 milyon ile sınırlıdır. Talep sabit kalsa veya artsa dahi yeni arz kesildiği için tarihsel makro döngüler tetiklenir.',
      practice:
        'Halving günü anında ralli beklemek yerine, arz sıkışmasının 6–18 aylık orta vadeli etkisini makro likiditeyle birlikte değerlendir.',
      rule: 'Sabit arz + artan kurumsal talep uzun vadeli değer saklama tezinin temelidir.',
      q1: {
        question: 'Bitcoin’in maksimum toplam arz sınırı nedir?',
        options: ['21 Milyon BTC', 'Sınırsız', '1 Trilyon BTC'],
        correctIndex: 0,
        explanation: 'Bitcoin kodunda toplam arz kesin olarak 21 milyon ile sınırlandırılmıştır.',
      },
      q2: {
        question: 'Bitcoin Halving (Yarılanma) olayı neyi yarıya indirir?',
        options: ['Madencilere verilen yeni BTC blok ödülünü', 'Bitcoin fiyatını', 'İşlem hızını'],
        correctIndex: 0,
        explanation: 'Yeni BTC üretim hızı yarıya inerek arz enflasyonu kademeli olarak azalır.',
      },
    },
    {
      title: 'Balina Alarmları ve Tasfiye Isı Haritaları',
      subtitle: 'Büyük oyuncuların likidite çekim noktaları',
      concept:
        'Büyük cüzdan hareketleri ve yüksek kaldıraçlı pozisyonların yığıldığı likidasyon kümeleri fiyat için çekim alanı oluşturur. Balina alım bildirimi geldiğinde hemen fiyata atlamak yerine destek kırılımı veya hacim teyidi izlenir.',
      practice:
        'Uygulamamızın üst bildirim merkezindeki canlı Balina & Likidasyon akışına tıklayarak ilgili paritenin grafiğine 1 saniyede geçebilirsin.',
      rule: 'Balina bildirimini kör alım sinyali değil, grafiği açıp inceleme radarı olarak kullan.',
      q1: {
        question: 'Tasfiye ısı haritasında (Liquidation Heatmap) parlak yoğun bölgeler neyi gösterir?',
        options: [
          'Çok sayıda kaldıraçlı pozisyonun likidasyon fiyatının toplandığı çekim alanlarını',
          'Hava sıcaklığını',
          'Düşük hacimli saatleri',
        ],
        correctIndex: 0,
        explanation: 'Piyasa yapıcılar yüksek yoğunluklu tasfiye kümelerini sıklıkla hedefleyerek likidite toplar.',
      },
      q2: {
        question: 'Büyük bir Balina Alım bildirimi geldiğinde en akıllı tepki nedir?',
        options: [
          'İlgili grafiği açıp destek-direnç ve hacim yapısını doğrulamak',
          'Gözü kapalı tüm kasayla 125x girmek',
          'Hiç bakmamak',
        ],
        correctIndex: 0,
        explanation: 'Balina hareketi dikkat radarıdır; işlem kararı her zaman teknik planla birleştirilir.',
      },
    },
    {
      title: 'Seviye 9 Bitirme: Kripto Güvenlik ve Dolandırıcılık Kalkanı',
      subtitle: 'Seed phrase, Rug Pull ve sahte airdrop koruması',
      concept:
        'Gerçek kripto piyasalarında 12/24 kelimelik kurtarma ifadesi (Seed Phrase) asla dijital ortamda paylaşılmaz. Anormal yüksek garantili getiri vadeden projeler ve kilitlenmemiş likidite havuzları Rug Pull riski taşır.',
      practice:
        'Broker Academy simülatöründe 0 ₺ riskle stratejilerini test edip olgunlaştırmadan gerçek sermayeyle yüksek riskli altcoinlere girme.',
      rule: 'Gerçek olamayacak kadar iyi görünen "garantili günlük %5" vaatleri %100 dolandırıcılıktır.',
      q1: {
        question: 'Kripto cüzdanının 12/24 kelimelik kurtarma ifadesi (Seed Phrase) kiminle paylaşılabilir?',
        options: ['Hiç kimseyle — destek ekipleri dahil asla paylaşılmaz', 'Borsa canlı desteğiyle', 'Sosyal medya gruplarıyla'],
        correctIndex: 0,
        explanation: 'Seed phrase’e sahip olan kişi cüzdanındaki tüm varlıkları geri döndürülemez biçimde çekebilir.',
      },
      q2: {
        question: 'Kriptoda "Rug Pull" nedir?',
        options: [
          'Proje kurucularının likidite havuzunu boşaltıp yatırımcıyı değersiz tokenla bırakması',
          'Yasal temettü ödemesi',
          'Borsa güncellemesi',
        ],
        correctIndex: 0,
        explanation: 'Rug Pull, özellikle denetimsiz yeni tokenlarda görülen likidite çekme dolandırıcılığıdır.',
      },
    },
  ],
  track_10: [
    {
      title: 'Hisse Senedi Nedir? Bir Şirkete Ortak Olmak',
      subtitle: 'BIST 100 ve NASDAQ/NYSE hisselerinin mantığı',
      concept:
        'Bir hisse senedi aldığında yalnızca ekrandaki bir kodu değil, gerçek fabrikaları, çalışanları, nakit akışı ve markası olan bir işletmenin yasal ortaklık payını satın alırsın.',
      practice:
        'Kısa vadede hisse fiyatı duygularla dalgalanır; uzun vadede ise istisnasız biçimde şirketin kâr büyümesini takip eder.',
      rule: 'Bir hisseyi 5 yıl tutmaya gönüllü değilsen, neden 5 dakika tutacağını iyi bil.',
      q1: {
        question: 'Hisse senedi uzun vadede en temel olarak neyi fiyatlar?',
        options: ['Şirketin sürdürülebilir kâr ve nakit akışı büyümesini', 'Sadece logo rengini', 'Gün içi rastgele gürültüyü'],
        correctIndex: 0,
        explanation: 'Uzun vadeli hisse değerlemesinin gerçek çapası şirketin kâr üretme gücüdür.',
      },
      q2: {
        question: 'BIST 100 endeksi neyi temsil eder?',
        options: [
          'Borsa İstanbul’da piyasa değeri ve işlem hacmi en yüksek 100 ana şirketin performansını',
          'Sadece kripto paraları',
          '100 dolarlık sabit kur endeksini',
        ],
        correctIndex: 0,
        explanation: 'BIST 100, Türkiye sermaye piyasasının ana gösterge endeksidir.',
      },
    },
    {
      title: 'F/K (Fiyat / Kazanç) Oranı ile Değerleme',
      subtitle: 'Şirket kaç yıllık kârına satılıyor?',
      concept:
        'F/K oranı = Hisse Fiyatı / Hisse Başına Yıllık Net Kâr. Bir hissenin F/K’sı 8 ise mevcut kârlılıkla şirket yaklaşık 8 yılda kendini amorti ediyor demektir. Mutlaka kendi sektör ortalamasıyla kıyaslanmalıdır.',
      practice:
        'Hızlı büyüyen teknoloji şirketleri (NVDA, MSFT) 25-40 F/K ile işlem görebilirken, bankacılık ve sanayi hisseleri 4-10 F/K bandında fiyatlanabilir.',
      rule: 'Düşük F/K tek başına ucuzluk değildir; kârı eriyen şirket "değer tuzağı" olabilir.',
      q1: {
        question: 'Bir hissenin fiyatı 120 ₺, hisse başına yıllık net kârı 15 ₺ ise F/K oranı kaçtır?',
        options: ['8', '15', '120'],
        correctIndex: 0,
        explanation: 'F/K = 120 / 15 = 8.',
      },
      q2: {
        question: 'F/K oranını yorumlarken en doğru kıyaslama neyle yapılır?',
        options: [
          'Şirketin kendi sektörü ve tarihsel F/K ortalamasıyla',
          'Bitcoin fiyatıyla',
          'Tamamen farklı bir sektörün en ucuz hissesiyle',
        ],
        correctIndex: 0,
        explanation: 'Her sektörün büyüme hızı ve kâr marjı farklı olduğu için sektör içi kıyaslama esastır.',
      },
    },
    {
      title: 'PD/DD (Piyasa Değeri / Defter Değeri) ve Özsermaye Kârlılığı',
      subtitle: 'ROE ile desteklenen gerçek ucuzluk',
      concept:
        'PD/DD şirketin piyasa değerinin özsermayesine oranıdır. Özsermaye Kârlılığı (ROE) ise şirketin kendi sermayesiyle yılda yüzde kaç kâr ürettiğini gösterir. Yüksek ROE + makul PD/DD güçlü bileşik büyüme adayıdır.',
      practice:
        'Banka ve holding değerlemelerinde PD/DD ve ROE ikilisi F/K kadar belirleyicidir.',
      rule: 'Özsermaye kârlılığı enflasyonun ve faizin üzerinde olmayan şirket reel olarak küçülüyordur.',
      q1: {
        question: 'PD/DD oranı 1,0’ın altında olan bir şirket ne anlama gelir?',
        options: [
          'Piyasa değerinin muhasebe özsermayesinin (defter değerinin) altında fiyatlandığı',
          'Şirketin kesin iflas ettiği',
          'Kârının sıfır olduğu',
        ],
        correctIndex: 0,
        explanation: 'PD/DD < 1 iskontolu fiyatlamayı gösterebilir ancak kârlılık ve borç yapısı birlikte incelenmelidir.',
      },
      q2: {
        question: 'Yüksek ROE (Özsermaye Kârlılığı) neyi kanıtlar?',
        options: [
          'Şirketin ortakların sermayesini çok verimli kullanarak yüksek kâr ürettiğini',
          'Şirketin aşırı borçlu olduğunu',
          'Hissenin pahalı olduğunu',
        ],
        correctIndex: 0,
        explanation: 'Sürdürülebilir yüksek ROE, rekabet avantajı (ekonomik hendek) bulunan kaliteli işletme işaretidir.',
      },
    },
    {
      title: 'FAVÖK (EBITDA) ve FD/FAVÖK Analizi',
      subtitle: 'Borç ve vergi etkisinden arındırılmış saf operasyonel güç',
      concept:
        'FAVÖK (Faiz, Amortisman ve Vergi Öncesi Kâr) şirketin esas faaliyetinden ne kadar nakit kâr ürettiğini gösterir. FD/FAVÖK ise net borcu da hesaba kattığı için özellikle sanayi şirketlerinde F/K’dan daha sağlıklıdır.',
      practice:
        'Bir şirketin net kârı tek seferlik arsa satışıyla şişmiş olabilir; FAVÖK’e bakarak esas işin gerçekten büyüyüp büyümediğini hemen yakalarsın.',
      rule: 'Tek seferlik kârları ayıkla; şirketin kalbi esas faaliyet kârı ve FAVÖK marjıdır.',
      q1: {
        question: 'FAVÖK marjı neyi ölçer?',
        options: [
          'Şirketin satış gelirlerinin yüzde kaçını saf operasyonel kâra dönüştürdüğünü',
          'Sadece temettü oranını',
          'Günlük hisse hacmini',
        ],
        correctIndex: 0,
        explanation: 'Yüksek ve istikrarlı FAVÖK marjı güçlü fiyatlama gücü ve operasyonel verimlilik gösterir.',
      },
      q2: {
        question: 'FD/FAVÖK oranının F/K’ya göre en büyük üstünlüğü nedir?',
        options: [
          'Şirketin net borç/nakit pozisyonunu da değerlemeye dahil etmesi',
          'Daha kolay ezberlenmesi',
          'Sadece kriptoda kullanılması',
        ],
        correctIndex: 0,
        explanation: 'Firma Değeri (FD) = Piyasa Değeri + Net Borç olduğundan borçlu ve nakit zengini şirketleri adil kıyaslar.',
      },
    },
    {
      title: 'Bilanço Okuma: Net Borç, Cari Oran ve Nakit Akışı',
      subtitle: 'Yüksek faiz ortamında ayakta kalan şirketleri seçmek',
      concept:
        'Nakit kraldır. Kısa vadeli borçlarını dönen varlıklarıyla rahatça ödeyebilen (Cari Oran > 1,5) ve Net Borç / FAVÖK oranı düşük (tercihen < 2) şirketler faiz artış dönemlerinde rakiplerinden pazar payı kapar.',
      practice:
        'Serbest Nakit Akışı (Free Cash Flow) pozitif olan şirketler borçlanmadan büyüyebilir ve düzenli temettü ödeyebilir.',
      rule: 'Kâğıt üzerindeki net kâr değil, kasaya giren gerçek Serbest Nakit Akışı şirketi yaşatır.',
      q1: {
        question: 'Yüksek faiz ortamında hangi bilanço özelliğine sahip şirket daha avantajlıdır?',
        options: [
          'Net nakit pozisyonunda olan ve güçlü serbest nakit akışı üreten şirket',
          'Aşırı kısa vadeli borcu olan şirket',
          'Hiç nakdi olmayan şirket',
        ],
        correctIndex: 0,
        explanation: 'Net nakdi olan şirketler yüksek faizden finansman geliri elde eder, borçlular ise faiz gideriyle ezilir.',
      },
      q2: {
        question: 'Cari Oran (Dönen Varlıklar / Kısa Vadeli Yükümlülükler) neyi ölçer?',
        options: [
          'Şirketin 1 yıl içindeki borçlarını ödeme likidite gücünü',
          'Hissenin 5 yıllık getirisini',
          'Çalışan sayısını',
        ],
        correctIndex: 0,
        explanation: 'Cari oranın 1,5 ve üzeri olması sağlıklı kısa vadeli ödeme gücünü gösterir.',
      },
    },
    {
      title: 'Temettü Yatırımı ve Bileşik Pay Artışı',
      subtitle: 'Pasif nakit akışı makinesi kurmak',
      concept:
        'Düzenli kârının bir kısmını ortaklarına nakit olarak dağıtan şirketlere temettü şirketleri denir. Alınan temettüyle tekrar hisse alındığında sahip olunan lot sayısı kartopu gibi büyür.',
      practice:
        'Temettü dağıtıldığı gün hisse fiyatı brüt temettü kadar düşer; asıl kazanç, güçlü şirketin yeni kârlarıyla fiyatını yeniden yukarı taşımasıdır.',
      rule: 'Sadece tek yıllık yüksek temettü verimine değil, son 5-10 yıllık kesintisiz ödeme istikrarına bak.',
      q1: {
        question: 'Temettü dağıtım sabahında hissenin referans fiyatına ne olur?',
        options: [
          'Dağıtılan brüt temettü tutarı kadar teorik olarak düşer',
          'Otomatik ikiye katlanır',
          'Değişmez',
        ],
        correctIndex: 0,
        explanation: 'Şirket kasasından nakit çıktığı için teorik fiyat temettü kadar düzeltilir; toplam varlığın aynı kalır.',
      },
      q2: {
        question: 'Temettü emekliliği stratejisinin gerçek motoru nedir?',
        options: [
          'Dağıtılan temettülerle yeniden hisse alarak bileşik lot sayısını artırmak',
          'Temettüden bir gün önce alıp ertesi gün satmak',
          '100x kaldıraç kullanmak',
        ],
        correctIndex: 0,
        explanation: 'Bileşik yeniden yatırım uzun yıllarda eksponansiyel pasif gelir üretir.',
      },
    },
    {
      title: 'ABD Teknoloji Devleri ve Yapay Zekâ Ekonomisi',
      subtitle: 'NASDAQ, S&P 500 ve bilanço beklentileri (EPS)',
      concept:
        'S&P 500 küresel sermayenin ana omurgasıdır. ABD şirketleri çeyreklik bilanço açıklar; fiyat asıl olarak kârın mutlak büyüklüğüne değil, Wall Street "EPS (Hisse Başı Kâr) ve Gelecek Rehberliği (Guidance)" beklentisini aşıp aşmamasına tepki verir.',
      practice:
        'NVDA, AAPL, MSFT, AMZN gibi hisseler terminalimizin "ABD & Forex" sekmesinde canlı fiyat ve kaldıraçlı işlemle elinin altındadır.',
      rule: 'İyi bilanço geldiği halde gelecek çeyrek rehberliği (Guidance) zayıfsa hisse sert düşebilir.',
      q1: {
        question: 'Bir ABD şirketi beklenti üstü kâr açıklamasına rağmen neden bazen sert düşer?',
        options: [
          'Gelecek çeyrek beklentilerini (Guidance) piyasa tahmininin altında açıkladığı için',
          'Dolar yükseldiği için',
          'Sadece rastlantıdır',
        ],
        correctIndex: 0,
        explanation: 'Borsa geçmişi değil geleceği fiyatlar; zayıf rehberlik satış getirir.',
      },
      q2: {
        question: 'EPS (Earnings Per Share) ne anlama gelir?',
        options: ['Hisse Başına Net Kâr', 'Günlük hacim', 'Borç oranı'],
        correctIndex: 0,
        explanation: 'EPS, toplam net kârın hisse adedine bölünmesiyle elde edilen ana performans ölçütüdür.',
      },
    },
    {
      title: 'Sektör Rotasyonu: Hangi Ekonomik Fazda Hangi Sektör?',
      subtitle: 'Havacılık, savunma, bankacılık, perakende ve enerji',
      concept:
        'Faiz indirim döngüsünde bankacılık, GYO ve büyüme teknolojileri öne çıkar. Enflasyonist dönemlerde gıda perakendesi ve enerji güçlüdür. Jeopolitik gerginlikte ise savunma sanayii ve altın dirençli kalır.',
      practice:
        'BIST 100’de THYAO, ASELS, GARAN, TUPRS, BIMAS gibi farklı sektör liderlerini birleştirerek makro korumalı hisse sepeti kurabilirsin.',
      rule: 'Doğru şirketi yanlış makro döngüde almak yerine, döngünün rüzgârını arkasına alan sektörü seç.',
      q1: {
        question: 'Faiz indirim döngüsünün başlaması genellikle hangi sektörlere ilk katalizörü verir?',
        options: ['Bankacılık, GYO ve büyüme odaklı teknoloji', 'Sadece nakit fonlar', 'Hiçbir sektöre'],
        correctIndex: 0,
        explanation: 'Düşen finansman maliyeti kredi talebini, gayrimenkulü ve iskonto edilen gelecek kârları destekler.',
      },
      q2: {
        question: 'Yüksek enflasyon ortamında nakit dönüşü en hızlı olan defansif sektör hangisidir?',
        options: ['Gıda perakendeciliği', 'Uzun vadeli sabit fiyatlı taahhüt', 'Sıfır cirolu şirketler'],
        correctIndex: 0,
        explanation: 'Gıda perakendesi fiyatları anlık güncelleyip nakit satış yaptığı için enflasyona dayanıklıdır.',
      },
    },
    {
      title: 'Halka Arz (IPO), Bedelli ve Bedelsiz Sermaye Artırımı',
      subtitle: 'Sermaye hareketlerinin hisse değerine gerçek etkisi',
      concept:
        'Bedelsiz sermaye artırımında şirket kasasına yeni para girmez, sadece hisse adedi artar ve fiyat orantılı bölünür (pasta aynı kalır, dilim artar). Bedelli sermaye artırımında ise ortaklardan yeni nakit toplanır.',
      practice:
        'Bedelli parası büyüme ve yeni fabrika yatırımı için kullanılıyorsa pozitif, sadece borç kapatmak için kullanılıyorsa dikkatle incelenmelidir.',
      rule: 'Bedelsiz bölünme şirketi sihirli biçimde daha değerli yapmaz; yalnızca erişilebilirlik ve likiditeyi artırır.',
      q1: {
        question: '%100 bedelsiz sermaye artırımında elindeki 100 lot × 50 ₺ hisseye ne olur?',
        options: [
          '200 lot × 25 ₺ olur; toplam değer 5.000 ₺ olarak sabit kalır',
          '200 lot × 50 ₺ olur ve paran anında ikiye katlanır',
          '50 lota düşer',
        ],
        correctIndex: 0,
        explanation: 'Bedelsiz bölünmede toplam portföy değeri değişmez; adet artarken fiyat aynı oranda bölünür.',
      },
      q2: {
        question: 'Bedelli sermaye artırımı hangi durumda şirket için olumlu değerlendirilir?',
        options: [
          'Toplanan sermaye yüksek kârlı kapasite artışı ve yeni yatırıma gidiyorsa',
          'Sürekli işletme zararını kapatmak için yapılıyorsa',
          'Hiçbir durumda',
        ],
        correctIndex: 0,
        explanation: 'Yatırım odaklı sermaye girişi şirketin gelecekteki kâr potansiyelini büyütür.',
      },
    },
    {
      title: 'Seviye 10 Bitirme: Temel + Teknik Hibrit Seçim Modeli',
      subtitle: 'Temel analiz "NE" alacağını, teknik analiz "NE ZAMAN" alacağını söyler',
      concept:
        'En başarılı yatırımcılar temel ve teknik analizi rakip değil ortak kullanır. Temel analizle güçlü bilançolu, büyüyen şirketleri seçer; teknik analizle aşırı alım tepesinden değil, sağlıklı destek/düzeltmeden giriş yapar.',
      practice:
        'Bilançosu sağlam bir şirketin grafiğinde günlük EMA 50 veya destek teması yakalamak en düşük riskli uzun vadeli giriştir.',
      rule: 'Harika bir şirketi berbat bir fiyattan alırsan uzun süre beklersin; zamanlamayı teknik analizle kur.',
      q1: {
        question: 'Temel ve teknik analizin en verimli birlikte kullanım biçimi hangisidir?',
        options: [
          'Temel analizle kaliteli şirketi seçmek, teknik analizle doğru giriş-çıkış zamanını belirlemek',
          'İkisini de tamamen reddetmek',
          'Sadece kulaktan dolma tüyo almak',
        ],
        correctIndex: 0,
        explanation: 'Kaliteli varlık + disiplinli teknik giriş iki dünyanın en güçlü birleşimidir.',
      },
      q2: {
        question: 'Bilançosu hızla bozulan bir şirkette sadece 15 dakikalık destek var diye tüm sermayeyi bağlamak neden hatalıdır?',
        options: [
          'Temel bozulma teknik desteklerin art arda kırılmasına yol açabilir',
          '15 dakikalık grafik her zaman çalışır',
          'Hisse senedi hiç düşmez',
        ],
        correctIndex: 0,
        explanation: 'Temel değer erimesi yaşandığında küçük destekler kalıcı tutunma sağlayamaz.',
      },
    },
  ],
  track_11: [
    {
      title: 'Forex Piyasası, Pip ve Lot Kavramları',
      subtitle: 'Dünyanın en büyük ve en likit finansal piyasası',
      concept:
        'Forex (Döviz Piyasası) günde 7 trilyon doları aşan hacmiyle dünyanın en likit pazarıdır. EUR/USD gibi paritelerde dördüncü ondalık basamaktaki 0,0001 değişime "1 Pip" denir.',
      practice:
        'Terminalimizdeki "ABD & Forex" kategorisinde EUR/USD, GBP/USD, USD/JPY ve USD/TRY paritelerini anlık takip edip işlem açabilirsin.',
      rule: 'Forex pariteleri kriptoya göre daha küçük yüzdelik hareket eder; ancak merkez bankası kararlarında saniyeler içinde sert sıçrar.',
      q1: {
        question: 'EUR/USD paritesi 1,0920’den 1,0955’e yükseldiğinde kaç Pip hareket etmiştir?',
        options: ['35 Pip', '3,5 Pip', '350 Pip'],
        correctIndex: 0,
        explanation: '0,0035 fark = 35 Pip yükseliş.',
      },
      q2: {
        question: 'Dünya genelinde günlük işlem hacmi en yüksek finansal piyasa hangisidir?',
        options: ['Forex (Döviz) Piyasası', 'Sadece yerel hisse borsası', 'Sanat müzayedeleri'],
        correctIndex: 0,
        explanation: 'Merkez bankaları, küresel ticaret ve fonlar nedeniyle Forex açık ara en derin piyasadır.',
      },
    },
    {
      title: 'DXY (Dolar Endeksi) ve Küresel Varlık Korelasyonu',
      subtitle: 'Dolar güçlenirken altın, euro ve kripto neden zorlanır?',
      concept:
        'DXY, ABD Dolarının 6 majör para birimine (ağırlıklı Euro) karşı gücünü ölçer. DXY sert yükseldiğinde küresel likidite daralır; Altın, EUR/USD, ABD hisseleri ve kripto üzerinde baskı oluşur.',
      practice:
        'Her sabah DXY yönüne 10 saniye bakmak tüm küresel portföyünün rüzgâr yönünü görmeni sağlar.',
      rule: 'DXY dirençten dönerken riskli varlıklar ve altın nefes alır; DXY kırılımında savunmaya geç.',
      q1: {
        question: 'DXY (ABD Dolar Endeksi) sert yükseldiğinde genellikle EUR/USD ve Ons Altın nasıl tepki verir?',
        options: ['Aşağı yönlü baskı altında kalır (ters korelasyon)', 'Kesin ralli yapar', 'Hiç etkilenmez'],
        correctIndex: 0,
        explanation: 'Dolar bazlı fiyatlanan varlıklar doların kendisi değer kazandığında genellikle geri çekilir.',
      },
      q2: {
        question: 'DXY sepetinde en yüksek ağırlığa sahip para birimi hangisidir?',
        options: ['Euro (%57,6)', 'Türk Lirası', 'İsviçre Frangı'],
        correctIndex: 0,
        explanation: 'Euro, Dolar Endeksi sepetinin yarısından fazlasını oluşturur.',
      },
    },
    {
      title: 'Merkez Bankaları: FED, ECB ve TCMB Faiz Kararları',
      subtitle: 'Şahin (Hawkish) vs Güvercin (Dovish) dilini çözmek',
      concept:
        'Faiz paranın fiyatıdır. Merkez bankası enflasyonla mücadele için faiz artırma veya yüksek tutma sinyali verirse "Şahin" (riskli varlıklara baskı), faiz indirimi ve likidite sinyali verirse "Güvercin" (borsa ve altın dostu) tutum sergiler.',
      practice:
        'Sadece faiz oranına değil, karar metnindeki ve başkanın basın toplantısındaki gelecek sinyallerine odaklan.',
      rule: '"FED ile kavga etme (Don’t fight the Fed)" — likidite musluğu açılırken boğalar, sıkılırken ayılar avantajlıdır.',
      q1: {
        question: 'Bir merkez bankasının "Güvercin (Dovish)" açıklama yapması ne anlama gelir?',
        options: [
          'Faiz indirimine ve daha destekleyici/gevşek para politikasına yakın durduğu',
          'Agresif faiz artıracağı',
          'Borsaları kapatacağı',
        ],
        correctIndex: 0,
        explanation: 'Güvercin duruş borçlanma maliyetlerinin düşeceği beklentisiyle risk iştahını artırır.',
      },
      q2: {
        question: 'Yüksek faiz ortamı sabit getiri vermeyen varlıkları (ör. büyüme hisseleri) ilk etapta nasıl etkiler?',
        options: [
          'Risksiz tahvil/mevduat cazibesi arttığı için baskı oluşturur',
          'Anında 10 kat yükseltir',
          'Etkilemez',
        ],
        correctIndex: 0,
        explanation: 'Yüksek risksiz getiri, yatırımcıların riskli varlıklara ayırdığı iştahı azaltır.',
      },
    },
    {
      title: 'Enflasyon (TÜFE / CPI) ve Tarım Dışı İstihdam (NFP)',
      subtitle: 'Piyasaları tek saniyede oynatan iki ana veri',
      concept:
        'ABD TÜFE (CPI) verisi enflasyonun yönünü, her ayın ilk cuma günü açıklanan Tarım Dışı İstihdam (NFP) ise ekonominin ısınma hızını gösterir. Beklentiden sapma derecesi volatilitenin şiddetini belirler.',
      practice:
        'Önemli makro veri açıklanmasına 5 dakika kala yüksek kaldıraçlı pozisyon taşımak yerine, verinin ilk 5 dakikalık savrulması geçtikten sonra yönü takip et.',
      rule: 'Verinin tek başına "iyi" veya "kötü" olması değil, piyasa beklentisinden ne kadar saptığı fiyatlanır.',
      q1: {
        question: 'ABD Enflasyon (CPI) verisi piyasa beklentisinin çok üzerinde gelirse ilk tepki genellikle ne olur?',
        options: [
          'FED faiz indirimini erteler beklentisiyle Dolar güçlenir, riskli varlıklar baskılanır',
          'Kripto anında ikiye katlanır',
          'Hiç hareket olmaz',
        ],
        correctIndex: 0,
        explanation: 'Yüksek enflasyon daha uzun süre yüksek faiz (Higher for Longer) fiyatlamasını tetikler.',
      },
      q2: {
        question: 'Makro veri açıklandığı saniye neden sık sık hem yukarı hem aşağı dev fitiller (whipsaw) atılır?',
        options: [
          'Algoritmaların eş zamanlı tepkisi ve likidite boşluğu yüzünden her iki yöndeki stoplar süpürülür',
          'Borsa arızalanmıştır',
          'Sadece şans eseridir',
        ],
        correctIndex: 0,
        explanation: 'Haber anlarında piyasa yapıcılar spreadi açar; en güvenli yol toz duman dağılınca işlem almaktır.',
      },
    },
    {
      title: 'Ons Altın (XAU/USD) ve Gram Altın (GAU/TRY) Dinamiği',
      subtitle: 'Güvenli liman ve çift motorlu getiri',
      concept:
        'Ons Altın küresel reel faizler düştüğünde ve jeopolitik risk arttığında yükselir. Gram Altın (GAUTRY) ise "(Ons Altın × USD/TRY) / 31,1035" formülüyle hem küresel altından hem dolar kurundan beslenir.',
      practice:
        'Portföyünde %15–%25 oranında Altın/Gümüş bulundurmak, kriz dönemlerinde hisse ve kripto düşüşlerini dengeleyen güçlü bir amortisördür.',
      rule: 'Reel faizler (Nominal Faiz − Enflasyon) düşerken Altın parlar.',
      q1: {
        question: 'Gram Altın (GAU/TRY) fiyatını belirleyen iki ana değişken hangisidir?',
        options: ['Ons Altın (XAU/USD) ve USD/TRY kuru', 'Sadece BIST 100', 'Sadece petrol fiyatı'],
        correctIndex: 0,
        explanation: 'Gram altın, ons fiyatının 31,1035’e bölünüp dolar kuruyla çarpılmasıyla hesaplanır.',
      },
      q2: {
        question: 'Altın tarihsel olarak hangi makro ortamda en güçlü performansını gösterir?',
        options: [
          'Reel faizlerin düştüğü, merkez bankalarının altın topladığı ve belirsizliğin arttığı dönemlerde',
          'Reel faizlerin aşırı yükseldiği dönemlerde',
          'Sadece yaz aylarında',
        ],
        correctIndex: 0,
        explanation: 'Faiz getirisi olmayan altın, reel faizler geriledikçe fırsat maliyetini kaybedip talep görür.',
      },
    },
    {
      title: 'Gümüş (XAG) ve Altın/Gümüş Rasyosu',
      subtitle: 'Hem değerli maden hem yeşil enerji sanayi metali',
      concept:
        'Gümüş, altının hem daha volatil kardeşi hem de güneş panelleri ve elektrikli araçlarda yoğun kullanılan bir endüstriyel metaldir. Altın/Gümüş rasyosu 85-90 üstüne çıktığında gümüş tarihsel olarak altına göre iskontolu kalmıştır.',
      practice:
        'Altın yükselişi başlattığında gümüş genellikle biraz geriden gelir ama hareket başlayınca yüzdelik olarak daha hızlı koşar.',
      rule: 'Gümüşte volatilite altının yaklaşık 2 katıdır; kaldıraç ve stop mesafesini buna göre ayarla.',
      q1: {
        question: 'Gümüşü altından ayıran en önemli yapısal talep farkı nedir?',
        options: [
          'Güneş enerjisi ve elektronik gibi sanayi kullanım oranının çok daha yüksek olması',
          'Hiç sanayide kullanılmaması',
          'Volatilitesinin sıfır olması',
        ],
        correctIndex: 0,
        explanation: 'Gümüş hem güvenli liman hem de küresel sanayi büyümesine duyarlı hibrit bir emtiadır.',
      },
      q2: {
        question: 'Altın/Gümüş rasyosunun 90 gibi yüksek seviyelere çıkması neyi ifade edebilir?',
        options: [
          'Gümüşün altına kıyasla tarihsel olarak ucuz kaldığını',
          'Gümüşün altından pahalı olduğunu',
          'Altının sıfırlandığını',
        ],
        correctIndex: 0,
        explanation: '1 ons altınla 90 ons gümüş alınabilmesi gümüş lehine tarihsel değerleme farkına işaret eder.',
      },
    },
    {
      title: 'Brent Petrol, OPEC+ ve Enerji Enflasyonu',
      subtitle: 'Petrol fiyatının havayolları ve enflasyona etkisi',
      concept:
        'Brent Petrol küresel ekonominin kanıdır. OPEC+ üretim kesintileri veya Orta Doğu gerilimleri petrolü yükseltirken, yüksek petrol küresel enflasyonu tetikleyip havayolu şirketlerinin yakıt maliyetini artırır.',
      practice:
        'Petrol sert yükseldiğinde enerji/rafineri şirketleri (ör. TUPRS) desteklenirken havacılık maliyetleri mercek altına alınır.',
      rule: 'Emtia fiyatlarındaki kalıcı sıçramalar birkaç ay gecikmeyle enflasyon verilerine yansır.',
      q1: {
        question: 'OPEC+ ülkelerinin günlük petrol üretimini kısma kararı alması fiyatları nasıl etkiler?',
        options: ['Arz azalacağı için yukarı yönlü baskı oluşturur', 'Fiyatı sıfırlar', 'Hiç etkilemez'],
        correctIndex: 0,
        explanation: 'Arz kısıntısı petrol piyasasında sıkılık yaratarak fiyatları destekler.',
      },
      q2: {
        question: 'Brent petrol fiyatlarının sert yükselmesi hangi sektörün maliyetini doğrudan artırır?',
        options: ['Havacılık ve lojistik', 'Yazılım abonelikleri', 'Sadece bankacılık'],
        correctIndex: 0,
        explanation: 'Jet yakıtı havayolu şirketlerinin en büyük operasyonel gider kalemidir.',
      },
    },
    {
      title: 'Tahvil Faizleri (ABD 10 Yıllık) ve Getiri Eğrisi',
      subtitle: 'Akıllı paranın resesyon barometresi',
      concept:
        'ABD 10 Yıllık Hazine Tahvili faizi (US10Y) küresel risksiz faiz çıpasıdır. Kısa vadeli (2 yıllık) tahvil faizi uzun vadeli (10 yıllık) faizin üzerine çıkarsa "Ters Getiri Eğrisi" oluşur ve tarihsel olarak ekonomik yavaşlama uyarısı verir.',
      practice:
        'US10Y faizleri sert yükseldiğinde yüksek değerli teknoloji hisseleri baskılanır; geri çekildiğinde NASDAQ nefes alır.',
      rule: 'Tahvil piyasası hisse piyasasından çok daha büyüktür ve makro dönüşleri genelde daha erken fiyatlar.',
      q1: {
        question: 'Ters Getiri Eğrisi (2 yıllık faiz > 10 yıllık faiz) tarihsel olarak neyin öncü göstergesidir?',
        options: ['Yaklaşan ekonomik yavaşlama / resesyon riskinin', 'Kesin hiper-büyümenin', 'Kripto rallisinin'],
        correctIndex: 0,
        explanation: 'Yatırımcılar gelecekte faizlerin düşürüleceği bir yavaşlama beklediğinde uzun vadeli faizler kısa vadenin altına iner.',
      },
      q2: {
        question: 'ABD 10 yıllık tahvil faizi hızla düştüğünde hangi varlıklar genellikle rahatlar?',
        options: ['Altın ve teknoloji büyüme hisseleri', 'Sadece kısa vadeli borçlar', 'Hiçbiri'],
        correctIndex: 0,
        explanation: 'Düşen tahvil getirileri hem altının fırsat maliyetini hem teknoloji hisselerinin iskonto oranını azaltır.',
      },
    },
    {
      title: 'Haber Akışı Okuma: "Beklentiyi Al, Gerçeği Sat"',
      subtitle: 'Piyasalar haberi neden gerçekleşmeden fiyatlar?',
      concept:
        'Piyasalar ileriye dönük bir indirim makinesidir. Bir ETF onayı, faiz indirimi veya büyük anlaşma haftalar öncesinden fiyatlanmaya başlar; resmi haber açıklandığı gün ise erken girenler kâr satışı yapar ("Buy the Rumor, Sell the News").',
      practice:
        'Uygulamamızdaki canlı RSS Haber Odasını düzenli okuyarak haber akışının grafikteki fiyatlamayla uyumunu gözlemle.',
      rule: 'Manşet ana haber bültenine düştüğünde hareketin büyük kısmı çoktan gerçekleşmiş olabilir.',
      q1: {
        question: '"Beklentiyi Al, Gerçeği Sat" fenomeni neden gerçekleşir?',
        options: [
          'Profesyoneller olumlu gelişmeyi önceden fiyatlayıp resmi duyurudaki kalabalık alıma kâr satışı yaptığı için',
          'Haberlerin tamamı yanlış olduğu için',
          'Borsalar haber günü kapandığı için',
        ],
        correctIndex: 0,
        explanation: 'Resmi duyuru anındaki yoğun bireysel talep, erken pozisyon alan kurumsallar için ideal çıkış likiditesi sunar.',
      },
      q2: {
        question: 'Çok olumlu bir haber geldiği halde fiyat yükselmiyor ve aksine düşüyorsa bu neyi gösterir?',
        options: [
          'Haberin çoktan fiyatlandığını ve satıcıların baskın olduğunu (ayı sinyali)',
          'Grafiğin bozuk olduğunu',
          'Kesin yükselişin yarın başlayacağını',
        ],
        correctIndex: 0,
        explanation: 'İyi habere yükselemeyen piyasa zayıftır; kötü habere düşmeyen piyasa ise güçlüdür.',
      },
    },
    {
      title: 'Seviye 11 Bitirme: Küresel Risk-On / Risk-Off Pusulası',
      subtitle: 'Sermayenin korku ve iştah modunu tek bakışta anlamak',
      concept:
        'Risk-On (Risk İştahı Açık) günlerde NASDAQ, kripto ve gelişen ülke borsaları yükselir; DXY ve tahvil talebi gevşer. Risk-Off (Kaçış) günlerde ise sermaye nakde, dolara, ABD tahviline ve altına sığınır.',
      practice:
        'Her sabah 1 dakikalık makro tarama: DXY + Ons Altın + BTC + BIST 100 yönü sana günün atmosferini net biçimde verir.',
      rule: 'Risk-Off fırtınasında yüksek kaldıraçlı altcoin LONG kovalamak rüzgâra karşı yüzmektir.',
      q1: {
        question: 'Küresel "Risk-Off" (riskten kaçış) ortamında sermaye genellikle nereye yönelir?',
        options: ['Nakit USD, Altın ve güvenli devlet tahvillerine', 'En yüksek riskli meme coinlere', '125x kaldıraçlı işlemlere'],
        correctIndex: 0,
        explanation: 'Korku yükseldiğinde büyük fonlar sermaye koruma moduna geçerek güvenli limanlara sığınır.',
      },
      q2: {
        question: 'Risk-On (risk iştahı yüksek) ortamının tipik görünümü hangisidir?',
        options: [
          'Hisse senetleri ve kriptoda güçlü alım, DXY’de zayıflama',
          'Tüm borsalarda taban serisi',
          'Hacmin tamamen bitmesi',
        ],
        correctIndex: 0,
        explanation: 'İştah açıkken sermaye güvenli limanlardan çıkıp büyüme ve yüksek getiri varlıklarına akar.',
      },
    },
  ],
  track_12: [
    {
      title: 'FOMO ve İntikam İşlemi (Revenge Trading) Psikolojisi',
      subtitle: 'En büyük düşman piyasa değil, kendi amigdalandır',
      concept:
        'Yeşil dev mumu görüp kaçırma korkusuyla tepeden atlamak (FOMO) ve stop olduktan hemen sonra zararı geri almak için öfkeyle büyük işlem açmak (Revenge Trading) tüm hesap kayıplarının %80’inden sorumludur.',
      practice:
        'Bir işlemde stop olduğunda kendine zorunlu 15 dakikalık "Soğuma Molası" tanı; piyasada her gün yeni fırsat vardır.',
      rule: 'Fırsat kaçırmak para kaybettirmez, FOMO ile kötü yerden girmek para kaybettirir.',
      q1: {
        question: 'Stop-loss olduktan 10 saniye sonra zararı çıkarmak için iki kat büyüklükte işlem açmaya ne denir?',
        options: ['İntikam İşlemi (Revenge Trading)', 'Akıllı arbitraj', 'Bileşik getiri'],
        correctIndex: 0,
        explanation: 'Duygusal intikam işlemleri analitik muhakemeyi devreden çıkarır ve kayıpları katlar.',
      },
      q2: {
        question: 'FOMO (Fırsatı Kaçırma Korkusu) ile mücadelede en etkili kural nedir?',
        options: [
          'Giriş seviyesi kaçtıysa işlemi pas geçip bir sonraki kurulumu beklemek',
          'Her yeşil mumda anında piyasa emri vermek',
          'Kaldıracı artırmak',
        ],
        correctIndex: 0,
        explanation: 'Disiplinli trader fiyatı kovalamaz, fiyatın kendi belirlediği seviyeye gelmesini bekler.',
      },
    },
    {
      title: 'Kayıptan Kaçınma (Loss Aversion) ve Umut Tuzağı',
      subtitle: 'Kârı erken kesip zararda sonsuza dek beklemenin bilimi',
      concept:
        'Davranışsal finans (Kahneman & Tversky), insanların aynı miktardaki kaybın acısını kazancın hazzından 2 kat güçlü hissettiğini kanıtlamıştır. Bu yüzden amatörler kârdaki işlemi korkuyla erken kapatır, zarardaki işlemde ise "döner" umuduyla bekler.',
      practice:
        'Tam tersini uygula: zarardaki işlemi acımasızca kurala göre kes, kârdaki işlemin hedefine yürümesine izin ver.',
      rule: 'Umut bir yatırım stratejisi değildir; zarar eden pozisyonda umut değil stop-loss çalışır.',
      q1: {
        question: 'Davranışsal finansta "Kayıptan Kaçınma" önyargısı traderı hangi hataya iter?',
        options: [
          'Kârdaki işlemi çok erken kapatıp zarardaki pozisyonu kapatamayarak büyütmeye',
          'Daima 1:5 R:R yakalamaya',
          'Mükemmel stop kullanmaya',
        ],
        correctIndex: 0,
        explanation: 'Zararı realize etmenin psikolojik acısından kaçmak, küçük kayıpları yıkıcı hale getirir.',
      },
      q2: {
        question: 'Bu önyargıyı kırmanın en pratik yolu nedir?',
        options: [
          'İşlemi açarken TP ve SL’yi otomatik girip sürece müdahale etmemek (Set & Forget)',
          'Ekranı saniyede bir yenilemek',
          'Stopu gizlemek',
        ],
        correctIndex: 0,
        explanation: 'Otomatik emirler insan psikolojisinin zayıf anlarını sistem dışına çıkarır.',
      },
    },
    {
      title: 'Profesyonel İşlem Günlüğü (Trading Journal) Tutmak',
      subtitle: 'Kendi hatalarından bedava danışmanlık almak',
      concept:
        'Her işlemin neden açıldığını, hangi stratejiye uyduğunu, sonucunu ve o anki ruh halini kaydetmek 30 işlem sonunda sana hangi kurulumlarda para kazandığını ve hangilerinde para yaktığını röntgen gibi gösterir.',
      practice:
        'Ayarlar menüsündeki "İşlem Geçmişini CSV İndir" ve "Portföy & Raporlar" sekmesi kendi işlem günlüğünü analiz etmen için hazır.',
      rule: 'İyi günlüğe sahip ortalama bir strateji, günlüksüz dahi bir traderı uzun vadede yener.',
      q1: {
        question: 'İşlem günlüğü tutmanın en büyük kazancı nedir?',
        options: [
          'Tekrarlayan kârsız alışkanlıkları ve en verimli stratejini veriye dayalı olarak keşfetmek',
          'Sadece zaman harcamak',
          'Borsa vergisini sıfırlamak',
        ],
        correctIndex: 0,
        explanation: 'Objektif kayıtlar kör noktalarını ortaya çıkarır ve performansı sistematik yükseltir.',
      },
      q2: {
        question: 'İşlem günlüğünde sadece kâr/zarar rakamı değil başka ne not edilmelidir?',
        options: [
          'Giriş sebebi, R:R oranı, plana uyum ve duygusal durum',
          'Sadece bilgisayarın şarj yüzdesi',
          'Hiçbir şey',
        ],
        correctIndex: 0,
        explanation: 'Plana uyulup uyulmadığı, tek bir işlemin kârından çok daha önemli bir kalite metriğidir.',
      },
    },
    {
      title: 'Backtesting ve Forward Testing (Simülasyon Antrenmanı)',
      subtitle: 'Gerçek para riske etmeden 100 işlemlik kanıt üretmek',
      concept:
        'Yeni bir fikri gerçek parayla denemek pahalı bir deneydir. Önce geçmiş veride test edilir (Backtest), ardından Broker Academy gibi gerçek piyasa verili simülatörde en az 50-100 işlemle canlı doğrulanır (Forward Test).',
      practice:
        'Kendi stratejinde art arda 30 simülasyon işleminde pozitif net kâr ve kontrollü drawdown görmeden asla büyük sermayeye geçme.',
      rule: 'Simülasyonda ciddiyetle kazanamayan, gerçek parada duygusal baskı altında hiç kazanamaz.',
      q1: {
        question: 'Forward Testing (canlı veriyle demo simülasyon) neden Backtesting’den sonraki zorunlu adımdır?',
        options: [
          'Canlı piyasa hızını, spreadi ve gerçek zamanlı psikolojiyi risksiz test ettiği için',
          'Backtest her zaman yeterlidir',
          'Komisyon ödemek için',
        ],
        correctIndex: 0,
        explanation: 'Geçmiş grafiğe bakmak kolaydır; canlı akışta sağ tarafı bilmeden karar vermek gerçek beceriyi geliştirir.',
      },
      q2: {
        question: 'Bir stratejinin istatistiksel olarak anlamlı olması için en az kaç işlem örneği önerilir?',
        options: ['2 işlem', 'En az 30–100 işlem', '1 işlem'],
        correctIndex: 1,
        explanation: 'Küçük örneklemler şans etkisinden arındırılamaz; en az 30-100 işlem tutarlılık gösterir.',
      },
    },
    {
      title: 'Algoritmik Düşünme ve Kural Tabanlı Sistem Tasarımı',
      subtitle: 'Eğer X ve Y oluşursa Z uygula — sıfır muğlaklık',
      concept:
        'Kurumsal trading bir sanat değil, tekrarlanabilir bir mühendislik sürecidir. Giriş, çıkış, filtre ve risk kuralları bilgisayar koduna dökülebilecek kadar net ve nesnel olmalıdır.',
      practice:
        '"Fiyat güzel görünüyor" yerine "Fiyat EMA 200 üstünde + RSI 40-50’den döndü + Destekte Yutan Boğa kapandı" şeklinde kesin kurallar yaz.',
      rule: 'Kuralların ne kadar netse, stres altındaki karar yorgunluğun o kadar azalır.',
      q1: {
        question: 'Kural tabanlı (mekanik) bir stratejinin temel özelliği nedir?',
        options: [
          'Aynı grafik koşulunda her zaman aynı nesnel giriş-çıkış kararını üretmesi',
          'O günkü ruh haline göre değişmesi',
          'Stop-loss kullanmaması',
        ],
        correctIndex: 0,
        explanation: 'Nesnel kurallar kişisel önyargıları ve tereddütleri ortadan kaldırır.',
      },
      q2: {
        question: 'Aşağıdakilerden hangisi mekanik bir giriş kuralıdır?',
        options: [
          'İçime doğunca al',
          '4 saatlik mum EMA 21 üzerinde kapanır ve hacim 20-gün ortalamasının 1,5 katını aşarsa al',
          'Arkadaşım söyleyince al',
        ],
        correctIndex: 1,
        explanation: 'Ölçülebilir, doğrulanabilir ve tekrarlanabilir tanımlar mekanik sistem kurar.',
      },
    },
    {
      title: 'Aşırı İşlem (Overtrading) Hastalığı ve Keskin Nişancı Modeli',
      subtitle: 'Günde 20 rastgele işlem mi, haftada 3 kusursuz işlem mi?',
      concept:
        'Ekran başında çok zaman geçirmek sık sık can sıkıntısından işlem açmaya (Overtrading) yol açar. Oysa piyasa zamanın %70’inde yönsüz gürültü üretir; gerçek kâr kalan %30’luk net kurulumlardadır.',
      practice:
        'Günlük maksimum 2-3 işlem kotası belirle; böylece her kurşunu sadece en iyi fırsata saklarsın.',
      rule: 'Makineli tüfek gibi değil, keskin nişancı (sniper) gibi işlem aç.',
      q1: {
        question: 'Overtrading (aşırı sık işlem açma) uzun vadede hesaba ne yapar?',
        options: [
          'Komisyon erozyonu, zihinsel yorgunluk ve düşük kaliteli kurulumlarla sermayeyi tüketir',
          'Garanti zengin eder',
          'Riski sıfırlar',
        ],
        correctIndex: 0,
        explanation: 'Kalitesiz işlemler hem kümülatif komisyon yakar hem de odaklanmayı dağıtır.',
      },
      q2: {
        question: 'Keskin nişancı (Sniper) trader yaklaşımı neyi savunur?',
        options: [
          'Sabırla sadece yüksek olasılıklı A+ kurulumlarda az ama öz işlem açmayı',
          'Her dakika işlemde olmayı',
          'Tüm paritelerde aynı anda pozisyon açmayı',
        ],
        correctIndex: 0,
        explanation: 'Seçici disiplin işlem başına ortalama getiriyi dramatik biçimde yükseltir.',
      },
    },
    {
      title: 'Prop-Firm (Fonlu Hesap) Sınavları ve Kurumsal Kurallar',
      subtitle: 'Başkalarının büyük sermayesini yönetmeye giden yol',
      concept:
        'Prop-Firm (fonlu trading) şirketleri, belirli risk limitlerini aşmadan (genellikle %5 günlük, %10 toplam drawdown sınırı içinde %8-%10 kâr hedefi) istikrar kanıtlayan traderlara 10.000 $–200.000 $ arası sermaye tahsis eder.',
      practice:
        'Broker Academy’de kendi 500.000 ₺ demo kasanı sanki kurumsal bir fon sınavındaymış gibi %5 günlük kayıp kuralıyla yönet.',
      rule: 'Kurumsal fonlar en yüksek getiriyi değil, en düşük riskle istikrarlı getiriyi arar.',
      q1: {
        question: 'Prop-Firm değerlendirme sınavlarında adayların en sık elenme sebebi nedir?',
        options: [
          'Acele ederek günlük/toplam maksimum kayıp (drawdown) kuralını ihlal etmek',
          'Çok düşük risk almak',
          'İşlem günlüğü tutmak',
        ],
        correctIndex: 0,
        explanation: 'Hızlı geçme telaşı yüksek risk alımına ve tek kötü günde elenmeye neden olur.',
      },
      q2: {
        question: 'Bir fon yöneticisi için en değerli performans metriği hangisidir?',
        options: [
          'Riske göre düzeltilmiş istikrarlı getiri (Sharpe oranı ve düşük drawdown)',
          'Tek şanslı 100x işlem',
          'En çok işlem adedi',
        ],
        correctIndex: 0,
        explanation: 'Sermaye sahipleri yüksek dalgalanma yerine öngörülebilir ve korumalı büyüme ister.',
      },
    },
    {
      title: 'Çoklu Strateji Portföyü: Yatırım + Swing + Gün İçi',
      subtitle: 'Üç ayrı kasa ile stres yönetimi',
      concept:
        'Tüm paranı tek stratejiye koymak yerine 3 kova kur: Kova 1 (%60) Uzun Vadeli Spot/Hisse/Altın Sepeti, Kova 2 (%25) Orta Vadeli Swing İşlemleri, Kova 3 (%15) Kısa Vadeli Aktif Vadeli/Kaldıraç Kasası.',
      practice:
        'Kısa vadeli aktif işlem kasan kötü bir hafta geçirse bile uzun vadeli spot sepetin ve pasif gelirlerin toplam servetini korumaya devam eder.',
      rule: 'Uzun vadeli yatırım portföyünle kısa vadeli aktif işlem kasanı asla birbirine karıştırma.',
      q1: {
        question: 'Sermayeyi Uzun Vadeli Yatırım ve Aktif Trading kovalarına ayırmanın faydası nedir?',
        options: [
          'Aktif işlemdeki stresin uzun vadeli servet birikimini bozmasını engellemesi',
          'İşlem hızını azaltması',
          'Vergiyi artırması',
        ],
        correctIndex: 0,
        explanation: 'Ayrılmış bütçeler hem zihinsel dinginlik hem de yapısal finansal güvenlik sağlar.',
      },
      q2: {
        question: 'Aktif vadeli/kaldıraçlı işlemler için toplam net varlığın ne kadarını ayırmak sağlıklıdır?',
        options: ['%100 tamamını', 'Küçük ve kontrollü bir pay (%10–%20)', '%95'],
        correctIndex: 1,
        explanation: 'Yüksek riskli aktif stratejiler toplam servetin küçük bir dilimiyle sınırlı kalmalıdır.',
      },
    },
    {
      title: 'Kriz Yönetimi ve Sürekli Öğrenme Rutini',
      subtitle: 'Haftalık piyasa hazırlığı ve öz değerlendirme',
      concept:
        'Piyasalar her yıl evrilir; 2021’de çalışan bir yaklaşım 2026’da güncellenmeye ihtiyaç duyar. Pazar akşamları 30 dakikalık makro takvim + teknik seviye hazırlığı + geçen haftanın günlüğünü inceleme rutini profesyonelliğin imzasıdır.',
      practice:
        'Her hafta sonunda kazanan ve kaybeden en iyi/en kötü 2 işlemini inceleyip tek bir geliştirme hedefi belirle.',
      rule: 'Piyasada sabit kalan geride kalır; öğrenme hızın sermaye büyüme hızını belirler.',
      q1: {
        question: 'Haftalık pazar akşamı hazırlık rutininde hangi 3 başlık yer almalıdır?',
        options: [
          'Ekonomik takvim (FED/CPI), majör parite destek-direnç haritası ve geçen hafta özeti',
          'Sadece sosyal medya dedikoduları',
          'Hiç hazırlık yapmamak',
        ],
        correctIndex: 0,
        explanation: 'Önceden planlanmış hafta, pazartesi açılışındaki ani dalgalarda soğukkanlılık sağlar.',
      },
      q2: {
        question: 'Kayıpla kapanan ama tüm kurallara %100 uyulan bir işlem "kötü işlem" midir?',
        options: [
          'Hayır, istatistiksel olarak normal ve iyi yönetilmiş bir işlemdir',
          'Evet, strateji derhal çöpe atılmalıdır',
          'Stop koymak hataydı',
        ],
        correctIndex: 0,
        explanation: 'Her iyi stratejide zarar eden işlemler vardır; önemli olan sürece ve risk kuralına sadakattir.',
      },
    },
    {
      title: 'Seviye 12 Final Sınavı: Kıdemli Broker & Fon Direktörü',
      subtitle: '0’dan Profesyonele tam kapsamlı mezuniyet değerlendirmesi',
      concept:
        'Tebrikler! Temel borsa mekaniklerinden Order Book’a, Price Action’dan SMC likidite avına, 125x kaldıraç matematiğinden risk anayasasına, On-Chain’den BIST bilançolarına ve küresel makroya kadar 120 derslik Broker Academy müfredatının zirvesine ulaştın.',
      practice:
        'Artık hem gerçek piyasa verili Pro Terminalde hem de Tycoon Holding Arenasında kurumsal disiplinle servetini yönetmeye hazırsın.',
      rule: 'Gerçek ustalık her hareketi bilmek değil, belirsizliğin içinde riskini kusursuz yönetmektir.',
      q1: {
        question: 'Bir profesyonel brokerın uzun vadeli başarısını belirleyen en kritik üçgen hangisidir?',
        options: [
          'Pozitif beklentili strateji + Demir gibi Risk Yönetimi + Duygusal Disiplin',
          'Yüksek kaldıraç + Şans + Tüyo',
          'Sadece 20 tane indikatör',
        ],
        correctIndex: 0,
        explanation: 'Strateji, risk yönetimi ve psikoloji sacayağı eksik olursa uzun vadeli başarı sürdürülemez.',
      },
      q2: {
        question: 'Aşağıdaki durumlardan hangisinde işlem açmak kurumsal standartlara tam uygundur?',
        options: [
          'Üst zaman dilimi trend yönünde, destek/likidite teyitli, %1,5 riskli ve en az 1:2,5 R:R’li planlı kurulumda',
          'Haber öncesi 100x çapraz marjinle',
          'Stop olduktan hemen sonra intikam amacıyla',
        ],
        correctIndex: 0,
        explanation: 'Konfluans + net risk limiti + yüksek R:R = gerçek profesyonel broker imzası.',
      },
    },
  ],
};

// Flatten all 12 tracks × 10 lessons = 120 full lessons (240 graded exam questions)
export const ACADEMY_MODULES: AcademyModule[] = ACADEMY_TRACKS.flatMap((track) => {
  const lessons = CURRICULUM_DATA[track.id] ?? [];
  const baseRewardTry = 18_000 + track.stageNumber * 12_000;
  const baseRewardXp = 85 + track.stageNumber * 25;

  return lessons.map((spec, idx) => {
    const lessonNum = (track.stageNumber - 1) * 10 + (idx + 1);
    const id = `mod_${String(track.stageNumber).padStart(2, '0')}_${String(idx + 1).padStart(2, '0')}`;
    return {
      id,
      trackId: track.id,
      lessonNumber: lessonNum,
      title: `Ders ${lessonNum}: ${spec.title}`,
      subtitle: spec.subtitle,
      level: track.tier,
      durationMin: 4 + (idx % 5),
      rewardTry: baseRewardTry + idx * 2_500,
      rewardXp: baseRewardXp + idx * 10,
      sections: [
        {
          heading: '1. Kurumsal Kavram ve Mekanizma',
          body: spec.concept,
          keyTakeaway: spec.rule,
        },
        {
          heading: '2. Canlı Piyasa Uygulaması',
          body: spec.practice,
          keyTakeaway: `${track.title} · Ders ${idx + 1}/10 tamamlandığında bir sonraki konuya hazırsın.`,
        },
      ],
      quiz: [spec.q1, spec.q2],
    };
  });
});

export interface ChartPatternChallenge {
  id: string;
  name: string;
  signal: 'Yükseliş (Boğa)' | 'Düşüş (Ayı)' | 'Kararsızlık / Nötr';
  description: string;
  candles: { o: number; h: number; l: number; c: number }[];
}

export const CHART_PATTERN_CHALLENGES: ChartPatternChallenge[] = [
  {
    id: 'pat_hammer',
    name: 'Çekiç (Hammer)',
    signal: 'Yükseliş (Boğa)',
    description:
      'Düşüş sonrasında uzun alt fitil ve üstte küçük gövde bırakır. Satıcıların baskısına rağmen alıcıların dipten sert biçimde kontrolü devraldığını gösterir.',
    candles: [
      { o: 82, h: 86, l: 64, c: 68 },
      { o: 68, h: 72, l: 50, c: 54 },
      { o: 54, h: 56, l: 38, c: 42 },
      { o: 42, h: 46, l: 15, c: 44 },
    ],
  },
  {
    id: 'pat_bull_engulf',
    name: 'Yutan Boğa (Bullish Engulfing)',
    signal: 'Yükseliş (Boğa)',
    description:
      'Önceki kırmızı mumu tamamen gövdesiyle yutan büyük yeşil mum. Kurumsal alıcıların momentumu tek mumda tersine çevirdiğini kanıtlar.',
    candles: [
      { o: 75, h: 80, l: 60, c: 63 },
      { o: 63, h: 66, l: 48, c: 51 },
      { o: 51, h: 53, l: 37, c: 40 },
      { o: 38, h: 64, l: 35, c: 60 },
    ],
  },
  {
    id: 'pat_shooting_star',
    name: 'Kayan Yıldız (Shooting Star)',
    signal: 'Düşüş (Ayı)',
    description:
      'Yükseliş trendi tepesinde çok uzun üst fitil ve dipte küçük gövde. Alıcıların direnci kırmaya çalışıp sert satışla reddedildiğini gösterir.',
    candles: [
      { o: 28, h: 45, l: 25, c: 42 },
      { o: 42, h: 58, l: 40, c: 56 },
      { o: 56, h: 72, l: 53, c: 68 },
      { o: 68, h: 95, l: 64, c: 66 },
    ],
  },
  {
    id: 'pat_bear_engulf',
    name: 'Yutan Ayı (Bearish Engulfing)',
    signal: 'Düşüş (Ayı)',
    description:
      'Direnç bölgesinde önceki yeşil mumu tamamen yutan büyük kırmızı mum. Yükseliş ivmesinin kırıldığını ve satıcıların sahneye çıktığını gösterir.',
    candles: [
      { o: 34, h: 50, l: 32, c: 48 },
      { o: 48, h: 65, l: 45, c: 62 },
      { o: 62, h: 76, l: 60, c: 73 },
      { o: 75, h: 78, l: 46, c: 50 },
    ],
  },
  {
    id: 'pat_doji',
    name: 'Uzun Bacaklı Doji',
    signal: 'Kararsızlık / Nötr',
    description:
      'Açılış ve kapanışın neredeyse aynı seviyede kalıp iki yöne uzun fitil bırakmasıdır. Yön kırılımı öncesi denge ve kararsızlık sinyali verir.',
    candles: [
      { o: 42, h: 54, l: 38, c: 52 },
      { o: 52, h: 64, l: 49, c: 60 },
      { o: 60, h: 68, l: 56, c: 62 },
      { o: 62, h: 86, l: 36, c: 62.5 },
    ],
  },
  {
    id: 'pat_morning_star',
    name: 'Sabah Yıldızı (Morning Star)',
    signal: 'Yükseliş (Boğa)',
    description:
      'Güçlü düşüş mumu sonrası dipte küçük kararsız gövde ve ardından ilk mumun gövdesini geri alan güçlü yeşil mum; yüksek olasılıklı dip dönüşüdür.',
    candles: [
      { o: 84, h: 88, l: 68, c: 72 },
      { o: 72, h: 75, l: 42, c: 46 },
      { o: 43, h: 47, l: 36, c: 41 },
      { o: 44, h: 74, l: 42, c: 70 },
    ],
  },
  {
    id: 'pat_evening_star',
    name: 'Akşam Yıldızı (Evening Star)',
    signal: 'Düşüş (Ayı)',
    description:
      'Yükseliş tepesinde küçük kararsız yıldız mumu ve ardından sert kırmızı mumla tamamlanan üç mumluk kurumsal ayı dönüşüdür.',
    candles: [
      { o: 28, h: 48, l: 25, c: 46 },
      { o: 46, h: 76, l: 44, c: 74 },
      { o: 76, h: 84, l: 72, c: 78 },
      { o: 75, h: 78, l: 44, c: 48 },
    ],
  },
  {
    id: 'pat_three_soldiers',
    name: 'Üç Beyaz Asker (Three White Soldiers)',
    signal: 'Yükseliş (Boğa)',
    description:
      'Art arda gelen, bir öncekinin gövdesinden açılıp yüksekte kapanan üç güçlü yeşil mum. Kurumsal alım ivmesinin net başlangıcıdır.',
    candles: [
      { o: 44, h: 46, l: 24, c: 28 },
      { o: 30, h: 52, l: 28, c: 50 },
      { o: 48, h: 70, l: 46, c: 68 },
      { o: 66, h: 90, l: 64, c: 88 },
    ],
  },
  {
    id: 'pat_three_crows',
    name: 'Üç Kara Karga (Three Black Crows)',
    signal: 'Düşüş (Ayı)',
    description:
      'Zirve sonrası art arda gelen üç uzun kırmızı mum. Alıcıların tamamen çekildiğini ve agresif dağıtım başladığını gösterir.',
    candles: [
      { o: 68, h: 88, l: 66, c: 86 },
      { o: 84, h: 86, l: 62, c: 64 },
      { o: 66, h: 68, l: 42, c: 45 },
      { o: 47, h: 49, l: 20, c: 24 },
    ],
  },
  {
    id: 'pat_dragonfly',
    name: 'Yusufçuk Doji (Dragonfly Doji)',
    signal: 'Yükseliş (Boğa)',
    description:
      'Dip bölgesinde açılış ve kapanışın en tepede birleştiği, çok uzun alt fitilli Doji. Satıcıların tüm çabasının alıcılarca yutulduğunu kanıtlar.',
    candles: [
      { o: 82, h: 85, l: 65, c: 68 },
      { o: 68, h: 70, l: 48, c: 52 },
      { o: 52, h: 55, l: 36, c: 40 },
      { o: 44, h: 45, l: 12, c: 44.5 },
    ],
  },
];
