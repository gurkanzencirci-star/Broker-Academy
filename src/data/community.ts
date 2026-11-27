import { ForumPost } from '../types';

const now = Date.now();
const min = 60_000;
const hr = 60 * min;

export const INITIAL_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post_1',
    author: 'Kaan Demirtaş',
    rankTitle: 'Holding Patronu',
    level: 9,
    category: 'Kaldıraç Stratejisi',
    title: 'BTC 25x İzole Long işleminde Stop-Loss yerleşimi neden hayat kurtardı?',
    content:
      'Dün geceki sert iğnede likidasyon hesaplayıcıdan kontrol edip Stop-Loss\'u likidasyonun %1.2 önüne koydum. Çapraz marjin kullanan birçok kişi tasfiye olurken sadece %1.5 riskle pozisyonu koruyup yukarı kırılımda +48% ROE aldım. Yüksek kaldıraçta disiplin her şeydir.',
    attachedTrade: {
      symbol: 'BTC',
      side: 'LONG',
      leverage: 25,
      pnlPct: 48.4,
      pnlTry: 342_500,
    },
    likes: 47,
    createdAt: now - 35 * min,
    comments: [
      {
        id: 'c_1',
        author: 'Selin Kaya',
        rankTitle: 'Borsa Kurdu',
        text: 'Tebrikler! Özellikle 20x üstünde izole marjin + net SL koymadan işlem açmak kumar oluyor.',
        createdAt: now - 22 * min,
      },
      {
        id: 'c_2',
        author: 'Mert Yılmaz',
        rankTitle: 'Teknik Analist',
        text: 'EMA 9/21 kesişimi 15 dakikalıkta çok temiz onay verdi, ben de 15x ile eşlik ettim.',
        createdAt: now - 14 * min,
      },
    ],
  },
  {
    id: 'post_2',
    author: 'Elif Arslan',
    rankTitle: 'Fon Direktörü',
    level: 8,
    category: 'BIST Gündem',
    title: 'THYAO & ASELS ağırlıklı BIST sepetim + Savunma Sanayii yatırımı',
    content:
      'BIST tarafında savunma ve havacılık bilançoları güçlü duruyor. Spot portföyümün %40\'ını THYAO ve ASELS\'e ayırıp kalan nakit akışıyla İmparatorluk bölümünde İHA/SİHA tesisi kurdum. Hem spot temettü/değer artışı hem günlük pasif nakit akışı mükemmel denge kuruyor.',
    attachedTrade: {
      symbol: 'ASELS',
      side: 'SPOT',
      pnlPct: 14.2,
      pnlTry: 198_000,
    },
    likes: 34,
    createdAt: now - 2 * hr,
    comments: [
      {
        id: 'c_3',
        author: 'Burak Öztürk',
        rankTitle: 'Portföy Yöneticisi',
        text: 'Pasif gelir tesislerini erken kurmak gerçekten kasayı çok hızlı büyütüyor, ben de GES santralinden sonra AVM açtım.',
        createdAt: now - 1 * hr,
      },
    ],
  },
  {
    id: 'post_3',
    author: 'Emre Çelik',
    rankTitle: 'Kaldıraç Ustası',
    level: 5,
    category: 'Teknik Analiz',
    title: 'SOL & SUI paritelerinde Bollinger Sıkışması + RSI Uyumsuzluğu',
    content:
      '4 saatlik grafikte Bollinger bantları son 2 haftanın en dar aralığına girdi. RSI 48 civarında yatay toplama yapıyor. Hacim patlamasıyla birlikte kırılım yönüne 10x pozisyon planlıyorum. Risk/Ödül oranımı 1:3 olacak şekilde hesaplayıcıda test ettim.',
    attachedTrade: {
      symbol: 'SOL',
      side: 'LONG',
      leverage: 10,
      pnlPct: 26.8,
      pnlTry: 112_000,
    },
    likes: 29,
    createdAt: now - 5 * hr,
    comments: [],
  },
  {
    id: 'post_4',
    author: 'Zeynep Aksoy',
    rankTitle: 'Finans İmparatoru',
    level: 10,
    category: 'İmparatorluk',
    title: 'Holding Kulesi ve Kulüp Başkanlığı sonrası günlük pasif gelir stratejim',
    content:
      'Ofisi Holding Kulesi\'ne (Seviye 6) çıkardığınızda komisyonlar %60 düşüyor ve tüm şirketlerin günlük geliri +%55 artıyor. Ardından bir spor kulübü satın aldığınızda her gün kasaya devasa sabit nakit akışı giriyor; bu sayede borsada strese girmeden büyük fırsatları bekleyebiliyorsunuz.',
    likes: 63,
    createdAt: now - 9 * hr,
    comments: [
      {
        id: 'c_4',
        author: 'Deniz Karahan',
        rankTitle: 'Günlük Trader',
        text: 'Şu an Portföy Yönetim Merkezindeyim, hedefim 100M barajını geçip ilk spor kulübünü almak!',
        createdAt: now - 6 * hr,
      },
    ],
  },
];

export interface LeaderboardEntry {
  id: string;
  name: string;
  title: string;
  level: number;
  netWorthTry: number;
  winRatePct: number;
  companiesCount: number;
  officeName: string;
}

export const GLOBAL_LEADERBOARD_RIVALS: LeaderboardEntry[] = [
  {
    id: 'lb_1',
    name: 'Zeynep Aksoy',
    title: 'Küresel Finans Mimarı',
    level: 12,
    netWorthTry: 14_850_000_000,
    winRatePct: 74.2,
    companiesCount: 14,
    officeName: 'Global Finans Genel Merkezi',
  },
  {
    id: 'lb_2',
    name: 'Gürkan Barış Z.',
    title: 'Uluslararası Sermaye Lideri',
    level: 11,
    netWorthTry: 6_420_000_000,
    winRatePct: 71.8,
    companiesCount: 12,
    officeName: 'Global Finans Genel Merkezi',
  },
  {
    id: 'lb_3',
    name: 'Kaan Demirtaş',
    title: 'Holding Yönetim Kurulu Başkanı',
    level: 10,
    netWorthTry: 2_190_000_000,
    winRatePct: 68.5,
    companiesCount: 9,
    officeName: 'Global Finans Genel Merkezi',
  },
  {
    id: 'lb_4',
    name: 'Elif Arslan',
    title: 'Yatırım Bankası CEO',
    level: 9,
    netWorthTry: 685_000_000,
    winRatePct: 66.1,
    companiesCount: 7,
    officeName: 'Kurumsal Yatırım Bankası',
  },
  {
    id: 'lb_5',
    name: 'Burak Öztürk',
    title: 'Baş Yatırım Direktörü',
    level: 8,
    netWorthTry: 194_000_000,
    winRatePct: 63.4,
    companiesCount: 5,
    officeName: 'Portföy Yönetim Merkezi',
  },
  {
    id: 'lb_6',
    name: 'Selin Kaya',
    title: 'Hedge Fon Yöneticisi',
    level: 7,
    netWorthTry: 48_500_000,
    winRatePct: 61.0,
    companiesCount: 4,
    officeName: 'Portföy Yönetim Merkezi',
  },
  {
    id: 'lb_7',
    name: 'Emre Çelik',
    title: 'Kıdemli Portföy Yöneticisi',
    level: 5,
    netWorthTry: 8_200_000,
    winRatePct: 58.2,
    companiesCount: 2,
    officeName: 'Butik Yatırım Ofisi',
  },
  {
    id: 'lb_8',
    name: 'Mert Yılmaz',
    title: 'Piyasa Stratejisti',
    level: 4,
    netWorthTry: 2_350_000,
    winRatePct: 55.6,
    companiesCount: 1,
    officeName: 'Bağımsız Analist Ofisi',
  },
];
