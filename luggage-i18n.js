/* TabiKit JP — Localized Shinkansen Oversized Baggage & Yamato TA-Q-BIN Calculator (KO / ZH-Hant)
 * Exact math & verbatim Yamato rate table parity with app.js (verified 2026-12-29).
 * Zero dependencies. Works offline. State synced to URL query/hash.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TabiKitLuggageI18n = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CONFIG = {
    verifiedDate: '2026-12-29',
    fx: {
      ko: { krwPer100Jpy: 920 },
      zh: { twdPer1Jpy: 0.21 }
    },
    links: {
      shinkansenBooking: {
        url: 'https://smart-ex.jp/en/index.php',
        isAffiliate: false,
        disclosure: {
          ko: 'JR 공식 SmartEX 안내 페이지입니다. 제휴 수수료 없음.',
          zh: 'JR 官方 SmartEX 頁面，無分潤佣金。'
        }
      },
      luggageDelivery: {
        url: 'https://www.kuronekoyamato.co.jp/ytc/en/send/services/hands-freetravel/',
        isAffiliate: false,
        disclosure: {
          ko: '야마토 운수 공식 안내 페이지입니다. 제휴 수수료 없음.',
          zh: '黑貓宅急便官方頁面，無分潤佣金。'
        }
      }
    }
  };

  const ALLOWED_LINES = ['auto', 'tokaido_sanyo_kyushu', 'jr_east', 'jr_west_hokuriku', 'non_shinkansen'];

  const CITIES = {
    tokyo: { label: { ko: '도쿄 (간토)', zh: '東京（關東）' }, yamatoOrigin: '関東', yamatoDest: 'kanto', pref: 'tokyo', singlePref: true },
    hakone: { label: { ko: '하코네·요코하마 (간토)', zh: '箱根・橫濱（關東）' }, yamatoOrigin: '関東', yamatoDest: 'kanto', pref: 'kanagawa', singlePref: true },
    nagano: { label: { ko: '나가노 (신에쓰)', zh: '長野（信越）' }, yamatoOrigin: '信越', yamatoDest: 'shinetsu', pref: 'nagano', singlePref: true },
    sendai: { label: { ko: '센다이 (도호쿠)', zh: '仙台（東北）' }, yamatoOrigin: '南東北', yamatoDest: 'minamitohoku', pref: 'miyagi', singlePref: true },
    nagoya: { label: { ko: '나고야 (주부)', zh: '名古屋（中部）' }, yamatoOrigin: '中部', yamatoDest: 'chubu', pref: 'aichi', singlePref: true },
    kanazawa: { label: { ko: '가나자와 (호쿠리쿠)', zh: '金澤（北陸）' }, yamatoOrigin: '北陸', yamatoDest: 'hokuriku', pref: 'ishikawa', singlePref: true },
    kansai: { label: { ko: '교토·오사카 (간사이)', zh: '京都・大阪（關西）' }, yamatoOrigin: '関西', yamatoDest: 'kansai', pref: 'kansai_multi', singlePref: false },
    hiroshima: { label: { ko: '히로시마 (주고쿠)', zh: '廣島（中國）' }, yamatoOrigin: '中国', yamatoDest: 'chugoku', pref: 'hiroshima', singlePref: true },
    fukuoka: { label: { ko: '후쿠오카 (규슈)', zh: '福岡（九州）' }, yamatoOrigin: '九州', yamatoDest: 'kyushu', pref: 'fukuoka', singlePref: true },
    sapporo: { label: { ko: '삿포로 (홋카이도)', zh: '札幌（北海道）' }, yamatoOrigin: '北海道', yamatoDest: 'hokkaido', pref: 'hokkaido', singlePref: true }
  };

  // Verbatim official Yamato TA-Q-BIN cash tax-included rates (JPY), verified 2026-12-29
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

  function formatLocalFx(lang, yen) {
    if (lang === 'ko') {
      const krw = Math.round((yen / 100) * CONFIG.fx.ko.krwPer100Jpy);
      return '약 ' + krw.toLocaleString('en-US') + '원';
    }
    const twd = Math.round(yen * CONFIG.fx.zh.twdPer1Jpy);
    return '約 NT$' + twd.toLocaleString('en-US');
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

  function formatDropoffDate(travelDateStr, leadDays, lang) {
    const utc = parseIsoDateUtc(travelDateStr);
    if (utc === null) return null;
    const dropUtc = utc - leadDays * 86400000;
    const d = new Date(dropUtc);
    const month = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    if (lang === 'ko') {
      const wd = ['일', '월', '화', '수', '목', '금', '토'];
      return month + '월 ' + day + '일 (' + wd[d.getUTCDay()] + ')';
    }
    const wdZh = ['日', '一', '二', '三', '四', '五', '六'];
    return month + '月' + day + '日（' + wdZh[d.getUTCDay()] + '）';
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

  function detectCorridor(fromKey, toKey, lineOverride, lang) {
    const l = lang === 'zh' ? 'zh' : 'ko';

    if (lineOverride === 'tokaido_sanyo_kyushu') {
      return { code: 'tokaido_sanyo_kyushu', label: l === 'ko' ? '도카이도·산요·규슈 신칸센' : '東海道・山陽・九州新幹線' };
    }
    if (lineOverride === 'jr_east') {
      return { code: 'jr_east', label: l === 'ko' ? 'JR 동일본 신칸센' : 'JR東日本新幹線' };
    }
    if (lineOverride === 'jr_west_hokuriku') {
      return { code: 'jr_west_hokuriku', label: l === 'ko' ? 'JR 서일본 호쿠리쿠·선더버드' : 'JR西日本北陸新幹線・雷鳥號' };
    }
    if (lineOverride === 'non_shinkansen') {
      return { code: 'non_shinkansen', label: l === 'ko' ? '항공편·일반열차·버스' : '國內線航班・一般鐵路・巴士' };
    }

    if (fromKey === toKey) {
      return { code: 'non_shinkansen', label: l === 'ko' ? '동일 지역 이동' : '同區域移動' };
    }
    if (fromKey === 'sapporo' || toKey === 'sapporo') {
      return { code: 'non_shinkansen', label: l === 'ko' ? '국내선 항공 또는 홋카이도 환승' : '國內線航班或北海道轉乘' };
    }

    if (fromKey === 'kanazawa' || toKey === 'kanazawa') {
      const other = fromKey === 'kanazawa' ? toKey : fromKey;
      if (other === 'kansai') {
        return { code: 'jr_west_hokuriku', label: l === 'ko' ? 'JR 서일본 호쿠리쿠·선더버드' : 'JR西日本北陸新幹線・雷鳥號' };
      }
      if (other === 'nagoya') {
        return {
          code: 'tokaido_connection',
          label: l === 'ko' ? '호쿠리쿠 + 시라사기·도카이도 환승' : '北陸新幹線 + 白鷺號／東海道轉乘',
          transferNote: l === 'ko'
            ? '마이바라역에서 도카이도 신칸센으로 환승해 나고야로 이동하는 경우 도카이도 구간 특대수하물 좌석 예약이 필요합니다(직통 특급 시라사기는 예약 불필요).'
            : '若於米原站轉乘東海道新幹線往返名古屋，東海道區間須預約特大行李放置處附帶席（直達特急白鷺號無需預約）。'
        };
      }
      if (other === 'hakone') {
        return {
          code: 'tokaido_connection',
          label: l === 'ko' ? '호쿠리쿠 + 도카이도 신칸센 환승' : '北陸新幹線 + 東海道新幹線轉乘',
          transferNote: l === 'ko'
            ? '도쿄역에서 신요코하마·오다와라행 도카이도 신칸센으로 환승할 때 도카이도 구간 특대수하물 좌석 예약이 필요합니다.'
            : '經東京站轉乘東海道新幹線前往新橫濱或小田原時，東海道區間須預約特大行李座位。'
        };
      }
      if (other === 'hiroshima' || other === 'fukuoka') {
        return {
          code: 'tokaido_connection',
          label: l === 'ko' ? '호쿠리쿠 + 선더버드 + 산요 신칸센' : '北陸 + 雷鳥號 + 山陽新幹線',
          transferNote: l === 'ko'
            ? '쓰루가·신오사카 환승 후 이용하는 산요 신칸센 구간에는 특대수하물 좌석 예약이 필요합니다.'
            : '於敦賀及新大阪轉乘山陽新幹線時，山陽區間須預約特大行李座位。'
        };
      }
      return { code: 'jr_east', label: l === 'ko' ? 'JR 동일본·호쿠리쿠 신칸센' : 'JR東日本・北陸新幹線' };
    }

    if (fromKey === 'nagano' || toKey === 'nagano') {
      const other = fromKey === 'nagano' ? toKey : fromKey;
      if (other === 'tokyo' || other === 'sendai') {
        return { code: 'jr_east', label: l === 'ko' ? 'JR 동일본 신칸센' : 'JR東日本新幹線' };
      }
      if (other === 'nagoya') {
        return {
          code: 'non_shinkansen',
          label: l === 'ko' ? 'JR 특급 시나노 (신칸센 없음)' : 'JR 特急信濃號（非新幹線）',
          routeNote: l === 'ko'
            ? '나가노–나고야 직통 특급 시나노는 신칸센 특대수하물 예약 규정이 없습니다. 도쿄 경유 도카이도 신칸센 이용 시에만 160cm 초과 예약이 필요합니다.'
            : '長野往返名古屋之直達特急信濃號無新幹線特大行李預約規定；若改經東京轉搭東海道新幹線，超過 160 cm 仍須預約。'
        };
      }
      return {
        code: 'tokaido_connection',
        label: l === 'ko' ? 'JR 동일본 + 도카이도·산요 환승' : 'JR東日本 + 東海道・山陽轉乘',
        transferNote: l === 'ko'
          ? 'JR 동일본 구간은 예약 불필요하지만, 도쿄역에서 도카이도·산요 신칸센으로 환승하는 구간에는 특대수하물 좌석 예약이 필요합니다.'
          : 'JR東日本區間無需預約，但於東京站轉搭東海道或山陽新幹線區間時，仍須預約特大行李座位。'
      };
    }

    if (fromKey === 'sendai' || toKey === 'sendai') {
      const other = fromKey === 'sendai' ? toKey : fromKey;
      if (other === 'tokyo') {
        return { code: 'jr_east', label: l === 'ko' ? 'JR 동일본 도호쿠 신칸센' : 'JR東日本東北新幹線' };
      }
      return {
        code: 'tokaido_connection',
        label: l === 'ko' ? 'JR 동일본 + 도카이도·산요 환승' : 'JR東日本 + 東海道・山陽轉乘',
        transferNote: l === 'ko'
          ? '도호쿠 신칸센 구간은 예약 불필요하지만, 도쿄역에서 도카이도·산요 신칸센으로 환승하는 구간에는 특대수하물 좌석 예약이 필요합니다.'
          : '東北新幹線區間無需預約，但於東京站轉乘東海道或山陽新幹線時，該區間須預約特大行李座位。'
      };
    }

    return { code: 'tokaido_sanyo_kyushu', label: l === 'ko' ? '도카이도·산요·규슈 신칸센' : '東海道・山陽・九州新幹線' };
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

  function calculateLuggageI18n(input) {
    const lang = input.lang === 'zh' ? 'zh' : 'ko';
    const dimUnit = input.dimUnit === 'in' ? 'in' : 'cm';
    const wtUnit = input.wtUnit === 'lb' ? 'lb' : 'kg';
    const fromKey = CITIES[input.from] ? input.from : 'tokyo';
    const toKey = CITIES[input.to] ? input.to : 'kansai';
    const lineOverride = ALLOWED_LINES.indexOf(input.line) !== -1 ? input.line : 'auto';
    const dropoff = Boolean(input.dropoff);

    const l = Number(input.length);
    const w = Number(input.width);
    const h = Number(input.height);
    const dimErr = lang === 'ko'
      ? '가로·세로·높이에 0보다 큰 숫자를 입력해 주세요.'
      : '請為長、寬、高輸入大於 0 的數值。';
    if (!Number.isFinite(l) || l <= 0) return { valid: false, invalidField: 'length', error: dimErr };
    if (!Number.isFinite(w) || w <= 0) return { valid: false, invalidField: 'width', error: dimErr };
    if (!Number.isFinite(h) || h <= 0) return { valid: false, invalidField: 'height', error: dimErr };

    let weightKg = null;
    let weightKgDisplay = null;
    if (input.weight !== null && input.weight !== undefined && String(input.weight).trim() !== '') {
      const parsedW = Number(input.weight);
      if (!Number.isFinite(parsedW) || parsedW < 0) {
        return {
          valid: false,
          invalidField: 'weight',
          error: lang === 'ko'
            ? '무게는 음수일 수 없습니다. 모르면 비워 두세요.'
            : '重量不可為負數，若不確定請留空。'
        };
      }
      if (parsedW > 0) {
        weightKg = wtUnit === 'lb' ? parsedW * 0.45359237 : parsedW;
        weightKgDisplay = Math.round(weightKg * 10) / 10;
      }
    }

    const rawTotal = l + w + h;
    const totalCm = dimUnit === 'in' ? rawTotal * 2.54 : rawTotal;
    const totalCmDisplay = Math.round(totalCm * 10) / 10;

    // Evaluate all limits against 1-decimal rounded display values
    const corridor = detectCorridor(fromKey, toKey, lineOverride, lang);
    const overShinkansenSize = totalCmDisplay > 250;
    const overWeightLimit = weightKgDisplay !== null && weightKgDisplay > 30;

    let shinkansenStatus = 'ok';
    let shinkansenHeadline = '';
    let verdict = '';
    let reason = '';
    let isHazard = false;

    if (overShinkansenSize || overWeightLimit) {
      shinkansenStatus = 'prohibited';
      isHazard = true;
      if (!overShinkansenSize && overWeightLimit) {
        shinkansenHeadline = lang === 'ko' ? '반입 불가 (30kg 초과)' : '無法攜帶（超過 30 kg）';
        verdict = lang === 'ko'
          ? '30kg을 초과해 신칸센과 야마토 택배 모두 이용할 수 없습니다.'
          : '超過 30 公斤上限，新幹線與黑貓宅急便皆無法攜帶或寄送。';
        reason = lang === 'ko'
          ? '현재 ' + weightKgDisplay + ' kg으로 JR 신칸센·야마토 타큐빈 1개당 30 kg 제한을 넘습니다. 30 kg 이하로 나눠 포장하세요.'
          : '目前重量為 ' + weightKgDisplay + ' kg，已超過 JR 新幹線與黑貓宅急便單件 30 kg 上限，請分裝至 30 kg 以下。';
      } else if (overShinkansenSize && overWeightLimit) {
        shinkansenHeadline = lang === 'ko' ? '반입 불가 (규격·무게 초과)' : '無法攜帶（尺寸與重量皆超標）';
        verdict = lang === 'ko'
          ? '신칸센과 야마토 택배 모두 크기·무게 제한을 초과했습니다.'
          : '尺寸與重量皆超過新幹線及黑貓宅急便上限，無法攜帶或寄送。';
        reason = lang === 'ko'
          ? '삼변 합계 ' + totalCmDisplay + ' cm / ' + weightKgDisplay + ' kg으로 신칸센(250 cm / 30 kg)과 야마토 타큐빈(200 cm / 30 kg) 한도를 모두 넘습니다.'
          : '三邊總和 ' + totalCmDisplay + ' cm、重 ' + weightKgDisplay + ' kg，同時超過新幹線（250 cm／30 kg）與黑貓宅急便（200 cm／30 kg）規定。';
      } else {
        shinkansenHeadline = lang === 'ko' ? '반입 불가 (250cm 초과)' : '無法攜帶（超過 250 cm）';
        verdict = lang === 'ko'
          ? '250cm를 초과해 신칸센과 야마토 택배 모두 이용할 수 없습니다.'
          : '超過 250 cm 上限，新幹線與黑貓宅急便皆無法攜帶或寄送。';
        reason = lang === 'ko'
          ? '삼변 합계 ' + totalCmDisplay + ' cm로 신칸센 최대 한도(250 cm)와 일반 야마토 택배(200 cm)를 모두 초과합니다.'
          : '三邊總和 ' + totalCmDisplay + ' cm，已超過新幹線最大上限（250 cm）與一般黑貓宅急便上限（200 cm）。';
      }
    } else if (corridor.code === 'non_shinkansen') {
      shinkansenStatus = 'non_shinkansen';
      if (fromKey === toKey) {
        shinkansenHeadline = lang === 'ko' ? '신칸센 미이용 구간' : '無須搭乘新幹線';
        verdict = lang === 'ko'
          ? '신칸센 이용 구간이 아닙니다. 호텔 간 배송은 아래 야마토 요금을 확인하세요.'
          : '此行程為同區域移動，無須搭乘新幹線。如需飯店寄送請參考下方黑貓運費。';
        reason = lang === 'ko'
          ? CITIES[fromKey].label.ko + ' 내 이동입니다(' + totalCmDisplay + ' cm, 철도 한도 250 cm 이내).'
          : CITIES[fromKey].label.zh + ' 內移動（' + totalCmDisplay + ' cm，符合鐵路 250 cm 內規定）。';
      } else if (corridor.routeNote) {
        shinkansenHeadline = lang === 'ko' ? '특급 열차 직통 구간' : '直達特急列車區間';
        verdict = lang === 'ko'
          ? '직통 신칸센 구간이 아닙니다. 특급 열차에는 특대수하물 사전 예약 규정이 없습니다.'
          : '此路線無直達新幹線，搭乘直達特急無特大行李預約規定。';
        reason = corridor.routeNote;
      } else {
        shinkansenHeadline = lang === 'ko' ? '직통 신칸센 없음' : '無直達新幹線';
        verdict = lang === 'ko'
          ? '직통 신칸센이 없는 구간입니다. 국내선 항공사 수하물 규정 또는 야마토 택배를 확인하세요.'
          : '此路線無直達新幹線，請確認日本國內線航空行李規定或改寄黑貓宅急便。';
        reason = lang === 'ko'
          ? CITIES[fromKey].label.ko + '–' + CITIES[toKey].label.ko + ' 구간은 항공편 이용이 일반적입니다.'
          : CITIES[fromKey].label.zh + '往返' + CITIES[toKey].label.zh + '多搭乘國內線班機，請留意航空公司尺寸與重量上限。';
      }
    } else if (corridor.code === 'jr_east') {
      if (totalCmDisplay <= 160) {
        shinkansenStatus = 'ok';
        shinkansenHeadline = lang === 'ko' ? '사전 예약 불필요' : '免預約直接上車';
        verdict = lang === 'ko'
          ? '특대수하물 사전 예약이 필요 없습니다.'
          : '無須預約特大行李座位，可直接攜帶上車。';
        reason = lang === 'ko'
          ? '합계 ' + totalCmDisplay + ' cm로 선반에 실을 수 있으며, JR 동일본 신칸센은 250 cm 이하 사전 예약제가 없습니다.'
          : '總和 ' + totalCmDisplay + ' cm 可放上方行李架；JR東日本新幹線 250 cm 以內皆無須預約。';
      } else {
        shinkansenStatus = 'jr_east_large';
        shinkansenHeadline = lang === 'ko' ? '선착순 무료 적재 (예약제 없음)' : '先到先放（無預約制）';
        verdict = lang === 'ko'
          ? '이 노선은 특대수하물 예약제가 없습니다. 차량 끝 선반을 선착순으로 이용하세요.'
          : '此路線無特大行李預約制度，車廂末端行李架採先到先放制。';
        reason = lang === 'ko'
          ? 'JR 동일본 신칸센(도호쿠·조에쓰·호쿠리쿠 등)은 160 cm 초과~250 cm(30 kg 이하)도 별도 좌석 예약이 필요 없습니다.'
          : 'JR東日本新幹線（東北・上越・北陸等）超過 160 cm 至 250 cm（30 kg 以下）無須預約，建議提早上車放置。';
      }
    } else if (corridor.code === 'jr_west_hokuriku') {
      if (totalCmDisplay <= 160) {
        shinkansenStatus = 'ok';
        shinkansenHeadline = lang === 'ko' ? '사전 예약 불필요' : '免預約直接上車';
        verdict = lang === 'ko'
          ? '특대수하물 사전 예약이 필요 없습니다.'
          : '無須預約特大行李座位，可直接攜帶上車。';
        reason = lang === 'ko'
          ? '합계 ' + totalCmDisplay + ' cm로 JR 서일본 호쿠리쿠 신칸센·선더버드 선반에 실을 수 있습니다.'
          : '總和 ' + totalCmDisplay + ' cm 可直接放入 JR西日本北陸新幹線與雷鳥號行李架。';
      } else {
        shinkansenStatus = 'jr_west_hokuriku_large';
        shinkansenHeadline = lang === 'ko' ? '선착순 무료 적재 (예약제 없음)' : '先到先放（無預約制）';
        verdict = lang === 'ko'
          ? '이 노선은 도카이도식 특대수하물 예약제가 없습니다. 공용 선반을 선착순으로 이용하세요.'
          : '此路線不適用東海道特大行李預約規定，行李置放空間採先到先放制。';
        reason = lang === 'ko'
          ? 'JR 서일본 호쿠리쿠 신칸센 + 특급 선더버드(쓰루가 환승)는 250 cm·30 kg 이하 사전 예약 없이 무료 탑승 가능합니다.'
          : 'JR西日本北陸新幹線搭配特急雷鳥號（敦賀轉乘）250 cm、30 kg 以下無須預約特大行李座位。';
      }
    } else {
      // Tokaido / Sanyo / Kyushu / Tokaido connection
      if (totalCmDisplay <= 160) {
        shinkansenStatus = 'ok';
        shinkansenHeadline = lang === 'ko' ? '사전 예약 불필요' : '免預約直接上車';
        verdict = lang === 'ko'
          ? '특대수하물 사전 예약이 필요 없습니다.'
          : '無須預約特大行李座位，可直接攜帶上車。';
        reason = lang === 'ko'
          ? '삼변 합계 ' + totalCmDisplay + ' cm로 160 cm 이하 기준을 충족해 선반이나 좌석 앞 공간에 둘 수 있습니다.'
          : '三邊總和 ' + totalCmDisplay + ' cm 符合 160 cm 以內規定，可置於上方行李架或座位前方。';
      } else {
        shinkansenStatus = 'reservation_required';
        shinkansenHeadline = lang === 'ko' ? '특대수하물 좌석 사전 예약 필수 (무료)' : '須預約特大行李座位（免費）';
        verdict = lang === 'ko'
          ? '특대수하물 좌석을 사전 예약하세요. 사전 예약은 무료이며, 미예약 탑승 시 ¥1,000 수수료가 부과됩니다.'
          : '請事先預約「特大行李放置處附帶席」。事前預約免費；未預約直接上車將加收 ¥1,000 手續費。';
        reason = (lang === 'ko'
          ? '합계 ' + totalCmDisplay + ' cm (160 cm 초과~250 cm 이하)입니다. '
          : '三邊總和 ' + totalCmDisplay + ' cm（超過 160 cm 至 250 cm 以內）。') +
          (corridor.transferNote || (lang === 'ko'
            ? corridor.label + ' 예매 시 특대수하물 지정석을 선택하세요.'
            : '購買 ' + corridor.label + ' 車票時請勾選特大行李座位。'));
      }
    }

    if (weightKgDisplay === null && !isHazard) {
      reason += lang === 'ko'
        ? ' 30 kg 한도와 무게 기준 택배 등급 확인을 위해 무게를 입력해 보세요.'
        : ' 建議填寫重量以確認 30 kg 上限與黑貓重量計費級距。';
    }

    // Yamato TA-Q-BIN exact rules & official rates
    const overYamatoSize = totalCmDisplay > 200;
    const yamatoEligible = !overYamatoSize && !overWeightLimit;
    let yamato;

    if (!yamatoEligible) {
      const reasons = [];
      if (overYamatoSize) reasons.push(lang === 'ko' ? '삼변 합계 ' + totalCmDisplay + ' cm' : '三邊總和 ' + totalCmDisplay + ' cm');
      if (overWeightLimit) reasons.push(lang === 'ko' ? '무게 ' + weightKgDisplay + ' kg' : '重量 ' + weightKgDisplay + ' kg');
      yamato = {
        eligible: false,
        billedSize: null,
        dimClass: null,
        weightClass: null,
        pushedByWeight: false,
        baseFare: null,
        finalFare: null,
        leadDays: null,
        dropoffDate: null,
        konbiniWarning: false,
        message: lang === 'ko'
          ? '야마토 타큐빈 최대 규격(Size 200: 200 cm / 30 kg)을 초과해 일반 택배로 보낼 수 없습니다.'
          : '超過黑貓宅急便 Size 200 上限（200 cm／30 kg），一般宅急便無法寄送。',
        detail: lang === 'ko'
          ? '입력값(' + reasons.join(', ') + ')이 한도를 초과합니다. 짐을 두 개로 나누거나 대형 화물·전용 공항 송영 서비스를 이용하세요.'
          : '您的行李（' + reasons.join('、') + '）已超過單件上限，請分裝成兩件或改用大型貨運／機場專車服務。'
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
      const leadDays = getLeadDays(fromKey, toKey);
      const dropoffDate = formatDropoffDate(input.travelDate, leadDays, lang);

      const detailParts = [];
      if (pushedByWeight) {
        detailParts.push(
          lang === 'ko'
            ? '무게(' + weightKgDisplay + ' kg → Size ' + weightClass + ')가 크기 등급(Size ' + dimClass + ')보다 커서 Size ' + billedSize + ' 요금이 적용됩니다.'
            : '因重量（' + weightKgDisplay + ' kg → Size ' + weightClass + '）高於尺寸級距（Size ' + dimClass + '），依較大者計收 Size ' + billedSize + ' 運費。'
        );
      } else if (weightClass !== null) {
        detailParts.push(
          lang === 'ko'
            ? '현금 세금포함 공식 운임' + (dropoff ? ' (-¥100 직접 접수 할인 적용)' : '') + '.'
            : '官方現金含稅運費' + (dropoff ? '（已折抵 -¥100 自行寄件優惠）' : '') + '。'
        );
      } else {
        detailParts.push(
          lang === 'ko'
            ? '크기(' + totalCmDisplay + ' cm) 기준 등급이며, 무게가 등급 기준을 넘으면 상위 요금이 적용됩니다.'
            : '依尺寸（' + totalCmDisplay + ' cm）計算，若重量超過該級距上限將改以較高級距計費。'
        );
      }

      if (fromKey === 'kansai' && toKey === 'kansai') {
        const spFare = dropoff ? samePrefFare - 100 : samePrefFare;
        detailParts.push(
          lang === 'ko'
            ? '교토–오사카 간사이 권역 요금 기준(동일 부·현 내 배송은 ' + formatYen(spFare) + ').'
            : '此為京都–大阪關西區域運費（同府縣內寄送為 ' + formatYen(spFare) + '）。'
        );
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
        leadDays: leadDays,
        dropoffDate: dropoffDate,
        konbiniWarning: billedSize >= 180,
        fareText: (lang === 'ko' ? '약 ' : '約 ') + formatYen(finalFare) + (lang === 'ko' ? ' (' : '（') + formatLocalFx(lang, finalFare) + (lang === 'ko' ? ')' : '）'),
        detail: detailParts.join(' '),
        dropoffText: dropoffDate
          ? (lang === 'ko'
            ? dropoffDate + '까지 접수 권장 (' + leadDays + '일 전 마감 전)'
            : '建議於 ' + dropoffDate + ' 前寄件（提前 ' + leadDays + ' 天截單前）')
          : (lang === 'ko'
            ? '도착 ' + leadDays + '일 전 마감 전 접수 권장'
            : '建議提前 ' + leadDays + ' 天於截單前寄件'),
        warningText: billedSize >= 180
          ? (lang === 'ko'
            ? 'Size 180·200은 편의점에서 접수가 거절될 수 있습니다. 야마토 운수 영업소나 호텔 프런트를 이용하세요.'
            : 'Size 180、200 許多便利超商不予收件，請改至黑貓宅急便營業所或請飯店櫃檯代寄。')
          : ''
      };
    }

    let ctaLinkObj;
    let ctaLabel;
    if (shinkansenStatus === 'reservation_required') {
      ctaLabel = lang === 'ko' ? 'JR 공식 SmartEX 특대수하물 좌석 안내' : '前往 JR 官方 SmartEX 預約座位';
      ctaLinkObj = CONFIG.links.shinkansenBooking;
    } else if (!yamatoEligible || shinkansenStatus === 'prohibited' || corridor.code === 'non_shinkansen') {
      ctaLabel = lang === 'ko' ? '야마토 운수 빈손 여행 공식 안내' : '查看黑貓宅急便官方寄送資訊';
      ctaLinkObj = CONFIG.links.luggageDelivery;
    } else {
      ctaLabel = lang === 'ko' ? 'JR 공식 SmartEX 승차권 안내' : '查看 JR 官方 SmartEX 訂票資訊';
      ctaLinkObj = CONFIG.links.shinkansenBooking;
    }

    return {
      valid: true,
      lang: lang,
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
      cta: {
        label: ctaLabel,
        url: ctaLinkObj.url,
        disclosure: ctaLinkObj.disclosure[lang]
      }
    };
  }

  function initBrowser() {
    if (typeof document === 'undefined') return;
    const rootEl = document.getElementById('luggage-i18n-app');
    if (!rootEl) return;

    const lang = rootEl.getAttribute('data-lang') === 'zh' ? 'zh' : 'ko';
    const state = {
      dimUnit: 'cm',
      wtUnit: 'kg'
    };

    const form = document.getElementById('luggage-form');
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
    const copyBtn = document.getElementById('lug-copy-btn');

    travelDateInput.value = addDaysLocal(new Date(), 3);

    function readUrlParams() {
      const searchStr = window.location.search && window.location.search.length > 1
        ? window.location.search.slice(1)
        : (window.location.hash && window.location.hash.indexOf('=') !== -1
          ? window.location.hash.replace(/^#\??/, '')
          : '');
      return new URLSearchParams(searchStr);
    }

    function syncUrl() {
      const p = new URLSearchParams();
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
      const qs = p.toString();
      try {
        window.history.replaceState(null, '', window.location.pathname + '?' + qs);
      } catch (e) {
        try {
          window.location.hash = qs;
        } catch (err) {
          // Ignore
        }
      }
    }

    function applyUrlState() {
      const p = readUrlParams();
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
    }

    function syncPresetHighlight() {
      const l = Number(lengthInput.value);
      const w = Number(widthInput.value);
      const h = Number(heightInput.value);
      const totalCm = Number.isFinite(l) && Number.isFinite(w) && Number.isFinite(h)
        ? Math.round((state.dimUnit === 'in' ? (l + w + h) * 2.54 : (l + w + h)) * 10) / 10
        : null;
      document.querySelectorAll('[data-bag-preset]').forEach(function (btn) {
        const pTotal = Number(btn.getAttribute('data-l')) + Number(btn.getAttribute('data-w')) + Number(btn.getAttribute('data-h'));
        const matched = totalCm !== null && Math.abs(totalCm - pTotal) <= 0.6;
        btn.classList.toggle('is-active', matched);
        btn.setAttribute('aria-pressed', matched ? 'true' : 'false');
      });
    }

    function render() {
      syncPresetHighlight();
      const res = calculateLuggageI18n({
        lang: lang,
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

      const banner = document.getElementById('luggage-verdict-banner');
      const verdictEl = document.getElementById('luggage-verdict-text');
      const statusTitleEl = document.getElementById('shinkansen-status-title');
      const scalePin = document.getElementById('scale-pin');
      const scaleMarker = document.getElementById('scale-marker-line');
      const detectedSummary = document.getElementById('detected-line-summary');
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
        verdictEl.textContent = lang === 'ko' ? '입력값을 확인해 주세요.' : '請確認輸入數值。';
        statusTitleEl.textContent = lang === 'ko' ? '입력 오류' : '數值錯誤';
        statusTitleEl.classList.add('is-hazard');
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
        return;
      }

      dimError.hidden = true;
      weightError.hidden = true;

      banner.classList.toggle('is-hazard', res.isHazard);
      verdictEl.textContent = res.verdict;
      statusTitleEl.textContent = res.shinkansenHeadline;
      statusTitleEl.classList.toggle('is-hazard', res.isHazard);

      const pct = Math.min(98, Math.max(2, (res.totalCmDisplay / 280) * 100));
      scalePin.style.left = pct.toFixed(2) + '%';
      scalePin.classList.toggle('is-hazard', res.isHazard);
      scalePin.classList.toggle('align-left', pct < 18);
      scalePin.classList.toggle('align-right', pct > 82);
      scaleMarker.style.left = pct.toFixed(2) + '%';
      scaleMarker.classList.toggle('is-hazard', res.isHazard);

      if (detectedSummary) {
        const autoPrefix = lang === 'ko'
          ? (lineSelect.value === 'auto' ? '자동 판별 (' : '직접 선택 (')
          : (lineSelect.value === 'auto' ? '自動判別（' : '手動選擇（');
        const closeP = lang === 'ko' ? ')' : '）';
        detectedSummary.textContent = autoPrefix + res.corridor.label + closeP;
      }

      document.getElementById('metric-total-cm').textContent = res.totalCmDisplay + ' cm';
      document.getElementById('metric-corridor').textContent = res.corridor.label;
      const metricWeightEl = document.getElementById('metric-weight');
      metricWeightEl.classList.toggle('mono', res.weightKgDisplay !== null);
      metricWeightEl.textContent = res.weightKgDisplay !== null
        ? res.weightKgDisplay + ' kg'
        : (lang === 'ko' ? '미입력' : '未填寫');
      document.getElementById('luggage-reason').textContent = res.reason;

      if (!res.yamato.eligible) {
        sizeTag.textContent = lang === 'ko' ? '접수 불가' : '無法寄送';
        sizeTag.classList.remove('mono', 'is-exception');
        sizeTag.classList.add('is-hazard');
        fareEl.textContent = '';
        fareEl.hidden = true;
        detailEl.textContent = res.yamato.detail;
        dropoffDateEl.textContent = '';
        dropoffDateEl.hidden = true;
        if (dropoffWrap) dropoffWrap.hidden = true;
        warningEl.textContent = res.yamato.message;
        warningEl.hidden = false;
        fxNoteEl.hidden = true;
      } else {
        sizeTag.classList.remove('is-hazard');
        sizeTag.classList.toggle('is-exception', Boolean(res.yamato.pushedByWeight));
        sizeTag.classList.toggle('mono', !res.yamato.pushedByWeight);
        sizeTag.textContent = res.yamato.pushedByWeight
          ? 'Size ' + res.yamato.billedSize + (lang === 'ko' ? ' (무게 적용)' : '（依重量計費）')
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
        fxNoteEl.textContent = lang === 'ko'
          ? '야마토 운수 공식 현금 세금포함 운임표 기준 (참고 환율 100 JPY ≈ 920 KRW). 공항 타큐빈은 공항 수수료 및 조기 마감이 적용됩니다.'
          : '依黑貓宅急便官方現金含稅運費表計算（參考匯率 1 JPY ≈ 0.21 TWD）。機場宅急便另收機場手續費且須提早寄件。';
      }

      const ctaLink = document.getElementById('luggage-cta-link');
      ctaLink.textContent = res.cta.label;
      ctaLink.href = res.cta.url;
      document.getElementById('luggage-disclosure').textContent = res.cta.disclosure;

      syncUrl();
    }

    document.querySelectorAll('[data-bag-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const dimFactor = state.dimUnit === 'in' ? (1 / 2.54) : 1;
        const wtFactor = state.wtUnit === 'lb' ? (1 / 0.45359237) : 1;
        lengthInput.value = String(Math.round(Number(btn.getAttribute('data-l')) * dimFactor * 10) / 10);
        widthInput.value = String(Math.round(Number(btn.getAttribute('data-w')) * dimFactor * 10) / 10);
        heightInput.value = String(Math.round(Number(btn.getAttribute('data-h')) * dimFactor * 10) / 10);
        weightInput.value = String(Math.round(Number(btn.getAttribute('data-wt')) * wtFactor * 10) / 10);
        render();
      });
    });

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
        render();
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
        render();
      });
    });

    form.addEventListener('input', render);
    form.addEventListener('change', render);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      render();
    });
    if (dropoffCheck) dropoffCheck.addEventListener('change', render);

    if (copyBtn) {
      const orig = copyBtn.textContent;
      const okMsg = lang === 'ko' ? '링크 복사 완료' : '已複製連結';
      const failMsg = lang === 'ko' ? '주소창에서 복사해 주세요' : '請從網址列複製';

      function show(msg) {
        copyBtn.textContent = msg;
        setTimeout(function () { copyBtn.textContent = orig; }, 2200);
      }

      function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = Boolean(document.execCommand('copy')); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        return ok;
      }

      copyBtn.addEventListener('click', function () {
        syncUrl();
        const url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { show(okMsg); }).catch(function () {
            show(fallbackCopy(url) ? okMsg : failMsg);
          });
        } else {
          show(fallbackCopy(url) ? okMsg : failMsg);
        }
      });
    }

    applyUrlState();
    updateUnitUI();
    render();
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
    getDimensionClass: getDimensionClass,
    getWeightClass: getWeightClass,
    detectCorridor: detectCorridor,
    getLeadDays: getLeadDays,
    calculateLuggageI18n: calculateLuggageI18n
  };
}));
