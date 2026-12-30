/* TabiKit JP — Shinkansen Luggage, Yamato TA-Q-BIN, Nov 2026 Tax-Free & Room Controls
 * Zero dependencies. Works offline. State synced to URL query/hash.
 * Rates verified 2026-12-29 from primary sources (JR Central, JR East, Yamato Transport, MLIT/NTA).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./appliances.js'));
  } else {
    root.TabiKitApp = factory(root.TabiKitAppliances);
  }
}(typeof self !== 'undefined' ? self : this, function (Appliances) {
  'use strict';

  const CONFIG = {
    verifiedDate: '2026-12-29',
    fxJpyPerUsd: 155,
    b2bUrl: 'https://oppo2357.github.io/yadoguide-studio/',
    affiliateLinks: {
      // Replace url + set isAffiliate: true when Travelpayouts / Klook / Agoda affiliate links go live:
      shinkansenBooking: {
        url: 'https://smart-ex.jp/en/index.php',
        isAffiliate: false,
        officialDisclosure: 'Official JR SmartEX page. No commission.'
      },
      luggageDelivery: {
        url: 'https://www.kuronekoyamato.co.jp/ytc/en/send/services/hands-freetravel/',
        isAffiliate: false,
        officialDisclosure: 'Official Yamato Transport page. No commission.'
      },
      airportTransfer: {
        url: 'https://www.japan.travel/en/plan/airport-access/',
        isAffiliate: false,
        officialDisclosure: 'Official Japan National Tourism Organization guide. No commission.'
      },
      esim: {
        url: 'https://www.japan.travel/en/plan/getting-connected/',
        isAffiliate: false,
        officialDisclosure: '(official guide, no commission)'
      }
    },
    productLinks: {
      // Live Stripe Payment Link (prod_Vtfds5NDbFpeL9 / price_1UrsI7RHQtjPL2bEZZyUub43 / plink_1UrsIIRHQtjPL2bERP8bRQfF)
      survivalPack: 'https://buy.stripe.com/8x2bJ3brm15UdXjbqX7AI00'
    }
  };

  const ALLOWED_LINES = ['auto', 'tokaido_sanyo_kyushu', 'jr_east', 'jr_west_hokuriku', 'non_shinkansen'];

  const CITIES = {
    tokyo: { label: 'Tokyo (Kanto)', yamatoOrigin: '関東', yamatoDest: 'kanto', pref: 'tokyo', singlePref: true },
    hakone: { label: 'Hakone / Yokohama (Kanto)', yamatoOrigin: '関東', yamatoDest: 'kanto', pref: 'kanagawa', singlePref: true },
    nagano: { label: 'Nagano (Shinetsu)', yamatoOrigin: '信越', yamatoDest: 'shinetsu', pref: 'nagano', singlePref: true },
    sendai: { label: 'Sendai (Tohoku)', yamatoOrigin: '南東北', yamatoDest: 'minamitohoku', pref: 'miyagi', singlePref: true },
    nagoya: { label: 'Nagoya (Chubu)', yamatoOrigin: '中部', yamatoDest: 'chubu', pref: 'aichi', singlePref: true },
    kanazawa: { label: 'Kanazawa (Hokuriku)', yamatoOrigin: '北陸', yamatoDest: 'hokuriku', pref: 'ishikawa', singlePref: true },
    kansai: { label: 'Kyoto / Osaka (Kansai)', yamatoOrigin: '関西', yamatoDest: 'kansai', pref: 'kansai_multi', singlePref: false },
    hiroshima: { label: 'Hiroshima (Chugoku)', yamatoOrigin: '中国', yamatoDest: 'chugoku', pref: 'hiroshima', singlePref: true },
    fukuoka: { label: 'Fukuoka (Kyushu)', yamatoOrigin: '九州', yamatoDest: 'kyushu', pref: 'fukuoka', singlePref: true },
    sapporo: { label: 'Sapporo (Hokkaido)', yamatoOrigin: '北海道', yamatoDest: 'hokkaido', pref: 'hokkaido', singlePref: true }
  };

  // Verbatim official Yamato TA-Q-BIN cash tax-included rates (JPY), verified 2026-12-29
  // Source: https://www.kuronekoyamato.co.jp/ytc/search/estimate/kanto.html
  const YAMATO_RATES = {
    '北海道': {
      '60': { same_pref: 790, hokkaido: 940, kitatohoku: 1190, minamitohoku: 1320, kanto: 1460, shinetsu: 1460, hokuriku: 1610, chubu: 1610, kansai: 1920, chugoku: 2070, shikoku: 2070, kyushu: 2340, okinawa: 2340 },
      '80': { same_pref: 1090, hokkaido: 1230, kitatohoku: 1480, minamitohoku: 1610, kanto: 1740, shinetsu: 1740, hokuriku: 1900, chubu: 1900, kansai: 2200, chugoku: 2360, shikoku: 2360, kyushu: 2620, okinawa: 2950 },
      '100': { same_pref: 1410, hokkaido: 1530, kitatohoku: 1790, minamitohoku: 1920, kanto: 2050, shinetsu: 2050, hokuriku: 2200, chubu: 2200, kansai: 2510, chugoku: 2670, shikoku: 2670, kyushu: 2930, okinawa: 3590 },
      '120': { same_pref: 1730, hokkaido: 2040, kitatohoku: 2310, minamitohoku: 2460, kanto: 2610, shinetsu: 2610, hokuriku: 2780, chubu: 2780, kansai: 3120, chugoku: 3280, shikoku: 3280, kyushu: 3580, okinawa: 4240 },
      '140': { same_pref: 2090, hokkaido: 2630, kitatohoku: 2930, minamitohoku: 3100, kanto: 3250, shinetsu: 3250, hokuriku: 3440, chubu: 3440, kansai: 3810, chugoku: 3990, shikoku: 3990, kyushu: 4310, okinawa: 4910 },
      '160': { same_pref: 2410, hokkaido: 3020, kitatohoku: 3320, minamitohoku: 3480, kanto: 3630, shinetsu: 3630, hokuriku: 3820, chubu: 3820, kansai: 4180, chugoku: 4370, shikoku: 4370, kyushu: 4690, okinawa: 5560 },
      '180': { same_pref: 3030, hokkaido: 3680, kitatohoku: 4900, minamitohoku: 5060, kanto: 5220, shinetsu: 5220, hokuriku: 6460, chubu: 6460, kansai: 6820, chugoku: 7410, shikoku: 7410, kyushu: 7860, okinawa: 9080 },
      '200': { same_pref: 3690, hokkaido: 4470, kitatohoku: 6220, minamitohoku: 6380, kanto: 6540, shinetsu: 6540, hokuriku: 8050, chubu: 8050, kansai: 8410, chugoku: 9320, shikoku: 9320, kyushu: 9770, okinawa: 10730 }
    },
    '北東北': {
      '60': { same_pref: 790, hokkaido: 1190, kitatohoku: 940, minamitohoku: 940, kanto: 1060, shinetsu: 1060, hokuriku: 1190, chubu: 1190, kansai: 1320, chugoku: 1460, shikoku: 1460, kyushu: 1760, okinawa: 1920 },
      '80': { same_pref: 1090, hokkaido: 1480, kitatohoku: 1230, minamitohoku: 1230, kanto: 1350, shinetsu: 1350, hokuriku: 1480, chubu: 1480, kansai: 1610, chugoku: 1740, shikoku: 1740, kyushu: 2050, okinawa: 2530 },
      '100': { same_pref: 1410, hokkaido: 1790, kitatohoku: 1530, minamitohoku: 1530, kanto: 1650, shinetsu: 1650, hokuriku: 1790, chubu: 1790, kansai: 1920, chugoku: 2050, shikoku: 2050, kyushu: 2360, okinawa: 3170 },
      '120': { same_pref: 1730, hokkaido: 2310, kitatohoku: 2040, minamitohoku: 2040, kanto: 2170, shinetsu: 2170, hokuriku: 2310, chubu: 2310, kansai: 2460, chugoku: 2610, shikoku: 2610, kyushu: 2940, okinawa: 3820 },
      '140': { same_pref: 2090, hokkaido: 2930, kitatohoku: 2630, minamitohoku: 2630, kanto: 2780, shinetsu: 2780, hokuriku: 2930, chubu: 2930, kansai: 3100, chugoku: 3250, shikoku: 3250, kyushu: 3620, okinawa: 4490 },
      '160': { same_pref: 2410, hokkaido: 3320, kitatohoku: 3020, minamitohoku: 3020, kanto: 3160, shinetsu: 3160, hokuriku: 3320, chubu: 3320, kansai: 3480, chugoku: 3630, shikoku: 3630, kyushu: 4010, okinawa: 5140 },
      '180': { same_pref: 3030, hokkaido: 4900, kitatohoku: 3680, minamitohoku: 3680, kanto: 4480, shinetsu: 4480, hokuriku: 4900, chubu: 4900, kansai: 5060, chugoku: 5220, shikoku: 5220, kyushu: 6650, okinawa: 8550 },
      '200': { same_pref: 3690, hokkaido: 6220, kitatohoku: 4470, minamitohoku: 4470, kanto: 5410, shinetsu: 5410, hokuriku: 6220, chubu: 6220, kansai: 6380, chugoku: 6540, shikoku: 6540, kyushu: 8230, okinawa: 10200 }
    },
    '南東北': {
      '60': { same_pref: 790, hokkaido: 1320, kitatohoku: 940, minamitohoku: 940, kanto: 940, shinetsu: 940, hokuriku: 1060, chubu: 1060, kansai: 1190, chugoku: 1460, shikoku: 1460, kyushu: 1760, okinawa: 1760 },
      '80': { same_pref: 1090, hokkaido: 1610, kitatohoku: 1230, minamitohoku: 1230, kanto: 1230, shinetsu: 1230, hokuriku: 1350, chubu: 1350, kansai: 1480, chugoku: 1740, shikoku: 1740, kyushu: 2050, okinawa: 2380 },
      '100': { same_pref: 1410, hokkaido: 1920, kitatohoku: 1530, minamitohoku: 1530, kanto: 1530, shinetsu: 1530, hokuriku: 1650, chubu: 1650, kansai: 1790, chugoku: 2050, shikoku: 2050, kyushu: 2360, okinawa: 3020 },
      '120': { same_pref: 1730, hokkaido: 2460, kitatohoku: 2040, minamitohoku: 2040, kanto: 2040, shinetsu: 2040, hokuriku: 2170, chubu: 2170, kansai: 2310, chugoku: 2610, shikoku: 2610, kyushu: 2940, okinawa: 3670 },
      '140': { same_pref: 2090, hokkaido: 3100, kitatohoku: 2630, minamitohoku: 2630, kanto: 2630, shinetsu: 2630, hokuriku: 2780, chubu: 2780, kansai: 2930, chugoku: 3250, shikoku: 3250, kyushu: 3620, okinawa: 4340 },
      '160': { same_pref: 2410, hokkaido: 3480, kitatohoku: 3020, minamitohoku: 3020, kanto: 3020, shinetsu: 3020, hokuriku: 3160, chubu: 3160, kansai: 3320, chugoku: 3630, shikoku: 3630, kyushu: 4010, okinawa: 4990 },
      '180': { same_pref: 3030, hokkaido: 5060, kitatohoku: 3680, minamitohoku: 3680, kanto: 3680, shinetsu: 3680, hokuriku: 4480, chubu: 4480, kansai: 4900, chugoku: 5220, shikoku: 5220, kyushu: 6650, okinawa: 8290 },
      '200': { same_pref: 3690, hokkaido: 6380, kitatohoku: 4470, minamitohoku: 4470, kanto: 4470, shinetsu: 4470, hokuriku: 5410, chubu: 5410, kansai: 6220, chugoku: 6540, shikoku: 6540, kyushu: 8230, okinawa: 9940 }
    },
    '関東': {
      '60': { same_pref: 790, hokkaido: 1460, kitatohoku: 1060, minamitohoku: 940, kanto: 940, shinetsu: 940, hokuriku: 940, chubu: 940, kansai: 1060, chugoku: 1190, shikoku: 1190, kyushu: 1460, okinawa: 1460 },
      '80': { same_pref: 1090, hokkaido: 1740, kitatohoku: 1350, minamitohoku: 1230, kanto: 1230, shinetsu: 1230, hokuriku: 1230, chubu: 1230, kansai: 1350, chugoku: 1480, shikoku: 1480, kyushu: 1740, okinawa: 2070 },
      '100': { same_pref: 1410, hokkaido: 2050, kitatohoku: 1650, minamitohoku: 1530, kanto: 1530, shinetsu: 1530, hokuriku: 1530, chubu: 1530, kansai: 1650, chugoku: 1790, shikoku: 1790, kyushu: 2050, okinawa: 2710 },
      '120': { same_pref: 1730, hokkaido: 2610, kitatohoku: 2170, minamitohoku: 2040, kanto: 2040, shinetsu: 2040, hokuriku: 2040, chubu: 2040, kansai: 2170, chugoku: 2310, shikoku: 2310, kyushu: 2610, okinawa: 3360 },
      '140': { same_pref: 2090, hokkaido: 3250, kitatohoku: 2780, minamitohoku: 2630, kanto: 2630, shinetsu: 2630, hokuriku: 2630, chubu: 2630, kansai: 2780, chugoku: 2930, shikoku: 2930, kyushu: 3250, okinawa: 4030 },
      '160': { same_pref: 2410, hokkaido: 3630, kitatohoku: 3160, minamitohoku: 3020, kanto: 3020, shinetsu: 3020, hokuriku: 3020, chubu: 3020, kansai: 3160, chugoku: 3320, shikoku: 3320, kyushu: 3630, okinawa: 4680 },
      '180': { same_pref: 3030, hokkaido: 5220, kitatohoku: 4480, minamitohoku: 3680, kanto: 3680, shinetsu: 3680, hokuriku: 3680, chubu: 3680, kansai: 4480, chugoku: 4900, shikoku: 4900, kyushu: 5220, okinawa: 7210 },
      '200': { same_pref: 3690, hokkaido: 6540, kitatohoku: 5410, minamitohoku: 4470, kanto: 4470, shinetsu: 4470, hokuriku: 4470, chubu: 4470, kansai: 5410, chugoku: 6220, shikoku: 6220, kyushu: 6540, okinawa: 8860 }
    },
    '信越': {
      '60': { same_pref: 790, hokkaido: 1460, kitatohoku: 1060, minamitohoku: 940, kanto: 940, shinetsu: 940, hokuriku: 940, chubu: 940, kansai: 1060, chugoku: 1190, shikoku: 1190, kyushu: 1460, okinawa: 1610 },
      '80': { same_pref: 1090, hokkaido: 1740, kitatohoku: 1350, minamitohoku: 1230, kanto: 1230, shinetsu: 1230, hokuriku: 1230, chubu: 1230, kansai: 1350, chugoku: 1480, shikoku: 1480, kyushu: 1740, okinawa: 2230 },
      '100': { same_pref: 1410, hokkaido: 2050, kitatohoku: 1650, minamitohoku: 1530, kanto: 1530, shinetsu: 1530, hokuriku: 1530, chubu: 1530, kansai: 1650, chugoku: 1790, shikoku: 1790, kyushu: 2050, okinawa: 2860 },
      '120': { same_pref: 1730, hokkaido: 2610, kitatohoku: 2170, minamitohoku: 2040, kanto: 2040, shinetsu: 2040, hokuriku: 2040, chubu: 2040, kansai: 2170, chugoku: 2310, shikoku: 2310, kyushu: 2610, okinawa: 3510 },
      '140': { same_pref: 2090, hokkaido: 3250, kitatohoku: 2780, minamitohoku: 2630, kanto: 2630, shinetsu: 2630, hokuriku: 2630, chubu: 2630, kansai: 2780, chugoku: 2930, shikoku: 2930, kyushu: 3250, okinawa: 4180 },
      '160': { same_pref: 2410, hokkaido: 3630, kitatohoku: 3160, minamitohoku: 3020, kanto: 3020, shinetsu: 3020, hokuriku: 3020, chubu: 3020, kansai: 3160, chugoku: 3320, shikoku: 3320, kyushu: 3630, okinawa: 4830 },
      '180': { same_pref: 3030, hokkaido: 5220, kitatohoku: 4480, minamitohoku: 3680, kanto: 3680, shinetsu: 3680, hokuriku: 3680, chubu: 3680, kansai: 4480, chugoku: 4900, shikoku: 4900, kyushu: 5220, okinawa: 8020 },
      '200': { same_pref: 3690, hokkaido: 6540, kitatohoku: 5410, minamitohoku: 4470, kanto: 4470, shinetsu: 4470, hokuriku: 4470, chubu: 4470, kansai: 5410, chugoku: 6220, shikoku: 6220, kyushu: 6540, okinawa: 9670 }
    },
    '北陸': {
      '60': { same_pref: 790, hokkaido: 1610, kitatohoku: 1190, minamitohoku: 1060, kanto: 940, shinetsu: 940, hokuriku: 940, chubu: 940, kansai: 940, chugoku: 1060, shikoku: 1060, kyushu: 1190, okinawa: 1610 },
      '80': { same_pref: 1090, hokkaido: 1900, kitatohoku: 1480, minamitohoku: 1350, kanto: 1230, shinetsu: 1230, hokuriku: 1230, chubu: 1230, kansai: 1230, chugoku: 1350, shikoku: 1350, kyushu: 1480, okinawa: 2230 },
      '100': { same_pref: 1410, hokkaido: 2200, kitatohoku: 1790, minamitohoku: 1650, kanto: 1530, shinetsu: 1530, hokuriku: 1530, chubu: 1530, kansai: 1530, chugoku: 1650, shikoku: 1650, kyushu: 1790, okinawa: 2860 },
      '120': { same_pref: 1730, hokkaido: 2780, kitatohoku: 2310, minamitohoku: 2170, kanto: 2040, shinetsu: 2040, hokuriku: 2040, chubu: 2040, kansai: 2040, chugoku: 2170, shikoku: 2170, kyushu: 2310, okinawa: 3510 },
      '140': { same_pref: 2090, hokkaido: 3440, kitatohoku: 2930, minamitohoku: 2780, kanto: 2630, shinetsu: 2630, hokuriku: 2630, chubu: 2630, kansai: 2630, chugoku: 2780, shikoku: 2780, kyushu: 2930, okinawa: 4180 },
      '160': { same_pref: 2410, hokkaido: 3820, kitatohoku: 3320, minamitohoku: 3160, kanto: 3020, shinetsu: 3020, hokuriku: 3020, chubu: 3020, kansai: 3020, chugoku: 3160, shikoku: 3160, kyushu: 3320, okinawa: 4830 },
      '180': { same_pref: 3030, hokkaido: 6460, kitatohoku: 4900, minamitohoku: 4480, kanto: 3680, shinetsu: 3680, hokuriku: 3680, chubu: 3680, kansai: 3680, chugoku: 4480, shikoku: 4480, kyushu: 4900, okinawa: 8020 },
      '200': { same_pref: 3690, hokkaido: 8050, kitatohoku: 6220, minamitohoku: 5410, kanto: 4470, shinetsu: 4470, hokuriku: 4470, chubu: 4470, kansai: 4470, chugoku: 5410, shikoku: 5410, kyushu: 6220, okinawa: 9670 }
    },
    '中部': {
      '60': { same_pref: 790, hokkaido: 1610, kitatohoku: 1190, minamitohoku: 1060, kanto: 940, shinetsu: 940, hokuriku: 940, chubu: 940, kansai: 940, chugoku: 1060, shikoku: 1060, kyushu: 1190, okinawa: 1460 },
      '80': { same_pref: 1090, hokkaido: 1900, kitatohoku: 1480, minamitohoku: 1350, kanto: 1230, shinetsu: 1230, hokuriku: 1230, chubu: 1230, kansai: 1230, chugoku: 1350, shikoku: 1350, kyushu: 1480, okinawa: 2070 },
      '100': { same_pref: 1410, hokkaido: 2200, kitatohoku: 1790, minamitohoku: 1650, kanto: 1530, shinetsu: 1530, hokuriku: 1530, chubu: 1530, kansai: 1530, chugoku: 1650, shikoku: 1650, kyushu: 1790, okinawa: 2710 },
      '120': { same_pref: 1730, hokkaido: 2780, kitatohoku: 2310, minamitohoku: 2170, kanto: 2040, shinetsu: 2040, hokuriku: 2040, chubu: 2040, kansai: 2040, chugoku: 2170, shikoku: 2170, kyushu: 2310, okinawa: 3360 },
      '140': { same_pref: 2090, hokkaido: 3440, kitatohoku: 2930, minamitohoku: 2780, kanto: 2630, shinetsu: 2630, hokuriku: 2630, chubu: 2630, kansai: 2630, chugoku: 2780, shikoku: 2780, kyushu: 2930, okinawa: 4030 },
      '160': { same_pref: 2410, hokkaido: 3820, kitatohoku: 3320, minamitohoku: 3160, kanto: 3020, shinetsu: 3020, hokuriku: 3020, chubu: 3020, kansai: 3020, chugoku: 3160, shikoku: 3160, kyushu: 3320, okinawa: 4680 },
      '180': { same_pref: 3030, hokkaido: 6460, kitatohoku: 4900, minamitohoku: 4480, kanto: 3680, shinetsu: 3680, hokuriku: 3680, chubu: 3680, kansai: 3680, chugoku: 4480, shikoku: 4480, kyushu: 4900, okinawa: 7210 },
      '200': { same_pref: 3690, hokkaido: 8050, kitatohoku: 6220, minamitohoku: 5410, kanto: 4470, shinetsu: 4470, hokuriku: 4470, chubu: 4470, kansai: 4470, chugoku: 5410, shikoku: 5410, kyushu: 6220, okinawa: 8860 }
    },
    '関西': {
      '60': { same_pref: 790, hokkaido: 1920, kitatohoku: 1320, minamitohoku: 1190, kanto: 1060, shinetsu: 1060, hokuriku: 940, chubu: 940, kansai: 940, chugoku: 940, shikoku: 940, kyushu: 1060, okinawa: 1460 },
      '80': { same_pref: 1090, hokkaido: 2200, kitatohoku: 1610, minamitohoku: 1480, kanto: 1350, shinetsu: 1350, hokuriku: 1230, chubu: 1230, kansai: 1230, chugoku: 1230, shikoku: 1230, kyushu: 1350, okinawa: 2070 },
      '100': { same_pref: 1410, hokkaido: 2510, kitatohoku: 1920, minamitohoku: 1790, kanto: 1650, shinetsu: 1650, hokuriku: 1530, chubu: 1530, kansai: 1530, chugoku: 1530, shikoku: 1530, kyushu: 1650, okinawa: 2710 },
      '120': { same_pref: 1730, hokkaido: 3120, kitatohoku: 2460, minamitohoku: 2310, kanto: 2170, shinetsu: 2170, hokuriku: 2040, chubu: 2040, kansai: 2040, chugoku: 2040, shikoku: 2040, kyushu: 2170, okinawa: 3360 },
      '140': { same_pref: 2090, hokkaido: 3810, kitatohoku: 3100, minamitohoku: 2930, kanto: 2780, shinetsu: 2780, hokuriku: 2630, chubu: 2630, kansai: 2630, chugoku: 2630, shikoku: 2630, kyushu: 2780, okinawa: 4030 },
      '160': { same_pref: 2410, hokkaido: 4180, kitatohoku: 3480, minamitohoku: 3320, kanto: 3160, shinetsu: 3160, hokuriku: 3020, chubu: 3020, kansai: 3020, chugoku: 3020, shikoku: 3020, kyushu: 3160, okinawa: 4680 },
      '180': { same_pref: 3030, hokkaido: 6820, kitatohoku: 5060, minamitohoku: 4900, kanto: 4480, shinetsu: 4480, hokuriku: 3680, chubu: 3680, kansai: 3680, chugoku: 3680, shikoku: 3680, kyushu: 4480, okinawa: 7210 },
      '200': { same_pref: 3690, hokkaido: 8410, kitatohoku: 6380, minamitohoku: 6220, kanto: 5410, shinetsu: 5410, hokuriku: 4470, chubu: 4470, kansai: 4470, chugoku: 4470, shikoku: 4470, kyushu: 5410, okinawa: 8860 }
    },
    '中国': {
      '60': { same_pref: 790, hokkaido: 2070, kitatohoku: 1460, minamitohoku: 1460, kanto: 1190, shinetsu: 1190, hokuriku: 1060, chubu: 1060, kansai: 940, chugoku: 940, shikoku: 940, kyushu: 940, okinawa: 1460 },
      '80': { same_pref: 1090, hokkaido: 2360, kitatohoku: 1740, minamitohoku: 1740, kanto: 1480, shinetsu: 1480, hokuriku: 1350, chubu: 1350, kansai: 1230, chugoku: 1230, shikoku: 1230, kyushu: 1230, okinawa: 2070 },
      '100': { same_pref: 1410, hokkaido: 2670, kitatohoku: 2050, minamitohoku: 2050, kanto: 1790, shinetsu: 1790, hokuriku: 1650, chubu: 1650, kansai: 1530, chugoku: 1530, shikoku: 1530, kyushu: 1530, okinawa: 2710 },
      '120': { same_pref: 1730, hokkaido: 3280, kitatohoku: 2610, minamitohoku: 2610, kanto: 2310, shinetsu: 2310, hokuriku: 2170, chubu: 2170, kansai: 2040, chugoku: 2040, shikoku: 2040, kyushu: 2040, okinawa: 3360 },
      '140': { same_pref: 2090, hokkaido: 3990, kitatohoku: 3250, minamitohoku: 3250, kanto: 2930, shinetsu: 2930, hokuriku: 2780, chubu: 2780, kansai: 2630, chugoku: 2630, shikoku: 2630, kyushu: 2630, okinawa: 4030 },
      '160': { same_pref: 2410, hokkaido: 4370, kitatohoku: 3630, minamitohoku: 3630, kanto: 3320, shinetsu: 3320, hokuriku: 3160, chubu: 3160, kansai: 3020, chugoku: 3020, shikoku: 3020, kyushu: 3020, okinawa: 4680 },
      '180': { same_pref: 3030, hokkaido: 7410, kitatohoku: 5220, minamitohoku: 5220, kanto: 4900, shinetsu: 4900, hokuriku: 4480, chubu: 4480, kansai: 3680, chugoku: 3680, shikoku: 3680, kyushu: 3680, okinawa: 7210 },
      '200': { same_pref: 3690, hokkaido: 9320, kitatohoku: 6540, minamitohoku: 6540, kanto: 6220, shinetsu: 6220, hokuriku: 5410, chubu: 5410, kansai: 4470, chugoku: 4470, shikoku: 4470, kyushu: 4470, okinawa: 8860 }
    },
    '四国': {
      '60': { same_pref: 790, hokkaido: 2070, kitatohoku: 1460, minamitohoku: 1460, kanto: 1190, shinetsu: 1190, hokuriku: 1060, chubu: 1060, kansai: 940, chugoku: 940, shikoku: 940, kyushu: 1060, okinawa: 1460 },
      '80': { same_pref: 1090, hokkaido: 2360, kitatohoku: 1740, minamitohoku: 1740, kanto: 1480, shinetsu: 1480, hokuriku: 1350, chubu: 1350, kansai: 1230, chugoku: 1230, shikoku: 1230, kyushu: 1350, okinawa: 2070 },
      '100': { same_pref: 1410, hokkaido: 2670, kitatohoku: 2050, minamitohoku: 2050, kanto: 1790, shinetsu: 1790, hokuriku: 1650, chubu: 1650, kansai: 1530, chugoku: 1530, shikoku: 1530, kyushu: 1650, okinawa: 2710 },
      '120': { same_pref: 1730, hokkaido: 3280, kitatohoku: 2610, minamitohoku: 2610, kanto: 2310, shinetsu: 2310, hokuriku: 2170, chubu: 2170, kansai: 2040, chugoku: 2040, shikoku: 2040, kyushu: 2170, okinawa: 3360 },
      '140': { same_pref: 2090, hokkaido: 3990, kitatohoku: 3250, minamitohoku: 3250, kanto: 2930, shinetsu: 2930, hokuriku: 2780, chubu: 2780, kansai: 2630, chugoku: 2630, shikoku: 2630, kyushu: 2780, okinawa: 4030 },
      '160': { same_pref: 2410, hokkaido: 4370, kitatohoku: 3630, minamitohoku: 3630, kanto: 3320, shinetsu: 3320, hokuriku: 3160, chubu: 3160, kansai: 3020, chugoku: 3020, shikoku: 3020, kyushu: 3160, okinawa: 4680 },
      '180': { same_pref: 3030, hokkaido: 7410, kitatohoku: 5220, minamitohoku: 5220, kanto: 4900, shinetsu: 4900, hokuriku: 4480, chubu: 4480, kansai: 3680, chugoku: 3680, shikoku: 3680, kyushu: 4480, okinawa: 7210 },
      '200': { same_pref: 3690, hokkaido: 9320, kitatohoku: 6540, minamitohoku: 6540, kanto: 6220, shinetsu: 6220, hokuriku: 5410, chubu: 5410, kansai: 4470, chugoku: 4470, shikoku: 4470, kyushu: 5410, okinawa: 8860 }
    },
    '九州': {
      '60': { same_pref: 790, hokkaido: 2340, kitatohoku: 1760, minamitohoku: 1760, kanto: 1460, shinetsu: 1460, hokuriku: 1190, chubu: 1190, kansai: 1060, chugoku: 940, shikoku: 1060, kyushu: 940, okinawa: 1320 },
      '80': { same_pref: 1090, hokkaido: 2620, kitatohoku: 2050, minamitohoku: 2050, kanto: 1740, shinetsu: 1740, hokuriku: 1480, chubu: 1480, kansai: 1350, chugoku: 1230, shikoku: 1350, kyushu: 1230, okinawa: 1940 },
      '100': { same_pref: 1410, hokkaido: 2930, kitatohoku: 2360, minamitohoku: 2360, kanto: 2050, shinetsu: 2050, hokuriku: 1790, chubu: 1790, kansai: 1650, chugoku: 1530, shikoku: 1650, kyushu: 1530, okinawa: 2580 },
      '120': { same_pref: 1730, hokkaido: 3580, kitatohoku: 2940, minamitohoku: 2940, kanto: 2610, shinetsu: 2610, hokuriku: 2310, chubu: 2310, kansai: 2170, chugoku: 2040, shikoku: 2170, kyushu: 2040, okinawa: 3230 },
      '140': { same_pref: 2090, hokkaido: 4310, kitatohoku: 3620, minamitohoku: 3620, kanto: 3250, shinetsu: 3250, hokuriku: 2930, chubu: 2930, kansai: 2780, chugoku: 2630, shikoku: 2780, kyushu: 2630, okinawa: 3900 },
      '160': { same_pref: 2410, hokkaido: 4690, kitatohoku: 4010, minamitohoku: 4010, kanto: 3630, shinetsu: 3630, hokuriku: 3320, chubu: 3320, kansai: 3160, chugoku: 3020, shikoku: 3160, kyushu: 3020, okinawa: 4550 },
      '180': { same_pref: 3030, hokkaido: 7860, kitatohoku: 6650, minamitohoku: 6650, kanto: 5220, shinetsu: 5220, hokuriku: 4900, chubu: 4900, kansai: 4480, chugoku: 3680, shikoku: 4480, kyushu: 3680, okinawa: 6970 },
      '200': { same_pref: 3690, hokkaido: 9770, kitatohoku: 8230, minamitohoku: 8230, kanto: 6540, shinetsu: 6540, hokuriku: 6220, chubu: 6220, kansai: 5410, chugoku: 4470, shikoku: 5410, kyushu: 4470, okinawa: 8620 }
    }
  };

  function formatYen(amount) {
    return '¥' + Math.round(amount).toLocaleString('en-US');
  }

  function formatUsd(yen) {
    return 'US$' + Math.round(yen / CONFIG.fxJpyPerUsd).toLocaleString('en-US');
  }

  function parseIsoDateUtc(dateStr) {
    if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
    const parts = dateStr.split('-').map(Number);
    const utc = Date.UTC(parts[0], parts[1] - 1, parts[2]);
    const d = new Date(utc);
    if (d.getUTCFullYear() !== parts[0] || d.getUTCMonth() !== parts[1] - 1 || d.getUTCDate() !== parts[2]) {
      return null;
    }
    return utc;
  }

  function toIsoDateLocal(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function addDaysLocal(baseDate, days) {
    const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + days);
    return toIsoDateLocal(d);
  }

  function formatDropoffDate(travelDateStr, leadDays) {
    const utc = parseIsoDateUtc(travelDateStr);
    if (utc === null) return null;
    const dropUtc = utc - leadDays * 86400000;
    const d = new Date(dropUtc);
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return weekdays[d.getUTCDay()] + ', ' + months[d.getUTCMonth()] + ' ' + d.getUTCDate();
  }

  function getDimensionClass(totalCm) {
    if (totalCm <= 60) return 60;
    if (totalCm <= 80) return 80;
    if (totalCm <= 100) return 100;
    if (totalCm <= 120) return 120;
    if (totalCm <= 140) return 140;
    if (totalCm <= 160) return 160;
    if (totalCm <= 180) return 180;
    if (totalCm <= 200) return 200;
    return null;
  }

  function getWeightClass(weightKg) {
    if (weightKg === null || weightKg === undefined) return null;
    if (weightKg <= 2) return 60;
    if (weightKg <= 5) return 80;
    if (weightKg <= 10) return 100;
    if (weightKg <= 15) return 120;
    if (weightKg <= 20) return 140;
    if (weightKg <= 25) return 160;
    if (weightKg <= 30) return 180;
    return null;
  }

  function getLinkDisclosure(linkObj, isFooter) {
    if (linkObj && linkObj.isAffiliate) {
      return isFooter
        ? '(affiliate link)'
        : 'We earn a commission if you book through this link. It does not change your result.';
    }
    return (linkObj && linkObj.officialDisclosure) || (isFooter ? '(official guide, no commission)' : 'Official carrier page. No commission.');
  }

  function detectCorridor(fromKey, toKey, lineOverride) {
    if (lineOverride === 'tokaido_sanyo_kyushu') {
      return { code: 'tokaido_sanyo_kyushu', label: 'Tokaido / Sanyo / Kyushu' };
    }
    if (lineOverride === 'jr_east') {
      return { code: 'jr_east', label: 'JR East Shinkansen' };
    }
    if (lineOverride === 'jr_west_hokuriku') {
      return { code: 'jr_west_hokuriku', label: 'JR West (Hokuriku Shinkansen + Thunderbird)' };
    }
    if (lineOverride === 'non_shinkansen') {
      return { code: 'non_shinkansen', label: 'Flight / local transit' };
    }

    if (fromKey === toKey) {
      return { code: 'non_shinkansen', label: 'Same-area transit' };
    }
    if (fromKey === 'sapporo' || toKey === 'sapporo') {
      return { code: 'non_shinkansen', label: 'Flight or Hokkaido transfer' };
    }

    if (fromKey === 'kanazawa' || toKey === 'kanazawa') {
      const other = fromKey === 'kanazawa' ? toKey : fromKey;
      if (other === 'kansai') {
        return { code: 'jr_west_hokuriku', label: 'JR West (Hokuriku Shinkansen + Thunderbird)' };
      }
      if (other === 'nagoya') {
        return {
          code: 'tokaido_connection',
          label: 'Hokuriku + Shirasagi / Tokaido transfer',
          transferNote: 'If you transfer at Maibara onto the Tokaido Shinkansen to or from Nagoya, reserve an oversized baggage seat on the Tokaido leg to avoid the ¥1,000 fee (direct Shirasagi limited express needs no oversized seat booking).'
        };
      }
      if (other === 'hakone') {
        return {
          code: 'tokaido_connection',
          label: 'Hokuriku + Tokaido Shinkansen transfer',
          transferNote: 'Connecting via Tokyo onto the Tokaido Shinkansen to Shin-Yokohama or Odawara requires an oversized baggage seat reservation on the Tokaido leg.'
        };
      }
      if (other === 'hiroshima' || other === 'fukuoka') {
        return {
          code: 'tokaido_connection',
          label: 'Hokuriku + Thunderbird + Sanyo Shinkansen',
          transferNote: 'After transferring at Tsuruga and Shin-Osaka onto the Sanyo Shinkansen, you must hold an oversized baggage seat reservation on the Sanyo leg.'
        };
      }
      return { code: 'jr_east', label: 'JR East / Hokuriku Shinkansen' };
    }

    if (fromKey === 'nagano' || toKey === 'nagano') {
      const other = fromKey === 'nagano' ? toKey : fromKey;
      if (other === 'tokyo' || other === 'sendai') {
        return { code: 'jr_east', label: 'JR East Shinkansen' };
      }
      if (other === 'nagoya') {
        return {
          code: 'non_shinkansen',
          label: 'JR Limited Express Shinano (no Shinkansen)',
          routeNote: 'Direct JR Limited Express Shinano links Nagano and Nagoya without a Shinkansen oversized seat rule. If you instead connect via Tokyo on the Tokaido Shinkansen, book an oversized seat for bags over 160 cm.'
        };
      }
      return {
        code: 'tokaido_connection',
        label: 'JR East + Tokaido / Sanyo Shinkansen transfer',
        transferNote: 'The Hokuriku Shinkansen leg to Tokyo needs no baggage booking, but transferring onto the Tokaido or Sanyo Shinkansen requires an oversized baggage seat reservation on that leg.'
      };
    }

    if (fromKey === 'sendai' || toKey === 'sendai') {
      const other = fromKey === 'sendai' ? toKey : fromKey;
      if (other === 'tokyo') {
        return { code: 'jr_east', label: 'JR East Tohoku Shinkansen' };
      }
      return {
        code: 'tokaido_connection',
        label: 'JR East + Tokaido / Sanyo Shinkansen transfer',
        transferNote: 'The Tohoku Shinkansen leg needs no baggage booking, but transferring at Tokyo onto the Tokaido or Sanyo Shinkansen requires an oversized baggage seat reservation on that leg.'
      };
    }

    return { code: 'tokaido_sanyo_kyushu', label: 'Tokaido / Sanyo / Kyushu' };
  }

  function getLeadDays(fromKey, toKey) {
    if (fromKey === toKey) return 1;
    if (fromKey === 'sapporo' || toKey === 'sapporo') return 2;
    const westAdjacent = { kansai: true, hiroshima: true, fukuoka: true };
    if (westAdjacent[fromKey] && westAdjacent[toKey]) return 1;
    const eastCentral = { tokyo: true, hakone: true, nagano: true, sendai: true, nagoya: true, kanazawa: true, kansai: true };
    if (eastCentral[fromKey] && eastCentral[toKey]) return 1;
    return 2;
  }

  function calculateLuggage(input) {
    const dimUnit = input.dimUnit === 'in' ? 'in' : 'cm';
    const wtUnit = input.wtUnit === 'lb' ? 'lb' : 'kg';
    const fromKey = CITIES[input.from] ? input.from : 'tokyo';
    const toKey = CITIES[input.to] ? input.to : 'kansai';
    const lineOverride = ALLOWED_LINES.indexOf(input.line) !== -1 ? input.line : 'auto';
    const dropoff = Boolean(input.dropoff);

    const l = Number(input.length);
    const w = Number(input.width);
    const h = Number(input.height);
    if (!Number.isFinite(l) || l <= 0) {
      return { valid: false, invalidField: 'length', error: 'Enter positive numbers for height, width and depth.' };
    }
    if (!Number.isFinite(w) || w <= 0) {
      return { valid: false, invalidField: 'width', error: 'Enter positive numbers for height, width and depth.' };
    }
    if (!Number.isFinite(h) || h <= 0) {
      return { valid: false, invalidField: 'height', error: 'Enter positive numbers for height, width and depth.' };
    }

    let weightKg = null;
    let weightKgDisplay = null;
    if (input.weight !== null && input.weight !== undefined && String(input.weight).trim() !== '') {
      const parsedW = Number(input.weight);
      if (!Number.isFinite(parsedW) || parsedW < 0) {
        return { valid: false, invalidField: 'weight', error: 'Weight cannot be negative. Enter a positive number or leave blank if unknown.' };
      }
      if (parsedW > 0) {
        weightKg = wtUnit === 'lb' ? parsedW * 0.45359237 : parsedW;
        weightKgDisplay = Math.round(weightKg * 10) / 10;
      }
    }

    const rawTotal = l + w + h;
    const totalCm = dimUnit === 'in' ? rawTotal * 2.54 : rawTotal;
    const totalCmDisplay = Math.round(totalCm * 10) / 10;

    // Evaluate all limits against 1-decimal rounded display values so display and verdict never disagree
    const corridor = detectCorridor(fromKey, toKey, lineOverride);
    const overShinkansenSize = totalCmDisplay > 250;
    const overWeightLimit = weightKgDisplay !== null && weightKgDisplay > 30;

    let shinkansenStatus = 'ok';
    let shinkansenHeadline = 'No reservation needed';
    let verdict = '';
    let reason = '';
    let isHazard = false;

    if (overShinkansenSize || overWeightLimit) {
      shinkansenStatus = 'prohibited';
      shinkansenHeadline = 'Not allowed';
      isHazard = true;
      if (!overShinkansenSize && overWeightLimit) {
        verdict = 'Too heavy for the Shinkansen, and for TA-Q-BIN.';
        reason = 'At ' + weightKgDisplay + ' kg, this bag exceeds the standard 30 kg per-bag limit. Repack to 30 kg or under before boarding or shipping.';
      } else if (overShinkansenSize && overWeightLimit) {
        verdict = 'Too large for the Shinkansen, and for TA-Q-BIN.';
        reason = 'At ' + totalCmDisplay + ' cm and ' + weightKgDisplay + ' kg, this bag exceeds both the 250 cm / 30 kg Shinkansen limit and standard TA-Q-BIN.';
      } else {
        verdict = 'Too large for the Shinkansen, and for TA-Q-BIN.';
        reason = 'At ' + totalCmDisplay + ' cm total, this bag exceeds the 250 cm Shinkansen limit and 200 cm TA-Q-BIN limit. Split into smaller bags or use freight shipping.';
      }
    } else if (corridor.code === 'non_shinkansen') {
      shinkansenStatus = 'non_shinkansen';
      if (fromKey === toKey) {
        shinkansenHeadline = 'No Shinkansen leg';
        verdict = 'No Shinkansen leg on this route.';
        reason = 'Local travel within ' + CITIES[fromKey].label + ' (' + totalCmDisplay + ' cm, within 250 cm rail limit).';
      } else if (corridor.routeNote) {
        shinkansenHeadline = 'Limited Express route';
        verdict = 'No direct Shinkansen on this route.';
        reason = corridor.routeNote;
      } else {
        shinkansenHeadline = 'No direct Shinkansen';
        verdict = 'No direct Shinkansen on this route. Check airline or carrier limits.';
        reason = 'Most travelers fly between ' + CITIES[fromKey].label + ' and ' + CITIES[toKey].label + '. Check airline limits or ship ahead via Yamato.';
      }
    } else if (corridor.code === 'jr_east') {
      if (totalCmDisplay <= 160) {
        shinkansenStatus = 'ok';
        shinkansenHeadline = 'No reservation needed';
        verdict = 'No baggage reservation needed.';
        reason = 'Fits overhead racks (' + totalCmDisplay + ' cm). JR East lines also require no oversized reservation up to 250 cm.';
      } else {
        shinkansenStatus = 'jr_east_large';
        shinkansenHeadline = 'First come, first served';
        verdict = 'No baggage reservation on this line. Space is first come, first served.';
        reason = 'JR East lines accept bags over 160 cm up to 250 cm (max 30 kg) without booking; arrive early for end-of-car racks.';
      }
    } else if (corridor.code === 'jr_west_hokuriku') {
      if (totalCmDisplay <= 160) {
        shinkansenStatus = 'ok';
        shinkansenHeadline = 'No reservation needed';
        verdict = 'No baggage reservation needed.';
        reason = 'Fits overhead racks (' + totalCmDisplay + ' cm) on JR West Hokuriku Shinkansen and Thunderbird.';
      } else {
        shinkansenStatus = 'jr_west_hokuriku_large';
        shinkansenHeadline = 'First come, first served';
        verdict = 'No baggage reservation on this line. Space is first come, first served.';
        reason = 'JR West Hokuriku Shinkansen and Thunderbird (via Tsuruga) do not require Tokaido/Sanyo oversized seat reservations up to 250 cm.';
      }
    } else {
      // Tokaido / Sanyo / Kyushu / Nishi-Kyushu or connecting Tokaido/Sanyo transfer
      if (totalCmDisplay <= 160) {
        shinkansenStatus = 'ok';
        shinkansenHeadline = 'No reservation needed';
        verdict = 'No baggage reservation needed.';
        reason = 'Within the 160 cm limit (' + totalCmDisplay + ' cm). Fits overhead racks or in front of your seat.';
      } else {
        shinkansenStatus = 'reservation_required';
        shinkansenHeadline = 'Free oversized seat required';
        verdict = 'Book a seat with an oversized baggage area. There is no extra charge if you book ahead. Without a booking, the fee is ¥1,000.';
        reason = 'Your bag is ' + totalCmDisplay + ' cm (over 160 cm up to 250 cm) on ' + corridor.label + '. ' +
          (corridor.transferNote || 'Reserve an Oversized Baggage Area seat when booking (¥1,000 onboard without booking).');
      }
    }

    if (weightKgDisplay === null && !isHazard) {
      reason += ' Add weight to verify the 30 kg limit.';
    }

    // Yamato TA-Q-BIN exact rules & official rates (evaluated on rounded display values)
    const overYamatoSize = totalCmDisplay > 200;
    const yamatoEligible = !overYamatoSize && !overWeightLimit;
    let yamato;

    if (!yamatoEligible) {
      const reasons = [];
      if (overYamatoSize) reasons.push('total size is ' + totalCmDisplay + ' cm');
      if (overWeightLimit) reasons.push('weight is ' + weightKgDisplay + ' kg');
      yamato = {
        eligible: false,
        billedSize: null,
        dimClass: null,
        weightClass: null,
        pushedByWeight: false,
        baseFare: null,
        finalFare: null,
        approxUsd: null,
        leadDays: null,
        dropoffDate: null,
        konbiniWarning: false,
        message: 'Exceeds Yamato TA-Q-BIN Size 200 limit (200 cm / 30 kg). Standard TA-Q-BIN cannot carry this bag.',
        detail: 'Your bag\'s ' + reasons.join(' and ') + '. Split into smaller bags or use specialized freight / airport transfer.'
      };
    } else {
      const dimClass = getDimensionClass(totalCmDisplay);
      const weightClass = weightKgDisplay !== null ? getWeightClass(weightKgDisplay) : null;
      const billedSize = weightClass !== null ? Math.max(dimClass, weightClass) : dimClass;
      const pushedByWeight = weightClass !== null && weightClass > dimClass;

      const originCity = CITIES[fromKey];
      const destCity = CITIES[toKey];
      const isSamePref = fromKey === toKey && originCity.singlePref;
      const rateKey = isSamePref ? 'same_pref' : destCity.yamatoDest;
      const sizeRow = YAMATO_RATES[originCity.yamatoOrigin][String(billedSize)];
      const baseFare = sizeRow[rateKey];
      const samePrefFare = sizeRow.same_pref;
      const finalFare = dropoff ? baseFare - 100 : baseFare;
      const approxUsd = Math.round(finalFare / CONFIG.fxJpyPerUsd);
      const leadDays = getLeadDays(fromKey, toKey);
      const dropoffDate = formatDropoffDate(input.travelDate, leadDays);

      let detailParts = [];
      if (pushedByWeight) {
        detailParts.push(
          'Weight (' + weightKgDisplay + ' kg) bumps billed tier from Size ' + dimClass + ' up to Size ' + billedSize + '.'
        );
      } else if (weightClass !== null) {
        detailParts.push(
          'Cash tax-included' + (dropoff ? ' (with -¥100 drop-off)' : '') + '.'
        );
      } else {
        detailParts.push(
          'Based on ' + totalCmDisplay + ' cm (weight over tier limit can raise size class).'
        );
      }

      if (fromKey === 'kansai' && toKey === 'kansai') {
        detailParts.push('Kyoto–Osaka regional rate; same prefecture is ' + formatYen(dropoff ? samePrefFare - 100 : samePrefFare) + '.');
      }

      yamato = {
        eligible: true,
        billedSize: billedSize,
        dimClass: dimClass,
        weightClass: weightClass,
        pushedByWeight: pushedByWeight,
        isSamePref: isSamePref,
        rateKey: rateKey,
        baseFare: baseFare,
        finalFare: finalFare,
        approxUsd: approxUsd,
        leadDays: leadDays,
        dropoffDate: dropoffDate,
        konbiniWarning: billedSize >= 180,
        fareText: 'about ' + formatYen(finalFare) + ' (approx. ' + formatUsd(finalFare) + ')',
        detail: detailParts.join(' '),
        dropoffText: dropoffDate
          ? 'Hand off by ' + dropoffDate + ' (' + leadDays + (leadDays === 1 ? ' day' : ' days') + ' prior)'
          : 'Allow ' + leadDays + (leadDays === 1 ? ' day' : ' days') + ' before arrival',
        warningText: billedSize >= 180
          ? 'Sizes 180–200 may not be accepted at convenience stores; use a Yamato office or hotel pickup.'
          : ''
      };
    }

    let ctaLinkObj;
    let ctaLabel;
    if (shinkansenStatus === 'reservation_required') {
      ctaLabel = 'Book Shinkansen oversized seat';
      ctaLinkObj = CONFIG.affiliateLinks.shinkansenBooking;
    } else if (!yamatoEligible || shinkansenStatus === 'prohibited' || corridor.code === 'non_shinkansen') {
      ctaLabel = 'Compare luggage delivery options';
      ctaLinkObj = CONFIG.affiliateLinks.luggageDelivery;
    } else {
      ctaLabel = 'Reserve Shinkansen tickets';
      ctaLinkObj = CONFIG.affiliateLinks.shinkansenBooking;
    }

    const cta = {
      label: ctaLabel,
      url: ctaLinkObj.url,
      isAffiliate: Boolean(ctaLinkObj.isAffiliate),
      disclosure: getLinkDisclosure(ctaLinkObj, false)
    };

    return {
      valid: true,
      totalCm: totalCmDisplay,
      totalCmDisplay: totalCmDisplay,
      weightKg: weightKgDisplay,
      weightKgDisplay: weightKgDisplay,
      corridor: corridor,
      shinkansenStatus: shinkansenStatus,
      shinkansenHeadline: shinkansenHeadline,
      isHazard: isHazard,
      verdict: verdict,
      reason: reason,
      yamato: yamato,
      cta: cta
    };
  }

  function calculateTaxRefund(input) {
    const mode = input.mode === 'excl' ? 'excl' : 'incl';
    const taxRate = Number(input.taxRate) === 0.08 ? 0.08 : 0.10;
    const rawStr = input.amount === null || input.amount === undefined ? '' : String(input.amount).trim();
    const rawAmount = rawStr === '' ? NaN : Number(rawStr);
    const feePct = Math.min(3, Math.max(0, Number.isFinite(Number(input.feePct)) ? Number(input.feePct) : 1.5));

    if (!Number.isFinite(rawAmount) || rawAmount < 0) {
      return { valid: false, invalidField: 'amount', error: 'Enter a valid non-negative purchase amount in JPY.' };
    }

    let exTax;
    let grossTax;
    let taxIncl;

    if (mode === 'incl') {
      taxIncl = Math.round(rawAmount);
      exTax = Math.round(taxIncl / (1 + taxRate));
      grossTax = taxIncl - exTax;
    } else {
      exTax = Math.round(rawAmount);
      grossTax = Math.round(exTax * taxRate);
      taxIncl = exTax + grossTax;
    }

    const pUtc = parseIsoDateUtc(input.purchaseDate);
    const dUtc = parseIsoDateUtc(input.departureDate);
    const daysBetween = (pUtc !== null && dUtc !== null) ? Math.round((dUtc - pUtc) / 86400000) : null;

    let eligible = true;
    let isHazard = false;
    let verdict = '';
    let reason = '';
    let netYen = 0;
    let feeYen = 0;

    if (daysBetween !== null && daysBetween < 0) {
      eligible = false;
      isHazard = true;
      verdict = 'Departure date is before your purchase date.';
      reason = 'Check both dates. Your departure date must be on or after the purchase date.';
    } else if (exTax < 5000) {
      eligible = false;
      isHazard = true;
      const neededEx = 5000 - exTax;
      const minIncl = Math.round(5000 * (1 + taxRate));
      verdict = 'Not eligible. You need at least ¥5,000 before tax.';
      reason = 'Your before-tax subtotal is ' + formatYen(exTax) + ', which is ' + formatYen(neededEx) +
        ' short of the ¥5,000 minimum per store per day (' + formatYen(minIncl) + ' tax-included at ' +
        Math.round(taxRate * 100) + '%).';
    } else if (daysBetween !== null && daysBetween > 90) {
      eligible = false;
      isHazard = true;
      verdict = 'You leave ' + daysBetween + ' days after buying this. The limit is 90.';
      reason = 'Under the November 1, 2026 refund system, you must leave Japan and complete customs export confirmation within 90 days from the day after purchase.';
    } else {
      eligible = true;
      isHazard = false;
      feeYen = Math.round(exTax * (feePct / 100));
      netYen = Math.max(0, grossTax - feeYen);
      verdict = 'Up to ' + formatYen(grossTax) + ', before any service fee.';
      reason = 'At ' + Math.round(taxRate * 100) + '% tax on ' + formatYen(taxIncl) +
        ' paid at checkout (' + formatYen(exTax) + ' before tax), your purchase meets the ¥5,000 minimum' +
        (daysBetween !== null ? ' and the 90-day exit window (' + daysBetween + ' days).' : '.');
    }

    return {
      valid: true,
      eligible: eligible,
      isHazard: isHazard,
      mode: mode,
      taxRate: taxRate,
      exTax: exTax,
      grossTax: grossTax,
      taxIncl: taxIncl,
      daysBetween: daysBetween,
      feePct: Math.round(feePct * 10) / 10,
      feeYen: feeYen,
      netYen: netYen,
      netUsd: Math.round(netYen / CONFIG.fxJpyPerUsd),
      verdict: verdict,
      reason: reason
    };
  }

  // Browser UI Controller
  function initBrowser() {
    if (typeof document === 'undefined') return;

    const today = new Date();
    const defaultTravelDate = addDaysLocal(today, 3);
    const defaultPurchaseDate = toIsoDateLocal(today);
    const defaultDepartureDate = addDaysLocal(today, 7);

    const state = {
      tab: 'luggage',
      dimUnit: 'cm',
      wtUnit: 'kg',
      taxMode: 'incl',
      taxRate: 0.10,
      panel: 'ac',
      btn: 'cool'
    };

    const viewedPanels = new Set();
    try {
      const saved = sessionStorage.getItem('tabikit_viewed_panels');
      if (saved) {
        JSON.parse(saved).forEach(function (p) { viewedPanels.add(p); });
      }
    } catch (e) {
      // Ignore storage errors in restricted environments
    }

    // DOM elements
    const tabBtns = Array.prototype.slice.call(document.querySelectorAll('.tab-btn'));
    const tabPanels = {
      luggage: document.getElementById('panel-luggage'),
      tax: document.getElementById('panel-tax'),
      controls: document.getElementById('panel-controls')
    };

    // Luggage inputs
    const luggageForm = document.getElementById('luggage-form');
    const lengthInput = document.getElementById('bag-length');
    const widthInput = document.getElementById('bag-width');
    const heightInput = document.getElementById('bag-height');
    const weightInput = document.getElementById('bag-weight');
    const travelDateInput = document.getElementById('travel-date');
    const originSelect = document.getElementById('origin-city');
    const destSelect = document.getElementById('dest-city');
    const lineSelect = document.getElementById('shinkansen-line');
    const dropoffCheck = document.getElementById('yamato-dropoff');
    const dimError = document.getElementById('dim-error');
    const weightError = document.getElementById('weight-error');

    // Tax inputs
    const taxForm = document.getElementById('tax-form');
    const taxAmountInput = document.getElementById('tax-amount');
    const purchaseDateInput = document.getElementById('purchase-date');
    const departureDateInput = document.getElementById('departure-date');
    const feeSlider = document.getElementById('fee-slider');
    const feeReadout = document.getElementById('fee-readout');
    const taxError = document.getElementById('tax-error');

    // Appliance DOM
    const panelSwitchBtns = Array.prototype.slice.call(document.querySelectorAll('.panel-switch-btn'));
    const svgStage = document.getElementById('appliance-svg-stage');
    const kanjiIndex = document.getElementById('appliance-kanji-index');

    // Print / survival pack DOM
    const printableSheet = document.getElementById('printable-sheet');
    const togglePreviewBtn = document.getElementById('toggle-preview-btn');
    const closePreviewBtn = document.getElementById('close-preview-btn');
    const printSheetNowBtn = document.getElementById('print-sheet-now-btn');
    const headerPrintBtn = document.getElementById('header-print-btn');
    const buyPackLink = document.getElementById('buy-pack-link');
    const packLaunchNote = document.getElementById('pack-launch-note');
    const footerEsimLink = document.getElementById('footer-esim-link');
    const footerEsimDisclosure = document.getElementById('footer-esim-disclosure');
    const footerB2bLink = document.getElementById('footer-b2b-link');
    const packNudge = document.getElementById('pack-nudge');
    const taxCtaLink = document.getElementById('tax-cta-link');
    const taxDisclosure = document.getElementById('tax-disclosure');

    // Configure external links and honest disclosures from CONFIG
    footerEsimLink.href = CONFIG.affiliateLinks.esim.url;
    if (footerEsimDisclosure) {
      footerEsimDisclosure.textContent = getLinkDisclosure(CONFIG.affiliateLinks.esim, true);
    }
    footerB2bLink.href = CONFIG.b2bUrl;
    taxCtaLink.href = CONFIG.affiliateLinks.airportTransfer.url;
    if (taxDisclosure) {
      taxDisclosure.textContent = getLinkDisclosure(CONFIG.affiliateLinks.airportTransfer, false);
    }

    if (CONFIG.productLinks.survivalPack && CONFIG.productLinks.survivalPack.indexOf('http') === 0) {
      buyPackLink.href = CONFIG.productLinks.survivalPack;
      buyPackLink.hidden = false;
      if (packLaunchNote) packLaunchNote.hidden = true;
    } else {
      buyPackLink.hidden = true;
      if (packLaunchNote) packLaunchNote.hidden = false;
    }

    // Set default dates before loading URL overrides
    travelDateInput.value = defaultTravelDate;
    purchaseDateInput.value = defaultPurchaseDate;
    departureDateInput.value = defaultDepartureDate;

    function readUrlParams() {
      const searchStr = window.location.search && window.location.search.length > 1
        ? window.location.search.slice(1)
        : (window.location.hash && window.location.hash.indexOf('=') !== -1
          ? window.location.hash.replace(/^#\??/, '')
          : '');
      return new URLSearchParams(searchStr);
    }

    function buildQueryString() {
      const p = new URLSearchParams();
      p.set('tab', state.tab);

      if (state.tab === 'luggage') {
        p.set('du', state.dimUnit);
        p.set('wu', state.wtUnit);
        if (lengthInput.value) p.set('l', lengthInput.value);
        if (widthInput.value) p.set('w', widthInput.value);
        if (heightInput.value) p.set('h', heightInput.value);
        if (weightInput.value) p.set('wt', weightInput.value);
        p.set('from', originSelect.value);
        p.set('to', destSelect.value);
        if (lineSelect.value !== 'auto') p.set('line', lineSelect.value);
        if (travelDateInput.value) p.set('date', travelDateInput.value);
        if (dropoffCheck.checked) p.set('drop', '1');
      } else if (state.tab === 'tax') {
        p.set('mode', state.taxMode);
        if (taxAmountInput.value) p.set('amt', taxAmountInput.value);
        p.set('rate', String(state.taxRate));
        if (purchaseDateInput.value) p.set('pdate', purchaseDateInput.value);
        if (departureDateInput.value) p.set('ddate', departureDateInput.value);
        p.set('fee', feeSlider.value);
      } else if (state.tab === 'controls') {
        p.set('panel', state.panel);
        p.set('btn', state.btn);
      }

      return p.toString();
    }

    function syncUrl() {
      const qs = buildQueryString();
      try {
        const nextUrl = window.location.pathname + '?' + qs;
        window.history.replaceState(null, '', nextUrl);
      } catch (e) {
        try {
          window.location.hash = qs;
        } catch (err) {
          // Ignore if completely restricted
        }
      }
    }

    function applyUrlState() {
      const p = readUrlParams();
      const tabParam = p.get('tab');
      if (tabParam === 'luggage' || tabParam === 'tax' || tabParam === 'controls') {
        state.tab = tabParam;
      }

      if (p.get('du') === 'in' || p.get('du') === 'cm') state.dimUnit = p.get('du');
      if (p.get('wu') === 'lb' || p.get('wu') === 'kg') state.wtUnit = p.get('wu');
      if (p.has('l')) lengthInput.value = p.get('l');
      if (p.has('w')) widthInput.value = p.get('w');
      if (p.has('h')) heightInput.value = p.get('h');
      if (p.has('wt')) weightInput.value = p.get('wt');
      if (p.get('from') && CITIES[p.get('from')]) originSelect.value = p.get('from');
      if (p.get('to') && CITIES[p.get('to')]) destSelect.value = p.get('to');
      if (p.get('line') && ALLOWED_LINES.indexOf(p.get('line')) !== -1) lineSelect.value = p.get('line');
      if (p.get('date')) travelDateInput.value = p.get('date');
      if (p.get('drop') === '1') dropoffCheck.checked = true;

      if (p.get('mode') === 'incl' || p.get('mode') === 'excl') state.taxMode = p.get('mode');
      if (p.has('amt')) taxAmountInput.value = p.get('amt');
      if (p.get('rate') === '0.08' || p.get('rate') === '0.1' || p.get('rate') === '0.10') {
        state.taxRate = Number(p.get('rate'));
      }
      if (p.get('pdate')) purchaseDateInput.value = p.get('pdate');
      if (p.get('ddate')) departureDateInput.value = p.get('ddate');
      if (p.has('fee')) feeSlider.value = p.get('fee');

      const panelParam = p.get('panel') || p.get('appliance');
      if (panelParam && Appliances && Appliances.APPLIANCE_PANELS[panelParam]) {
        state.panel = panelParam;
        const panelObj = Appliances.APPLIANCE_PANELS[panelParam];
        const btnParam = p.get('btn');
        const hasBtn = btnParam && panelObj.buttons.some(function (b) { return b.id === btnParam; });
        state.btn = hasBtn ? btnParam : panelObj.defaultBtn;
      }
    }

    function updateUnitUI() {
      document.querySelectorAll('[data-dim-unit]').forEach(function (btn) {
        const active = btn.getAttribute('data-dim-unit') === state.dimUnit;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      document.querySelectorAll('[data-dim-unit-label]').forEach(function (el) {
        el.textContent = state.dimUnit;
      });
      document.querySelectorAll('[data-wt-unit]').forEach(function (btn) {
        const active = btn.getAttribute('data-wt-unit') === state.wtUnit;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      document.querySelectorAll('[data-wt-unit-label]').forEach(function (el) {
        el.textContent = state.wtUnit;
      });
    }

    function updateTaxToggleUI() {
      document.querySelectorAll('[data-tax-mode]').forEach(function (btn) {
        const active = btn.getAttribute('data-tax-mode') === state.taxMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      document.querySelectorAll('[data-tax-rate]').forEach(function (btn) {
        const active = Number(btn.getAttribute('data-tax-rate')) === state.taxRate;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      feeReadout.textContent = Number(feeSlider.value).toFixed(1) + '%';
    }

    function syncBagPresetHighlight() {
      const l = Number(lengthInput.value);
      const w = Number(widthInput.value);
      const h = Number(heightInput.value);
      const totalCm = Number.isFinite(l) && Number.isFinite(w) && Number.isFinite(h)
        ? Math.round((state.dimUnit === 'in' ? (l + w + h) * 2.54 : (l + w + h)) * 10) / 10
        : null;
      document.querySelectorAll('[data-bag-preset]').forEach(function (btn) {
        const pl = Number(btn.getAttribute('data-l'));
        const pw = Number(btn.getAttribute('data-w'));
        const ph = Number(btn.getAttribute('data-h'));
        const pTotal = pl + pw + ph;
        const matched = totalCm !== null && Math.abs(totalCm - pTotal) <= 0.6;
        btn.classList.toggle('is-active', matched);
        btn.setAttribute('aria-pressed', matched ? 'true' : 'false');
      });
    }

    function syncTaxPresetHighlight() {
      const amt = Number(taxAmountInput.value);
      document.querySelectorAll('[data-tax-preset]').forEach(function (btn) {
        const matched = Number.isFinite(amt) && amt === Number(btn.getAttribute('data-tax-preset'));
        btn.classList.toggle('is-active', matched);
        btn.setAttribute('aria-pressed', matched ? 'true' : 'false');
      });
    }

    function renderLuggage() {
      const res = calculateLuggage({
        length: lengthInput.value,
        width: widthInput.value,
        height: heightInput.value,
        dimUnit: state.dimUnit,
        weight: weightInput.value,
        wtUnit: state.wtUnit,
        from: originSelect.value,
        to: destSelect.value,
        line: lineSelect.value,
        travelDate: travelDateInput.value,
        dropoff: dropoffCheck.checked
      });

      syncBagPresetHighlight();

      const banner = document.getElementById('luggage-verdict-banner');
      const verdictTextEl = document.getElementById('luggage-verdict-text');
      const statusTitleEl = document.getElementById('shinkansen-status-title');
      const scalePin = document.getElementById('scale-pin');
      const scaleMarker = document.getElementById('scale-marker-line');
      const detectedLineSummary = document.getElementById('detected-line-summary');
      const sizeTag = document.getElementById('yamato-size-tag');
      const fareEl = document.getElementById('yamato-fare');
      const detailEl = document.getElementById('yamato-detail');
      const dropoffDateEl = document.getElementById('yamato-dropoff-date');
      const dropoffWrap = document.getElementById('yamato-dropoff-wrap');
      const warningEl = document.getElementById('yamato-warning');
      const fxNoteEl = document.getElementById('yamato-fx-note');

      if (!res.valid) {
        if (res.invalidField === 'weight') {
          dimError.hidden = true;
          weightError.textContent = res.error;
          weightError.hidden = false;
        } else {
          weightError.hidden = true;
          dimError.textContent = res.error;
          dimError.hidden = false;
        }
        banner.classList.add('is-hazard');
        verdictTextEl.textContent = 'Check your bag inputs.';
        if (statusTitleEl) {
          statusTitleEl.textContent = 'Invalid input';
          statusTitleEl.classList.add('is-hazard');
        }
        document.getElementById('metric-total-cm').textContent = '—';
        document.getElementById('metric-weight').textContent = '—';
        document.getElementById('luggage-reason').textContent = res.error;
        sizeTag.textContent = '';
        sizeTag.classList.remove('is-hazard', 'is-exception');
        fareEl.hidden = true;
        detailEl.textContent = '';
        dropoffDateEl.hidden = true;
        if (dropoffWrap) dropoffWrap.hidden = true;
        warningEl.hidden = true;
        fxNoteEl.hidden = true;
        return res;
      }

      dimError.hidden = true;
      weightError.hidden = true;

      banner.classList.toggle('is-hazard', res.isHazard);
      verdictTextEl.textContent = res.verdict;
      if (statusTitleEl) {
        statusTitleEl.textContent = res.shinkansenHeadline;
        statusTitleEl.classList.toggle('is-hazard', res.isHazard);
      }

      // Update Visual Size Scale Bar (0..280 cm proportional scale)
      const pct = Math.min(98, Math.max(2, (res.totalCmDisplay / 280) * 100));
      if (scalePin) {
        scalePin.style.left = pct.toFixed(2) + '%';
        scalePin.classList.toggle('is-hazard', res.isHazard);
        scalePin.classList.toggle('align-left', pct < 18);
        scalePin.classList.toggle('align-right', pct > 82);
      }
      if (scaleMarker) {
        scaleMarker.style.left = pct.toFixed(2) + '%';
        scaleMarker.classList.toggle('is-hazard', res.isHazard);
      }

      if (detectedLineSummary) {
        detectedLineSummary.textContent = (lineSelect.value === 'auto' ? 'Auto-detect (' : 'Manual (') + res.corridor.label + ')';
      }

      document.getElementById('metric-total-cm').textContent = res.totalCmDisplay + ' cm';
      document.getElementById('metric-corridor').textContent = res.corridor.label;
      document.getElementById('metric-weight').textContent = res.weightKgDisplay !== null
        ? res.weightKgDisplay + ' kg'
        : 'Not entered';
      document.getElementById('luggage-reason').textContent = res.reason;

      if (!res.yamato.eligible) {
        sizeTag.textContent = 'Not eligible';
        sizeTag.classList.add('is-hazard');
        sizeTag.classList.remove('is-exception');
        fareEl.textContent = '';
        fareEl.hidden = true;
        detailEl.textContent = res.yamato.detail;
        dropoffDateEl.textContent = '';
        dropoffDateEl.hidden = true;
        if (dropoffWrap) dropoffWrap.hidden = true;
        warningEl.textContent = res.yamato.message;
        warningEl.hidden = false;
        fxNoteEl.textContent = '';
        fxNoteEl.hidden = true;
      } else {
        sizeTag.classList.remove('is-hazard');
        sizeTag.classList.toggle('is-exception', Boolean(res.yamato.pushedByWeight));
        sizeTag.textContent = res.yamato.pushedByWeight
          ? 'Size ' + res.yamato.billedSize + ' (by weight)'
          : 'Size ' + res.yamato.billedSize;
        fareEl.hidden = false;
        fareEl.textContent = res.yamato.fareText;
        detailEl.textContent = res.yamato.detail;
        dropoffDateEl.hidden = false;
        dropoffDateEl.textContent = res.yamato.dropoffText;
        if (dropoffWrap) dropoffWrap.hidden = false;
        if (res.yamato.konbiniWarning) {
          warningEl.textContent = res.yamato.warningText;
          warningEl.hidden = false;
        } else {
          warningEl.hidden = true;
        }
        fxNoteEl.hidden = false;
        fxNoteEl.textContent = 'Yamato official cash tax-included table (1 USD = ' + CONFIG.fxJpyPerUsd + ' JPY, reference only). Airport TA-Q-BIN adds airport fees and earlier cutoffs.';
      }

      const ctaLink = document.getElementById('luggage-cta-link');
      ctaLink.textContent = res.cta.label;
      ctaLink.href = res.cta.url;
      const luggageDisclosure = document.getElementById('luggage-disclosure');
      if (luggageDisclosure) {
        luggageDisclosure.textContent = res.cta.disclosure;
      }

      // Update live printable offline sheet summary
      const printLug = document.getElementById('print-luggage-summary');
      if (printLug) {
        const routeText = CITIES[originSelect.value].label + ' to ' + CITIES[destSelect.value].label;
        const bagSpec = res.totalCmDisplay + ' cm' +
          (res.weightKgDisplay !== null ? ', ' + res.weightKgDisplay + ' kg' : '');
        if (res.yamato.eligible) {
          printLug.textContent = 'Your bag (' + bagSpec + '), ' + routeText +
            ': Yamato Size ' + res.yamato.billedSize + ', ' + res.yamato.fareText + '.' +
            (res.yamato.dropoffDate ? ' Drop off by ' + res.yamato.dropoffDate + '.' : '');
        } else {
          printLug.textContent = 'Your bag (' + bagSpec + '), ' + routeText +
            ': Exceeds Yamato TA-Q-BIN Size 200 limit (200 cm / 30 kg).';
        }
      }

      if (state.tab === 'luggage') syncUrl();
      return res;
    }

    function renderTax() {
      syncTaxPresetHighlight();
      const res = calculateTaxRefund({
        mode: state.taxMode,
        amount: taxAmountInput.value,
        taxRate: state.taxRate,
        purchaseDate: purchaseDateInput.value,
        departureDate: departureDateInput.value,
        feePct: feeSlider.value
      });

      const banner = document.getElementById('tax-verdict-banner');
      const verdictTextEl = document.getElementById('tax-verdict-text');
      const netEl = document.getElementById('tax-net-estimate');
      const fxEl = document.getElementById('tax-fx-note');

      if (!res.valid) {
        taxError.textContent = res.error;
        taxError.hidden = false;
        banner.classList.add('is-hazard');
        verdictTextEl.textContent = 'Check your purchase amount.';
        document.getElementById('tax-metric-extax').textContent = '—';
        document.getElementById('tax-metric-gross').textContent = '—';
        document.getElementById('tax-metric-days').textContent = '—';
        document.getElementById('tax-reason').textContent = res.error;
        netEl.hidden = true;
        fxEl.hidden = true;
        return res;
      }
      taxError.hidden = true;
      fxEl.hidden = false;

      banner.classList.toggle('is-hazard', res.isHazard);
      verdictTextEl.textContent = res.verdict;
      document.getElementById('tax-metric-extax').textContent = formatYen(res.exTax);
      document.getElementById('tax-metric-gross').textContent = formatYen(res.grossTax);
      document.getElementById('tax-metric-days').textContent = res.daysBetween !== null
        ? res.daysBetween + (Math.abs(res.daysBetween) === 1 ? ' day' : ' days')
        : '—';
      document.getElementById('tax-reason').textContent = res.reason;

      if (res.eligible) {
        netEl.hidden = false;
        netEl.textContent = 'Estimated after ' + res.feePct.toFixed(1) + '% operator fee: about ' +
          formatYen(res.netYen) + ' (approx. ' + formatUsd(res.netYen) + ').';
        fxEl.textContent = 'Handling fee estimated on before-tax price (' + formatYen(res.feeYen) + '). Actual fee varies by store or processor (typically 0%–1.55%). Reference rate: 1 USD = ' + CONFIG.fxJpyPerUsd + ' JPY.';
      } else {
        netEl.hidden = true;
        fxEl.textContent = 'Minimum requirement: ¥5,000 before tax per store per day, departing within 90 days.';
      }

      const printTax = document.getElementById('print-tax-summary');
      if (printTax) {
        printTax.textContent = res.eligible
          ? 'Your estimate: ' + formatYen(res.taxIncl) + ' paid, up to ' + formatYen(res.grossTax) +
            ' gross (' + formatYen(res.netYen) + ' est. after ' + res.feePct.toFixed(1) + '% fee).'
          : 'Your check: ' + res.verdict;
      }

      if (state.tab === 'tax') syncUrl();
      return res;
    }

    function recordPanelView(panelId) {
      viewedPanels.add(panelId);
      try {
        sessionStorage.setItem('tabikit_viewed_panels', JSON.stringify(Array.from(viewedPanels)));
      } catch (e) {
        // Ignore
      }
      if (packNudge && viewedPanels.size >= 3) {
        packNudge.hidden = false;
      }
    }

    function updateControlExplanation(panel, btnObj) {
      const banner = document.getElementById('control-verdict-banner');
      banner.classList.toggle('is-hazard', Boolean(btnObj.isHazard));
      document.getElementById('control-verdict-text').textContent = btnObj.verdict;
      document.getElementById('control-kanji').textContent = btnObj.kanji;
      document.getElementById('control-romaji').textContent = btnObj.romaji;
      document.getElementById('control-explanation').textContent = btnObj.explanation;

      const hazardBox = document.getElementById('control-hazard-box');
      if (btnObj.hazardBody) {
        document.getElementById('control-hazard-title').textContent = btnObj.hazardTitle || 'Warning';
        document.getElementById('control-hazard-body').textContent = btnObj.hazardBody;
        hazardBox.hidden = false;
      } else {
        hazardBox.hidden = true;
      }

      const tipEl = document.getElementById('control-tip');
      if (btnObj.tip) {
        tipEl.textContent = btnObj.tip;
        tipEl.hidden = false;
      } else {
        tipEl.hidden = true;
      }

      // Sync SVG button states IN PLACE without destroying focus
      const svgEl = svgStage.querySelector('svg');
      if (svgEl) {
        if (panel.screen) {
          const lcd1 = svgEl.querySelector('[data-lcd="1"]');
          const lcd2 = svgEl.querySelector('[data-lcd="2"]');
          if (lcd1) lcd1.textContent = btnObj.screen1 || panel.screen.defaultLine1;
          if (lcd2) lcd2.textContent = btnObj.screen2 || panel.screen.defaultLine2;
        }
        svgEl.querySelectorAll('.svg-btn').forEach(function (g) {
          const isSel = g.getAttribute('data-btn-id') === btnObj.id;
          const isHaz = g.getAttribute('data-hazard') === 'true';
          g.classList.toggle('is-selected', isSel);
          g.setAttribute('aria-pressed', isSel ? 'true' : 'false');

          const bg = g.querySelector('.btn-bg');
          const lbl = g.querySelector('.btn-label');
          const sub = g.querySelector('.btn-sub');
          const dot = g.querySelector('[data-hazard-dot="true"]');

          if (bg) {
            bg.setAttribute('fill', isSel ? (isHaz ? '#B3261E' : '#16211D') : '#FFFFFF');
            bg.setAttribute('stroke', isHaz ? '#B3261E' : (isSel ? '#16211D' : '#9AA6A0'));
            bg.setAttribute('stroke-width', isSel || isHaz ? '1.5' : '1');
          }
          if (lbl) {
            lbl.setAttribute('fill', isSel ? '#FFFFFF' : (isHaz ? '#B3261E' : '#16211D'));
          }
          if (sub) {
            sub.setAttribute('fill', isSel ? '#FFFFFF' : '#4A5852');
          }
          if (dot) {
            dot.setAttribute('fill', isSel ? '#FFFFFF' : '#B3261E');
          }
        });
      }

      // Sync Kanji chip index
      kanjiIndex.querySelectorAll('.kanji-chip').forEach(function (chip) {
        const isSel = chip.getAttribute('data-btn-id') === btnObj.id;
        chip.classList.toggle('is-selected', isSel);
        chip.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      });
    }

    function renderAppliancePanel(panelId, btnId) {
      if (!Appliances) return;
      const panel = Appliances.APPLIANCE_PANELS[panelId] || Appliances.APPLIANCE_PANELS.ac;
      const activeBtn = panel.buttons.find(function (b) { return b.id === btnId; }) ||
        panel.buttons.find(function (b) { return b.id === panel.defaultBtn; }) ||
        panel.buttons[0];

      state.panel = panel.id;
      state.btn = activeBtn.id;

      panelSwitchBtns.forEach(function (btn) {
        const active = btn.getAttribute('data-appliance') === panel.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      svgStage.innerHTML = Appliances.renderPanelSvg(panel.id, activeBtn.id);

      // Build clickable Kanji index below SVG
      kanjiIndex.innerHTML = '';
      panel.buttons.forEach(function (b) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'kanji-chip' + (b.isHazard ? ' is-hazard' : '') + (b.id === activeBtn.id ? ' is-selected' : '');
        chip.setAttribute('data-btn-id', b.id);
        chip.setAttribute('aria-pressed', b.id === activeBtn.id ? 'true' : 'false');
        chip.setAttribute('lang', 'ja');
        chip.textContent = b.kanji;
        chip.addEventListener('click', function () {
          state.btn = b.id;
          updateControlExplanation(panel, b);
          if (state.tab === 'controls') syncUrl();
        });
        kanjiIndex.appendChild(chip);
      });

      // Wire SVG click, keyboard focus, and Enter/Space
      svgStage.querySelectorAll('.svg-btn').forEach(function (g) {
        const id = g.getAttribute('data-btn-id');
        const btnObj = panel.buttons.find(function (b) { return b.id === id; });
        if (!btnObj) return;

        function selectThis() {
          state.btn = btnObj.id;
          updateControlExplanation(panel, btnObj);
          if (state.tab === 'controls') syncUrl();
        }

        g.addEventListener('click', selectThis);
        g.addEventListener('focus', selectThis);
        g.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            selectThis();
          }
        });
      });

      updateControlExplanation(panel, activeBtn);
      if (state.tab === 'controls') {
        recordPanelView(panel.id);
        syncUrl();
      }
    }

    function activateTab(tabName, shouldFocusTab) {
      if (!tabPanels[tabName]) return;
      state.tab = tabName;

      tabBtns.forEach(function (btn) {
        const isSelected = btn.getAttribute('data-tab') === tabName;
        btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        btn.setAttribute('tabindex', isSelected ? '0' : '-1');
        if (isSelected && shouldFocusTab) btn.focus();
      });

      Object.keys(tabPanels).forEach(function (key) {
        tabPanels[key].hidden = key !== tabName;
      });

      if (tabName === 'controls') {
        recordPanelView(state.panel);
      }
      syncUrl();
    }

    function openPrintablePreview(shouldScroll) {
      printableSheet.hidden = false;
      togglePreviewBtn.setAttribute('aria-expanded', 'true');
      togglePreviewBtn.textContent = 'Hide printable sheet';
      if (shouldScroll) {
        printableSheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function closePrintablePreview() {
      printableSheet.hidden = true;
      togglePreviewBtn.setAttribute('aria-expanded', 'false');
      togglePreviewBtn.textContent = 'Preview free sample sheet';
    }

    // Event bindings: Tabs (click + Arrow / Home / End keyboard navigation)
    tabBtns.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        activateTab(btn.getAttribute('data-tab'), false);
      });
      btn.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
          ev.preventDefault();
          const dir = ev.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (index + dir + tabBtns.length) % tabBtns.length;
          activateTab(tabBtns[nextIdx].getAttribute('data-tab'), true);
        } else if (ev.key === 'Home') {
          ev.preventDefault();
          activateTab(tabBtns[0].getAttribute('data-tab'), true);
        } else if (ev.key === 'End') {
          ev.preventDefault();
          activateTab(tabBtns[tabBtns.length - 1].getAttribute('data-tab'), true);
        }
      });
    });

    // Event bindings: Dimension & Weight unit toggles (with live value conversion)
    document.querySelectorAll('[data-dim-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextUnit = btn.getAttribute('data-dim-unit');
        if (nextUnit === state.dimUnit) return;
        const factor = nextUnit === 'in' ? (1 / 2.54) : 2.54;
        [lengthInput, widthInput, heightInput].forEach(function (inp) {
          const val = Number(inp.value);
          if (Number.isFinite(val) && val > 0) {
            inp.value = String(Math.round(val * factor * 10) / 10);
          }
        });
        state.dimUnit = nextUnit;
        updateUnitUI();
        renderLuggage();
      });
    });

    document.querySelectorAll('[data-wt-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextUnit = btn.getAttribute('data-wt-unit');
        if (nextUnit === state.wtUnit) return;
        const val = Number(weightInput.value);
        if (weightInput.value.trim() !== '' && Number.isFinite(val) && val > 0) {
          const factor = nextUnit === 'lb' ? (1 / 0.45359237) : 0.45359237;
          weightInput.value = String(Math.round(val * factor * 10) / 10);
        }
        state.wtUnit = nextUnit;
        updateUnitUI();
        renderLuggage();
      });
    });

    // Event bindings: 1-Tap Suitcase Size Presets
    document.querySelectorAll('[data-bag-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cmL = Number(btn.getAttribute('data-l'));
        const cmW = Number(btn.getAttribute('data-w'));
        const cmH = Number(btn.getAttribute('data-h'));
        const kgWt = Number(btn.getAttribute('data-wt'));
        const dimFactor = state.dimUnit === 'in' ? (1 / 2.54) : 1;
        const wtFactor = state.wtUnit === 'lb' ? (1 / 0.45359237) : 1;
        lengthInput.value = String(Math.round(cmL * dimFactor * 10) / 10);
        widthInput.value = String(Math.round(cmW * dimFactor * 10) / 10);
        heightInput.value = String(Math.round(cmH * dimFactor * 10) / 10);
        weightInput.value = String(Math.round(kgWt * wtFactor * 10) / 10);
        renderLuggage();
      });
    });

    // Event bindings: 1-Tap Tax Amount Presets
    document.querySelectorAll('[data-tax-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        taxAmountInput.value = btn.getAttribute('data-tax-preset');
        renderTax();
      });
    });

    // Event bindings: Yamato drop-off checkbox (lives inside Yamato shipping block on right)
    if (dropoffCheck) {
      dropoffCheck.addEventListener('change', renderLuggage);
    }

    // Event bindings: Luggage form live update + explicit submit focus
    luggageForm.addEventListener('input', renderLuggage);
    luggageForm.addEventListener('change', renderLuggage);
    luggageForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      const res = renderLuggage();
      if (res && res.valid) {
        document.getElementById('luggage-result').focus();
      } else if (res) {
        const focusMap = { length: lengthInput, width: widthInput, height: heightInput, weight: weightInput };
        const badInput = focusMap[res.invalidField] || lengthInput;
        badInput.focus();
      }
    });

    // Event bindings: Tax toggles & form
    document.querySelectorAll('[data-tax-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.taxMode = btn.getAttribute('data-tax-mode');
        updateTaxToggleUI();
        renderTax();
      });
    });

    document.querySelectorAll('[data-tax-rate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.taxRate = Number(btn.getAttribute('data-tax-rate'));
        updateTaxToggleUI();
        renderTax();
      });
    });

    taxForm.addEventListener('input', function () {
      updateTaxToggleUI();
      renderTax();
    });
    taxForm.addEventListener('change', function () {
      updateTaxToggleUI();
      renderTax();
    });
    taxForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      updateTaxToggleUI();
      const res = renderTax();
      if (res && res.valid) {
        document.getElementById('tax-result').focus();
      } else {
        taxAmountInput.focus();
      }
    });

    // Event bindings: Room appliance panel switcher
    panelSwitchBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextPanel = btn.getAttribute('data-appliance');
        const panelObj = Appliances.APPLIANCE_PANELS[nextPanel];
        if (!panelObj) return;
        renderAppliancePanel(nextPanel, panelObj.defaultBtn);
      });
    });

    // Event bindings: Copy link buttons
    document.querySelectorAll('.copy-link-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        syncUrl();
        const urlToCopy = window.location.href;
        const originalText = 'Copy link to this result';

        function showStatus(msg) {
          btn.textContent = msg;
          setTimeout(function () {
            btn.textContent = originalText;
          }, 2200);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(urlToCopy).then(function () {
            showStatus('Link copied');
          }).catch(function () {
            showStatus(fallbackCopy(urlToCopy) ? 'Link copied' : 'Copy from address bar');
          });
        } else {
          showStatus(fallbackCopy(urlToCopy) ? 'Link copied' : 'Copy from address bar');
        }
      });
    });

    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      let copied = false;
      try {
        copied = Boolean(document.execCommand('copy'));
      } catch (e) {
        copied = false;
      }
      document.body.removeChild(ta);
      return copied;
    }

    // Printable sheet preview & print triggers
    togglePreviewBtn.addEventListener('click', function () {
      if (printableSheet.hidden) {
        openPrintablePreview(true);
      } else {
        closePrintablePreview();
      }
    });
    closePreviewBtn.addEventListener('click', closePrintablePreview);
    printSheetNowBtn.addEventListener('click', function () { window.print(); });
    headerPrintBtn.addEventListener('click', function () {
      openPrintablePreview(false);
      window.print();
    });

    // Initial boot
    applyUrlState();
    updateUnitUI();
    updateTaxToggleUI();
    renderLuggage();
    renderTax();
    renderAppliancePanel(state.panel, state.btn);
    activateTab(state.tab, false);
    if (viewedPanels.size >= 3 && packNudge) {
      packNudge.hidden = false;
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBrowser);
    } else {
      initBrowser();
    }
  }

  return {
    CONFIG: CONFIG,
    ALLOWED_LINES: ALLOWED_LINES,
    CITIES: CITIES,
    YAMATO_RATES: YAMATO_RATES,
    getLinkDisclosure: getLinkDisclosure,
    getDimensionClass: getDimensionClass,
    getWeightClass: getWeightClass,
    detectCorridor: detectCorridor,
    getLeadDays: getLeadDays,
    calculateLuggage: calculateLuggage,
    calculateTaxRefund: calculateTaxRefund
  };
}));
