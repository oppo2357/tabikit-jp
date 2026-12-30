/* TabiKit JP — 2026–2027 Japan IC Card & Suica Compatibility Finder (EN / KO / ZH-Hant)
 * Verified primary-source transit rules (Dec 2026). Zero dependencies, works offline.
 * Preserves unrelated query params in history.replaceState and carries state on .lang-switch links.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TabiKitIcCard = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEVICES = ['iphone', 'galaxy', 'android', 'android-jp', 'none'];
  const AIRPORTS = ['nrt', 'hnd', 'kix', 'fuk', 'cts', 'other'];
  const TRAVELERS = ['adult', 'child', 'under6'];

  const AIRPORTS_DATA = {
    nrt: {
      en: {
        short: 'Narita Airport (NRT)',
        card: 'Welcome Suica',
        childCard: 'Child Welcome Suica or Child Suica',
        terms: '¥0 deposit, valid 28 days, non-refundable balance.',
        extra: 'Regular physical Suica and PASMO cards resumed sales on March 1, 2025 (¥500 refundable deposit, valid 10 years from last use) when counters have stock.',
        place: 'JR East Travel Service Center or Welcome Suica vending machines at Narita Terminal 1 or Terminal 2·3 station',
        childPlace: 'JR East Travel Service Center or JR ticket office (Midori-no-Madoguchi) at Narita Terminal 1 or Terminal 2·3 station'
      },
      ko: {
        short: '나리타 공항 (NRT)',
        card: 'Welcome Suica',
        childCard: '어린이 Welcome Suica 또는 어린이 Suica',
        obj: '를',
        terms: '보증금 ¥0, 유효기간 28일, 잔액 환불 불가.',
        extra: '일반 실물 Suica·PASMO도 2025년 3월 1일부터 판매가 재개되었습니다(보증금 ¥500, 마지막 이용 후 10년 유효).',
        place: '나리타 제1터미널 또는 제2·3터미널역 JR 동일본 여행 서비스 센터 및 Welcome Suica 전용 발매기',
        childPlace: '나리타 제1터미널 또는 제2·3터미널역 JR 동일본 여행 서비스 센터·JR 매표소(미도리노마도구치)'
      },
      zh: {
        short: '成田機場（NRT）',
        card: 'Welcome Suica',
        childCard: '兒童版 Welcome Suica 或兒童記名 Suica',
        terms: '押金 ¥0、效期 28 天、餘額不退還。',
        extra: '一般實體 Suica 與 PASMO 已於 2025 年 3 月 1 日起恢復販售（押金 ¥500、最後使用起 10 年有效），現場有庫存時亦可購買。',
        place: '成田機場第 1 航廈或第 2・3 航廈車站之 JR東日本旅行服務中心或 Welcome Suica 專用購票機',
        childPlace: '成田機場第 1 航廈或第 2・3 航廈車站之 JR東日本旅行服務中心或綠色窗口'
      }
    },
    hnd: {
      en: {
        short: 'Haneda Airport (HND)',
        card: 'Welcome Suica',
        childCard: 'Child Welcome Suica or Child Suica',
        terms: '¥0 deposit, valid 28 days, non-refundable balance.',
        extra: 'Regular physical Suica and PASMO cards resumed sales on March 1, 2025 (¥500 refundable deposit, valid 10 years from last use) when counters have stock.',
        place: 'JR East Travel Service Center or Welcome Suica vending machines at Haneda Airport Terminal 3 Station',
        childPlace: 'JR East Travel Service Center (Terminal 3) or staffed Tokyo Monorail / Keikyu ticket office'
      },
      ko: {
        short: '하네다 공항 (HND)',
        card: 'Welcome Suica',
        childCard: '어린이 Welcome Suica 또는 어린이 Suica',
        obj: '를',
        terms: '보증금 ¥0, 유효기간 28일, 잔액 환불 불가.',
        extra: '일반 실물 Suica·PASMO도 2025년 3월 1일부터 판매가 재개되었습니다(보증금 ¥500, 마지막 이용 후 10년 유효).',
        place: '하네다 공항 제3터미널역 JR 동일본 여행 서비스 센터 또는 Welcome Suica 전용 발매기',
        childPlace: '하네다 공항 제3터미널 JR 동일본 여행 서비스 센터 또는 도쿄 모노레일·게이큐 유인 매표소'
      },
      zh: {
        short: '羽田機場（HND）',
        card: 'Welcome Suica',
        childCard: '兒童版 Welcome Suica 或兒童記名 Suica',
        terms: '押金 ¥0、效期 28 天、餘額不退還。',
        extra: '一般實體 Suica 與 PASMO 已於 2025 年 3 月 1 日起恢復販售（押金 ¥500、最後使用起 10 年有效），現場有庫存時亦可購買。',
        place: '羽田機場第 3 航廈車站之 JR東日本旅行服務中心或 Welcome Suica 專用購票機',
        childPlace: '羽田機場第 3 航廈 JR東日本旅行服務中心或東京單軌電車／京急電鐵人工售票處'
      }
    },
    kix: {
      en: {
        short: 'Kansai Airport (KIX)',
        card: 'ICOCA',
        childCard: 'Child ICOCA',
        terms: '¥500 refundable deposit, valid 10 years from last use.',
        extra: 'ICOCA works interchangeably with Suica and PASMO across Kyoto, Osaka, Tokyo, and all 10 major IC card areas.',
        place: 'JR West ticket machines or JR West Ticket Office (Midori-no-Madoguchi) at Kansai Airport Station',
        childPlace: 'JR West Ticket Office (Midori-no-Madoguchi) at Kansai Airport Station'
      },
      ko: {
        short: '간사이 공항 (KIX)',
        card: 'ICOCA',
        childCard: '어린이 ICOCA',
        obj: '를',
        terms: '보증금 ¥500 (반납 시 환불), 마지막 이용 후 10년 유효.',
        extra: 'ICOCA는 오사카·교토는 물론 도쿄와 일본 전역 10대 호환 교통카드 구역에서 Suica·PASMO와 동일하게 사용할 수 있습니다.',
        place: '간사이 공항역 JR 서일본 자동발매기 또는 JR 서일본 매표소(미도리노마도구치)',
        childPlace: '간사이 공항역 JR 서일본 유인 매표소(미도리노마도구치)'
      },
      zh: {
        short: '關西機場（KIX）',
        card: 'ICOCA',
        childCard: '兒童版 ICOCA',
        terms: '押金 ¥500（退卡可退還）、最後使用起 10 年有效。',
        extra: 'ICOCA 與 Suica、PASMO 全日本互通，大阪、京都、東京及全日本 10 大交通卡區域皆可直接刷卡搭乘。',
        place: '關西機場站 JR西日本自動購票機或 JR西日本綠色窗口',
        childPlace: '關西機場站 JR西日本綠色窗口（人工售票處）'
      }
    },
    fuk: {
      en: {
        short: 'Fukuoka Airport (FUK)',
        card: 'Hayakaken',
        childCard: 'Child Hayakaken',
        terms: '¥500 refundable deposit, valid 10 years from last use.',
        extra: 'Fukuoka Airport is served by Fukuoka City Subway (Domestic Terminal), which sells Hayakaken—not JR Kyushu. SUGOCA is sold at JR Hakata Station (2 subway stops away).',
        place: 'Fukuoka City Subway ticket machines at Fukuokakuko Station (Domestic Terminal, free shuttle from International Terminal)',
        childPlace: 'staffed subway station office at Fukuokakuko Station (or JR Hakata Station for Child SUGOCA)'
      },
      ko: {
        short: '후쿠오카 공항 (FUK)',
        card: 'Hayakaken (하야카켄)',
        childCard: '어린이 Hayakaken (하야카켄)',
        obj: '을',
        terms: '보증금 ¥500 (반납 시 환불), 마지막 이용 후 10년 유효.',
        extra: '후쿠오카 공항역은 JR이 아닌 후쿠오카 시영 지하철(국내선 터미널)이므로 Hayakaken을 판매합니다. JR 규슈 SUGOCA는 지하철 2정거장 거리인 JR 하카타역에서 구매할 수 있습니다.',
        place: '후쿠오카 공항 국내선 터미널 후쿠오카공항역 지하철 자동발매기(국제선에서 무료 셔틀버스 이동)',
        childPlace: '후쿠오카공항역 지하철 유인 역무실(또는 JR 하카타역 매표소에서 어린이 SUGOCA 발급)'
      },
      zh: {
        short: '福岡機場（FUK）',
        card: 'Hayakaken',
        childCard: '兒童版 Hayakaken',
        terms: '押金 ¥500（退卡可退還）、最後使用起 10 年有效。',
        extra: '福岡機場航廈直通福岡市營地下鐵（國內線航廈），現場販售地下鐵的 Hayakaken；JR九州的 SUGOCA 須於搭地下鐵 2 站後的 JR 博多站購買。',
        place: '福岡機場國內線航廈「福岡機場站」地下鐵購票機（由國際線航廈搭乘免費接駁巴士前往）',
        childPlace: '福岡機場站地下鐵人工站務室（或至 JR 博多站綠色窗口申辦兒童版 SUGOCA）'
      }
    },
    cts: {
      en: {
        short: 'New Chitose Airport (CTS)',
        card: 'Kitaca',
        childCard: 'Child Kitaca',
        terms: '¥500 refundable deposit, valid 10 years from last use.',
        extra: 'Kitaca works across Sapporo JR trains, Sapporo subways, and all 10 nationwide interoperable IC card regions including Tokyo and Osaka.',
        place: 'JR Hokkaido ticket machines or JR Information Desk at New Chitose Airport Station (B1F)',
        childPlace: 'JR Hokkaido Information Desk / Ticket Office (Midori-no-Madoguchi) at New Chitose Airport Station (B1F)'
      },
      ko: {
        short: '신치토세 공항 (CTS)',
        card: 'Kitaca (키타카)',
        childCard: '어린이 Kitaca (키타카)',
        obj: '를',
        terms: '보증금 ¥500 (반납 시 환불), 마지막 이용 후 10년 유효.',
        extra: 'Kitaca는 삿포로 JR·지하철은 물론 도쿄·오사카 등 일본 전국 10대 호환 교통카드 구역에서 그대로 사용할 수 있습니다.',
        place: '신치토세 공항역(지하 1층) JR 홋카이도 자동발매기 또는 JR 외국인 안내 데스크',
        childPlace: '신치토세 공항역(지하 1층) JR 홋카이도 유인 매표소(미도리노마도구치)'
      },
      zh: {
        short: '新千歲機場（CTS）',
        card: 'Kitaca',
        childCard: '兒童版 Kitaca',
        terms: '押金 ¥500（退卡可退還）、最後使用起 10 年有效。',
        extra: 'Kitaca 適用於札幌 JR 與地下鐵，並與東京、大阪等全日本 10 大交通卡全面互通。',
        place: '新千歲機場站（B1F）JR北海道自動購票機或 JR 外籍旅客服務處',
        childPlace: '新千歲機場站（B1F）JR北海道綠色窗口（人工售票處）'
      }
    },
    other: {
      en: {
        short: 'your arrival station',
        card: 'local interoperable IC card (Suica, PASMO, ICOCA, TOICA, Kitaca or Hayakaken)',
        childCard: 'Child IC card from the local rail operator',
        terms: '¥500 refundable deposit, valid 10 years from last use.',
        extra: 'All 10 major Japanese regional IC cards work interchangeably on trains, subways, buses, and convenience stores nationwide.',
        place: 'IC card ticket machines or a staffed JR / subway ticket office at your arrival station',
        childPlace: 'a staffed JR or subway ticket office at your arrival station'
      },
      ko: {
        short: '도착 역 또는 시내 역',
        card: '해당 지역 호환 교통카드 (Suica·PASMO·ICOCA·TOICA·Kitaca·Hayakaken)',
        childCard: '현지 철도·지하철 어린이용 실물 교통카드',
        obj: '를',
        terms: '보증금 ¥500 (반납 시 환불), 마지막 이용 후 10년 유효.',
        extra: '일본 10대 전국 호환 IC 카드는 어느 지역에서 발급받든 전국 전철·지하철·버스·편의점에서 동일하게 호환됩니다.',
        place: '도착 역 또는 주요 JR·지하철역 자동발매기 및 유인 매표소',
        childPlace: '도착 역 또는 주요 JR·지하철역 유인 매표소'
      },
      zh: {
        short: '抵達車站或市區主要車站',
        card: '當地全國互通 IC 卡（Suica、PASMO、ICOCA、TOICA、Kitaca 或 Hayakaken）',
        childCard: '當地鐵路或地下鐵兒童版實體 IC 卡',
        terms: '押金 ¥500（退卡可退還）、最後使用起 10 年有效。',
        extra: '日本 10 大主要交通 IC 卡全國互通，無論於哪一地區購買，皆可於全日本鐵路、地下鐵、公車與超商使用。',
        place: '抵達車站或主要 JR／地下鐵站之 IC 卡購票機與人工售票處',
        childPlace: '抵達車站或主要 JR／地下鐵站之人工售票處'
      }
    }
  };

  function getHazards(lang) {
    if (lang === 'ko') {
      return [
        {
          id: 'shinkansen',
          text: '도카이도·산요·규슈 신칸센 개찰구는 일반 IC 카드만 바로 태그해 통과할 수 없습니다. SmartEX 앱에 IC 카드를 사전 연동하거나 종이 신칸센 승차권을 구매하세요.'
        },
        {
          id: 'region',
          text: 'JR 일반 열차(재래선)에서 서로 다른 IC 카드 권역(예: 도쿄 Suica 권역 → 나고야 TOICA 권역 또는 교토 ICOCA 권역)을 한 번의 태그로 넘나들 수 없습니다. 권역을 넘는 일반 열차는 종이 승차권을 구매하세요.'
        }
      ];
    }
    if (lang === 'zh') {
      return [
        {
          id: 'shinkansen',
          text: '東海道、山陽與九州新幹線不可直接刷一般 IC 卡進站，必須先透過 SmartEX 綁定 IC 卡，或另購實體新幹線車票。'
        },
        {
          id: 'region',
          text: '搭乘 JR 一般鐵路（在來線）時，無法單次刷卡跨越不同 IC 卡區域（例如從東京 Suica 區域直接刷到名古屋 TOICA 或京都 ICOCA 區域）；跨區普通列車請另購紙本車票。'
        }
      ];
    }
    return [
      {
        id: 'shinkansen',
        text: 'Do not tap straight into Tokaido, Sanyo or Kyushu Shinkansen gates with a regular IC card. Link your IC card in SmartEX first or buy a paper Shinkansen ticket.'
      },
      {
        id: 'region',
        text: 'You cannot tap in one IC card region and tap out in another on local JR trains (for example, Tokyo Suica area to Nagoya TOICA or Kyoto ICOCA area). Buy a paper ticket for cross-region local rides.'
      }
    ];
  }

  function resolveIcCard(input) {
    const lang = input.lang === 'ko' || input.lang === 'zh' ? input.lang : 'en';
    const device = DEVICES.indexOf(input.device) !== -1 ? input.device : 'iphone';
    const airport = AIRPORTS.indexOf(input.airport) !== -1 ? input.airport : 'nrt';
    const traveler = TRAVELERS.indexOf(input.traveler) !== -1 ? input.traveler : 'adult';
    const ap = AIRPORTS_DATA[airport][lang];

    // 1. Child under 6: Up to 2 ride local trains free per adult; hide Column 2 and hazard box
    if (traveler === 'under6') {
      if (lang === 'ko') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '만 6세 미만 유아는 교통카드(IC 카드)가 필요 없습니다.',
          col1Title: '준비할 것',
          col1Lead: '일반 전철·지하철 무료 승차 (성인 1명당 유아 최대 2명)',
          col1Body: '운임을 내는 성인(또는 어린이) 1명당 만 6세 미만 유아 최대 2명까지 일본 JR 일반 열차와 지하철을 무료로 탈 수 있어 IC 카드를 구매할 필요가 없습니다.',
          col1Meta: '예외: 유아 3번째부터, 유아 단독 탑승, 또는 신칸센·특급 열차에서 유아가 별도 지정석 좌석을 점유하는 경우에는 어린이(6~11세) 승차권이 필요합니다.',
          hideCol2: true,
          col2Title: '',
          col2Lead: '',
          col2Body: '',
          col2Meta: '',
          hazardsTitle: '',
          hazards: []
        };
      }
      if (lang === 'zh') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '6 歲以下幼童搭乘市區電車免買交通 IC 卡。',
          col1Title: '準備方式',
          col1Lead: '每位付費成人最多可免費攜帶 2 名 6 歲以下幼童',
          col1Body: '搭乘日本 JR 在來線與地鐵時，每位付費成人（或兒童）最多可免費攜帶 2 名未滿 6 歲幼童，無須購買實體或手機 IC 卡。',
          col1Meta: '例外：第 3 名以上幼童、幼童單獨乘車，或搭乘新幹線／特急列車且幼童單獨佔用指定席座位時，須購買兒童車票。',
          hideCol2: true,
          col2Title: '',
          col2Lead: '',
          col2Body: '',
          col2Meta: '',
          hazardsTitle: '',
          hazards: []
        };
      }
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: 'No IC card needed. Up to 2 children under 6 ride local trains free with each fare-paying adult.',
        col1Title: 'What to get',
        col1Lead: 'No IC card required for local trains and subways',
        col1Body: 'Each fare-paying adult (or child) may bring up to 2 children under age 6 free on local JR trains and subways without tapping an IC card.',
        col1Meta: 'Exceptions: a 3rd+ child under 6, a child traveling alone, or a child occupying their own reserved seat on a Shinkansen or limited express requires a child ticket.',
        hideCol2: true,
        col2Title: '',
        col2Lead: '',
        col2Body: '',
        col2Meta: '',
        hazardsTitle: '',
        hazards: []
      };
    }

    const hazards = getHazards(lang);
    const hazardsTitle = lang === 'ko'
      ? '일본 IC 카드 이용 시 주의사항'
      : (lang === 'zh' ? '使用日本交通 IC 卡注意事項' : 'Watch out at two train gates');

    // 2. Child (ages 6–11): Physical Child IC card with passport for ALL devices
    if (traveler === 'child') {
      const androidLine = device === 'android'
        ? (lang === 'ko'
          ? ' 이 기기에서는 Google Wallet에 Suica·PASMO·ICOCA를 추가할 수 없습니다.'
          : (lang === 'zh'
            ? ' 此手機無法將 Suica、PASMO 或 ICOCA 加入 Google 錢包。'
            : ' This phone cannot add Suica, PASMO or ICOCA to Google Wallet.'))
        : (device === 'iphone' || device === 'android-jp'
          ? (lang === 'ko'
            ? ' Apple Wallet과 모바일 IC 앱은 성인 운임만 지원하므로 어린이에게 사용하면 성인 요금이 부과됩니다.'
            : (lang === 'zh'
              ? ' Apple 錢包與手機 IC App 僅支援成人票價，若給兒童使用會扣成人全額車資。'
              : ' Apple Wallet and Mobile IC apps issue adult-fare cards only—tapping them charges full adult fare.'))
          : (device === 'galaxy'
            ? (lang === 'ko'
              ? ' 해외 삼성 갤럭시 지원 모델 여부와 관계없이 모바일 IC 카드는 어린이 반값 요금을 지원하지 않습니다.'
              : (lang === 'zh'
                ? ' 無論海外三星 Galaxy 機型是否支援行動 Suica，手機版皆不提供兒童半價票種。'
                : ' Even on supported overseas Galaxy models, Mobile Suica does not offer tourist child-fare cards.'))
            : ''));

      if (lang === 'ko') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: ap.short + ' 유인 매표소에서 여권을 제시하고 ' + ap.childCard + ap.obj + ' 발급받으세요.',
          col1Title: '발급받을 카드',
          col1Lead: ap.childCard + ' (어린이 반값 자동 차감)',
          col1Body: '어린이용 실물 카드를 발급받으면 개찰구 통과 시 성인 요금의 절반이 자동 결제됩니다.' + androidLine + ' ' + ap.terms,
          col1Meta: ap.extra,
          hideCol2: false,
          col2Title: '구매 및 충전 방법',
          col2Lead: '어린이 여권 지참 후 유인 창구 방문',
          col2Body: ap.childPlace + '에서 어린이 여권을 제시해 발급받으세요. 충전은 역 자동발매기 또는 편의점(세븐일레븐·로손·패밀리마트)에서 엔화 현금으로 합니다.',
          col2Meta: '편의점 충전 시 보여주기: ICカードにチャージしたいです。 (IC 카드 충전하고 싶습니다)',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      if (lang === 'zh') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '請攜帶兒童護照至' + ap.short + '人工售票處購買' + ap.childCard + '。',
          col1Title: '建議購買卡別',
          col1Lead: ap.childCard + '（進出站自動扣兒童半價）',
          col1Body: '使用兒童版實體 IC 卡進出站會自動扣除成人半價車資。' + androidLine + ' ' + ap.terms,
          col1Meta: ap.extra,
          hideCol2: false,
          col2Title: '購買地點與儲值方式',
          col2Lead: '須出示兒童護照於人工櫃檯申辦',
          col2Body: '請至' + ap.childPlace + '出示兒童護照購買。後續可於車站購票機或便利超商（7-Eleven、Lawson、FamilyMart）以日圓現金儲值。',
          col2Meta: '超商儲值請出示日文：ICカードにチャージしたいです。（我想為 IC 卡儲值）',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: 'Buy a physical ' + ap.childCard + ' at a staffed counter at ' + ap.short + ' with the child\'s passport.',
        col1Title: 'What to get',
        col1Lead: ap.childCard + ' (automatic half-fare)',
        col1Body: 'A registered physical child IC card automatically deducts half-fare at every gate.' + androidLine + ' ' + ap.terms,
        col1Meta: ap.extra,
        hideCol2: false,
        col2Title: 'Where and how to load',
        col2Lead: 'Staffed ticket office (child passport required)',
        col2Body: 'Buy at ' + ap.childPlace + '. Reload anytime with JPY cash at station ticket machines or convenience stores (7-Eleven, Lawson, FamilyMart).',
        col2Meta: 'Show at a convenience store to reload: ICカードにチャージしたいです。',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }

    const zhPhysCard = lang === 'zh'
      ? ((/^[A-Za-z]/.test(ap.card) ? '實體 ' : '實體') + ap.card)
      : '';

    // 3. Adult (12+) by Device
    if (device === 'iphone') {
      if (lang === 'ko') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '출발 전에 Apple Wallet에서 Suica·PASMO·ICOCA를 바로 추가하세요 (공항 줄 서기 불필요).',
          col1Title: '준비할 카드',
          col1Lead: 'Apple Wallet 디지털 Suica·PASMO·ICOCA (보증금 ¥0)',
          col1Body: 'iPhone XS·XR 이상(iOS 17.2 이상)은 해외 구매 기기라도 Apple Wallet에서 바로 발급됩니다. 세 카드 모두 ' + ap.short + ' 열차·지하철을 포함해 일본 전국 10대 호환 구역에서 동일하게 작동합니다.',
          col1Meta: '익스프레스 교통카드를 켜두면 화면을 켜거나 Face ID 인증 없이 바로 태그할 수 있습니다.',
          hideCol2: false,
          col2Title: '추가 및 충전 방법',
          col2Lead: 'Apple Wallet → + → 교통카드 → 일본',
          col2Body: 'Apple Pay에 등록된 Visa·Mastercard·Amex 카드로 앱에서 바로 충전하거나, 세븐일레븐 ATM·역 스마트폰 충전기에서 엔화 현금으로 충전할 수 있습니다.',
          col2Meta: '해외 카드 승인이 거절될 경우 비상용 실물 카드: ' + ap.place + '에서 ' + ap.card + ' 구매.',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      if (lang === 'zh') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '出發前直接在 Apple 錢包新增 Suica、PASMO 或 ICOCA，抵日後免排隊購卡。',
          col1Title: '建議取得卡別',
          col1Lead: 'Apple 錢包數位 Suica、PASMO 或 ICOCA（免押金 ¥0）',
          col1Body: 'iPhone XS、XR 或更新機型（iOS 17.2 以上）不分購買地區皆可直接在 Apple 錢包開卡。三張卡全日本互通，抵達' + ap.short + '後即可直接刷手機搭車。',
          col1Meta: '開啟「快速交通卡」模式後，無須喚醒螢幕或 Face ID 即可直接感應進出閘門。',
          hideCol2: false,
          col2Title: '新增與儲值方式',
          col2Lead: '開啟 Apple 錢包 → 點選「+」→ 交通卡 → 日本',
          col2Body: '可直接以 Apple Pay 綁定的 Visa、Mastercard 或 Amex 線上儲值，亦可於日本 7-Eleven ATM 或車站感應槽儲值機使用日圓現金儲值。',
          col2Meta: '若發卡銀行擋刷 Apple Pay，備案為至' + ap.place + '購買' + zhPhysCard + '。',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: 'Add Suica, PASMO or ICOCA directly in Apple Wallet before you land—no airport line.',
        col1Title: 'What to get',
        col1Lead: 'Digital Suica, PASMO or ICOCA in Apple Wallet (¥0 deposit)',
        col1Body: 'Any iPhone XS, XR or later running iOS 17.2+ works regardless of where you bought it. All three cards work interchangeably at ' + ap.short + ' and across Japan\'s 10 major IC networks.',
        col1Meta: 'Turn on Express Transit mode so you can tap gates without waking your screen or using Face ID.',
        hideCol2: false,
        col2Title: 'Where and how to load',
        col2Lead: 'Apple Wallet → + → Transit Card → Japan',
        col2Body: 'Top up in Wallet using Apple Pay (Visa, Mastercard or Amex), or load JPY cash at 7-Eleven ATMs and station charge machines with a phone cradle.',
        col2Meta: 'If your bank blocks foreign Apple Pay charges, buy a physical ' + ap.card + ' at ' + ap.place + '.',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }

    if (device === 'galaxy') {
      if (lang === 'ko') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '먼저 JR 동일본 해외 갤럭시 지원 모델 목록을 확인하고, 미지원 기기라면 ' + ap.short + '에서 실물 ' + ap.card + ap.obj + ' 구매하세요.',
          col1Title: '준비할 카드',
          col1Lead: '지원 모델 확인 후 미지원 시 실물 ' + ap.card,
          col1Body: 'JR 동일본은 일부 해외 판매 삼성 갤럭시 모델에 대한 모바일 Suica 지원을 발표했습니다. 출국 전 JR 동일본 공식 지원 모델 목록에서 본인 기종을 확인하세요. 목록에 없다면 도착 후 실물 ' + ap.card + ap.obj + ' 사용합니다(' + ap.terms + ')',
          col1Meta: ap.extra,
          hideCol2: false,
          col2Title: '구매 및 충전 방법',
          col2Lead: ap.place,
          col2Body: '실물 카드는 도착 후 역 발매기·매표소에서 구매하고, 역 자동발매기나 편의점(세븐일레븐·로손·패밀리마트)에서 엔화 현금으로 충전합니다.',
          col2Meta: '편의점 충전 시 보여주기: ICカードにチャージしたいです。 (IC 카드 충전하고 싶습니다)',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      if (lang === 'zh') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '請先確認 JR東日本海外三星 Galaxy 支援機型清單；若未列入，請於' + ap.short + '購買' + zhPhysCard + '。',
          col1Title: '建議取得卡別',
          col1Lead: '先核對 JR東日本支援清單；未支援則買' + zhPhysCard,
          col1Body: 'JR東日本已公布部分日本以外販售之三星 Galaxy 機型支援行動 Suica，出發前請先確認官方最新支援機型清單。若您的機型不在清單中，請於抵達後購買' + zhPhysCard + '（' + ap.terms + '）',
          col1Meta: ap.extra,
          hideCol2: false,
          col2Title: '購買地點與儲值方式',
          col2Lead: ap.place,
          col2Body: '若使用實體卡，請於上述據點購買，之後隨時可在車站購票機或便利超商（7-Eleven、Lawson、FamilyMart）以日圓現金儲值。',
          col2Meta: '超商儲值請出示日文：ICカードにチャージしたいです。（我想為 IC 卡儲值）',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: 'Check JR East\'s overseas Samsung Galaxy model list first; otherwise buy a physical ' + ap.card + ' at ' + ap.short + '.',
        col1Title: 'What to get',
        col1Lead: 'Verify JR East Galaxy list, or get a physical ' + ap.card,
        col1Body: 'JR East announced Mobile Suica support for selected overseas Samsung Galaxy models—check JR East\'s current supported model list before you fly. If your model is not listed, buy a physical ' + ap.card + ' (' + ap.terms + ')',
        col1Meta: ap.extra,
        hideCol2: false,
        col2Title: 'Where and how to load',
        col2Lead: ap.place,
        col2Body: 'For a physical card, buy upon arrival and top up anytime with JPY cash at station ticket machines or convenience stores (7-Eleven, Lawson, FamilyMart).',
        col2Meta: 'Show at a convenience store to reload: ICカードにチャージしたいです。',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }

    if (device === 'android') {
      if (lang === 'ko') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: ap.short + '에서 실물 ' + ap.card + ap.obj + ' 구매하세요. 이 기기에서는 Google Wallet에 Suica·PASMO·ICOCA를 추가할 수 없습니다.',
          col1Title: '준비할 카드',
          col1Lead: '실물 ' + ap.card,
          col1Body: '이 기기에서는 Google Wallet에 Suica·PASMO·ICOCA를 추가할 수 없습니다. 도착 후 실물 ' + ap.card + ap.obj + ' 구매해 사용하세요. ' + ap.terms,
          col1Meta: ap.extra,
          hideCol2: false,
          col2Title: '구매 및 충전 방법',
          col2Lead: ap.place,
          col2Body: '공항 도착 후 발매기·매표소에서 구매하세요(엔화 현금 준비 권장). 이후 역 자동발매기 또는 편의점(세븐일레븐·로손·패밀리마트)에서 엔화 현금으로 충전합니다.',
          col2Meta: '편의점 충전 시 보여주기: ICカードにチャージしたいです。 (IC 카드 충전하고 싶습니다)',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      if (lang === 'zh') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '請於' + ap.short + '購買' + zhPhysCard + '。此手機無法將 Suica、PASMO 或 ICOCA 加入 Google 錢包。',
          col1Title: '建議購買卡別',
          col1Lead: zhPhysCard,
          col1Body: '此手機無法將 Suica、PASMO 或 ICOCA 加入 Google 錢包，請直接於抵達後購買' + zhPhysCard + '。' + ap.terms,
          col1Meta: ap.extra,
          hideCol2: false,
          col2Title: '購買地點與儲值方式',
          col2Lead: ap.place,
          col2Body: '請於上述機場或車站據點購買（建議備妥日圓現金），之後可隨時於車站自動購票機或便利超商（7-Eleven、Lawson、FamilyMart）以日圓現金儲值。',
          col2Meta: '超商儲值請出示日文：ICカードにチャージしたいです。（我想為 IC 卡儲值）',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: 'Buy a physical ' + ap.card + ' at ' + ap.short + '. This phone cannot add Suica, PASMO or ICOCA to Google Wallet.',
        col1Title: 'What to get',
        col1Lead: 'Physical ' + ap.card,
        col1Body: 'This phone cannot add Suica, PASMO or ICOCA to Google Wallet. Pick up a physical ' + ap.card + ' on arrival. ' + ap.terms,
        col1Meta: ap.extra,
        hideCol2: false,
        col2Title: 'Where and how to load',
        col2Lead: ap.place,
        col2Body: 'Buy on arrival (JPY cash recommended at ticket machines). Reload anytime with JPY cash at station ticket machines or convenience stores (7-Eleven, Lawson, FamilyMart).',
        col2Meta: 'Show at a convenience store to reload: ICカードにチャージしたいです。',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }

    if (device === 'android-jp') {
      if (lang === 'ko') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: 'Google Wallet 또는 오사이후케타이(おサイフケータイ) 앱에서 모바일 Suica·PASMO·ICOCA를 발급받으세요.',
          col1Title: '준비할 카드',
          col1Lead: '모바일 Suica·PASMO·ICOCA (보증금 ¥0)',
          col1Body: '오사이후케타이 지원 안드로이드에서는 공항에서 줄 서지 않고 바로 모바일 교통카드를 발급할 수 있으며, ' + ap.short + '을 포함해 일본 전국 10대 호환 구역에서 작동합니다.',
          col1Meta: '발급 후 메인 교통카드로 설정하면 화면을 켠 상태나 잠금 상태에서도 바로 태그됩니다.',
          hideCol2: false,
          col2Title: '추가 및 충전 방법',
          col2Lead: 'Google Wallet 또는 모바일 Suica·ICOCA 앱',
          col2Body: '앱 내 등록 카드로 충전하거나, 세븐일레븐 ATM 및 역 스마트폰 거치형 충전기에서 엔화 현금으로 충전할 수 있습니다.',
          col2Meta: '실물 카드가 필요할 경우: ' + ap.place + '에서 ' + ap.card + ' 구매.',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      if (lang === 'zh') {
        return {
          lang: lang,
          device: device,
          airport: airport,
          traveler: traveler,
          verdict: '請透過 Google 錢包或 Osaifu-Keitai（おサイフケータイ）App 直接開通行動 Suica、PASMO 或 ICOCA。',
          col1Title: '建議取得卡別',
          col1Lead: '行動版 Suica、PASMO 或 ICOCA（免押金 ¥0）',
          col1Body: '支援 Osaifu-Keitai 的日本版 Android 可直接於手機開卡，抵達' + ap.short + '無須排隊，全日本 10 大交通卡區域全面互通。',
          col1Meta: '開卡後確認已設為預設交通卡，感應進站即可自動扣款。',
          hideCol2: false,
          col2Title: '新增與儲值方式',
          col2Lead: 'Google 錢包或 Mobile Suica／Mobile ICOCA App',
          col2Body: '可於 App 內綁定信用卡線上儲值，或至日本 7-Eleven ATM 及車站手機感應槽儲值機以日圓現金儲值。',
          col2Meta: '如需實體備用卡，可至' + ap.place + '購買' + (/^[A-Za-z]/.test(ap.card) ? ' ' : '') + ap.card + '。',
          hazardsTitle: hazardsTitle,
          hazards: hazards
        };
      }
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: 'Add Mobile Suica, PASMO or ICOCA via Google Wallet or the Osaifu-Keitai app.',
        col1Title: 'What to get',
        col1Lead: 'Mobile Suica, PASMO or ICOCA (¥0 deposit)',
        col1Body: 'Android phones with Osaifu-Keitai support issue digital IC cards directly without airport queues and work interchangeably at ' + ap.short + ' and across Japan\'s 10 major IC networks.',
        col1Meta: 'Confirm the card is set as your active transit card in Osaifu-Keitai before reaching the gates.',
        hideCol2: false,
        col2Title: 'Where and how to load',
        col2Lead: 'Google Wallet or Mobile Suica / Mobile ICOCA app',
        col2Body: 'Top up with a linked payment card in-app, or load JPY cash at 7-Eleven ATMs and station charge machines with a phone tray.',
        col2Meta: 'Backup physical card on arrival: ' + ap.card + ' at ' + ap.place + '.',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }

    // device === 'none'
    if (lang === 'ko') {
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: ap.short + '에서 실물 ' + ap.card + ap.obj + ' 구매하세요.',
        col1Title: '준비할 카드',
        col1Lead: '실물 ' + ap.card,
        col1Body: '스마트폰 없이도 실물 IC 카드 한 장으로 전철·지하철·버스·편의점·자판기까지 모두 이용할 수 있습니다. ' + ap.terms,
        col1Meta: ap.extra,
        hideCol2: false,
        col2Title: '구매 및 충전 방법',
        col2Lead: ap.place,
        col2Body: '공항 도착 후 발매기·매표소에서 구매하고, 역 자동발매기(IC 슬롯) 또는 편의점(세븐일레븐·로손·패밀리마트)에서 엔화 현금으로 충전합니다.',
        col2Meta: '편의점 충전 시 보여주기: ICカードにチャージしたいです。 (IC 카드 충전하고 싶습니다)',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }
    if (lang === 'zh') {
      return {
        lang: lang,
        device: device,
        airport: airport,
        traveler: traveler,
        verdict: '請於' + ap.short + '購買' + zhPhysCard + '。',
        col1Title: '建議購買卡別',
        col1Lead: zhPhysCard,
        col1Body: '不須手機感應，憑一張實體 IC 卡即可搭乘全日本鐵路、地下鐵、公車，並於便利超商與自動販賣機付款。' + ap.terms,
        col1Meta: ap.extra,
        hideCol2: false,
        col2Title: '購買地點與儲值方式',
        col2Lead: ap.place,
        col2Body: '抵達後於上述據點購買，後續隨時可於車站自動購票機（IC 卡插槽）或便利超商（7-Eleven、Lawson、FamilyMart）以日圓現金儲值。',
        col2Meta: '超商儲值請出示日文：ICカードにチャージしたいです。（我想為 IC 卡儲值）',
        hazardsTitle: hazardsTitle,
        hazards: hazards
      };
    }
    return {
      lang: lang,
      device: device,
      airport: airport,
      traveler: traveler,
      verdict: 'Buy a physical ' + ap.card + ' at ' + ap.short + '.',
      col1Title: 'What to get',
      col1Lead: 'Physical ' + ap.card,
      col1Body: 'A single physical IC card works on trains, subways, buses, vending machines, and convenience stores across Japan—no smartphone required. ' + ap.terms,
      col1Meta: ap.extra,
      hideCol2: false,
      col2Title: 'Where and how to load',
      col2Lead: ap.place,
      col2Body: 'Buy on arrival and reload anytime with JPY cash at station ticket machines (look for the IC slot) or convenience stores (7-Eleven, Lawson, FamilyMart).',
      col2Meta: 'Show at a convenience store to reload: ICカードにチャージしたいです。',
      hazardsTitle: hazardsTitle,
      hazards: hazards
    };
  }

  function initBrowser() {
    if (typeof document === 'undefined') return;
    const rootEl = document.getElementById('ic-card-app');
    if (!rootEl) return;

    const lang = rootEl.getAttribute('data-lang') || 'en';
    const deviceSelect = document.getElementById('ic-device');
    const airportSelect = document.getElementById('ic-airport');
    const travelerSelect = document.getElementById('ic-traveler');
    const verdictEl = document.getElementById('ic-verdict-text');
    const cardsGrid = document.getElementById('ic-cards-grid');
    const col1Title = document.getElementById('ic-col1-title');
    const col1Lead = document.getElementById('ic-col1-lead');
    const col1Body = document.getElementById('ic-col1-body');
    const col1Meta = document.getElementById('ic-col1-meta');
    const col2El = document.getElementById('ic-col2');
    const col2Title = document.getElementById('ic-col2-title');
    const col2Lead = document.getElementById('ic-col2-lead');
    const col2Body = document.getElementById('ic-col2-body');
    const col2Meta = document.getElementById('ic-col2-meta');
    const hazardsBox = document.getElementById('ic-hazards-box');
    const hazardsTitle = document.getElementById('ic-hazards-title');
    const hazardsList = document.getElementById('ic-hazards-list');
    const copyBtn = document.getElementById('ic-copy-btn');

    function readInitialParams() {
      const searchStr = window.location.search && window.location.search.length > 1
        ? window.location.search.slice(1)
        : (window.location.hash && window.location.hash.indexOf('=') !== -1
          ? window.location.hash.replace(/^#\??/, '')
          : '');
      const p = new URLSearchParams(searchStr);
      if (DEVICES.indexOf(p.get('device')) !== -1) deviceSelect.value = p.get('device');
      if (AIRPORTS.indexOf(p.get('airport')) !== -1) airportSelect.value = p.get('airport');
      if (TRAVELERS.indexOf(p.get('traveler')) !== -1) travelerSelect.value = p.get('traveler');
    }

    function syncUrlAndLangLinks() {
      // Preserve any unrelated params (e.g., utm_source) via history.replaceState
      const current = new URLSearchParams(window.location.search);
      current.set('device', deviceSelect.value);
      current.set('airport', airportSelect.value);
      current.set('traveler', travelerSelect.value);
      const qs = current.toString();

      try {
        window.history.replaceState(null, '', window.location.pathname + '?' + qs);
      } catch (e) {
        try {
          window.location.hash = qs;
        } catch (err) {
          // Ignore file:// restrictions
        }
      }

      // Carry ?device=&airport=&traveler= cleanly onto .lang-switch links
      const stateParams = new URLSearchParams();
      stateParams.set('device', deviceSelect.value);
      stateParams.set('airport', airportSelect.value);
      stateParams.set('traveler', travelerSelect.value);
      const stateQs = stateParams.toString();

      document.querySelectorAll('.lang-switch a.lang-link').forEach(function (link) {
        const rawHref = link.getAttribute('data-base-href') || link.getAttribute('href').split('?')[0];
        link.setAttribute('data-base-href', rawHref);
        link.setAttribute('href', rawHref + '?' + stateQs);
      });
    }

    function render() {
      const res = resolveIcCard({
        lang: lang,
        device: deviceSelect.value,
        airport: airportSelect.value,
        traveler: travelerSelect.value
      });

      verdictEl.textContent = res.verdict;
      col1Title.textContent = res.col1Title;
      col1Lead.textContent = res.col1Lead;
      col1Body.textContent = res.col1Body;
      col1Meta.textContent = res.col1Meta;

      if (res.hideCol2) {
        col2El.hidden = true;
        cardsGrid.classList.add('is-single');
      } else {
        col2El.hidden = false;
        cardsGrid.classList.remove('is-single');
        col2Title.textContent = res.col2Title;
        col2Lead.textContent = res.col2Lead;
        col2Body.textContent = res.col2Body;
        col2Meta.textContent = res.col2Meta;
      }

      if (res.hazards.length > 0) {
        hazardsBox.hidden = false;
        hazardsTitle.textContent = res.hazardsTitle;
        hazardsList.textContent = '';
        res.hazards.forEach(function (hz) {
          const li = document.createElement('li');
          li.textContent = hz.text;
          hazardsList.appendChild(li);
        });
      } else {
        hazardsBox.hidden = true;
        hazardsList.textContent = '';
      }

      syncUrlAndLangLinks();
    }

    deviceSelect.addEventListener('change', render);
    airportSelect.addEventListener('change', render);
    travelerSelect.addEventListener('change', render);

    if (copyBtn) {
      const orig = copyBtn.textContent;
      const okMsg = lang === 'ko' ? '링크 복사 완료' : (lang === 'zh' ? '已複製連結' : 'Link copied');
      const failMsg = lang === 'ko' ? '주소창에서 복사해 주세요' : (lang === 'zh' ? '請從網址列複製' : 'Copy from address bar');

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
        syncUrlAndLangLinks();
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

    readInitialParams();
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
    DEVICES: DEVICES,
    AIRPORTS: AIRPORTS,
    TRAVELERS: TRAVELERS,
    resolveIcCard: resolveIcCard
  };
}));
