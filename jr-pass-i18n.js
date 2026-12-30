/* TabiKit JP — Localized 2026–2027 Japan Rail Pass & Regional Pass Calculator (KO / ZH-Hant)
 * Exact math parity with jr-pass.js (including Oct 1, 2026 overseas agency hike & Round 2 QA rules).
 * Zero dependencies. Works offline. State synced to URL query/hash.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TabiKitJrPassI18n = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FX = {
    ko: { krwPer100Jpy: 920 },
    zh: { twdPer1Jpy: 0.21 }
  };

  const LEGS = {
    tokyo_kyoto: {
      id: 'tokyo_kyoto',
      label: { ko: '도쿄 ↔ 교토', zh: '東京 ↔ 京都' },
      fare: 14170,
      approx: false,
      nozomi: true,
      regional: {}
    },
    tokyo_osaka: {
      id: 'tokyo_osaka',
      label: { ko: '도쿄 ↔ 오사카', zh: '東京 ↔ 大阪' },
      fare: 14720,
      approx: false,
      nozomi: true,
      regional: {}
    },
    tokyo_nagoya: {
      id: 'tokyo_nagoya',
      label: { ko: '도쿄 ↔ 나고야', zh: '東京 ↔ 名古屋' },
      fare: 11300,
      approx: false,
      nozomi: true,
      regional: {}
    },
    tokyo_kanazawa: {
      id: 'tokyo_kanazawa',
      label: { ko: '도쿄 ↔ 가나자와', zh: '東京 ↔ 金澤' },
      fare: 14600,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    },
    kanazawa_kyoto: {
      id: 'kanazawa_kyoto',
      label: { ko: '가나자와 ↔ 교토', zh: '金澤 ↔ 京都' },
      fare: 7720,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    },
    tokyo_hiroshima: {
      id: 'tokyo_hiroshima',
      label: { ko: '도쿄 ↔ 히로시마', zh: '東京 ↔ 廣島' },
      fare: 19960,
      approx: false,
      nozomi: true,
      regional: {}
    },
    kyoto_hiroshima: {
      id: 'kyoto_hiroshima',
      label: { ko: '교토 ↔ 히로시마', zh: '京都 ↔ 廣島' },
      fare: 11600,
      approx: false,
      nozomi: true,
      regional: { kansai_hiroshima: true }
    },
    osaka_hiroshima: {
      id: 'osaka_hiroshima',
      label: { ko: '오사카 ↔ 히로시마', zh: '大阪 ↔ 廣島' },
      fare: 10950,
      approx: false,
      nozomi: true,
      regional: { kansai_hiroshima: true }
    },
    tokyo_sendai: {
      id: 'tokyo_sendai',
      label: { ko: '도쿄 ↔ 센다이', zh: '東京 ↔ 仙台' },
      fare: 11630,
      approx: false,
      nozomi: false,
      regional: {}
    },
    tokyo_nagano: {
      id: 'tokyo_nagano',
      label: { ko: '도쿄 ↔ 나가노', zh: '東京 ↔ 長野' },
      fare: 8340,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    },
    kix_osaka: {
      id: 'kix_osaka',
      label: { ko: '간사이공항(KIX) ↔ 오사카 (하루카)', zh: '關西機場(KIX) ↔ 大阪（HARUKA）' },
      fare: 2500,
      approx: true,
      nozomi: false,
      regional: { kansai_hiroshima: true, kansai_wide: true, hokuriku_arch: true }
    },
    nex_oneway: {
      id: 'nex_oneway',
      label: { ko: '나리타공항 ↔ 도쿄 (N\'EX 편도)', zh: '成田機場 ↔ 東京（N\'EX 單程）' },
      fare: 3140,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    }
  };

  const NEX_ROUND_TRIP = {
    id: 'nex_rt',
    label: {
      ko: '나리타 익스프레스 왕복 (N\'EX)',
      zh: '成田特快來回（N\'EX）'
    },
    fare: 5200,
    approx: false,
    nozomi: false,
    regional: { hokuriku_arch: true }
  };

  const NATIONWIDE_TIERS = {
    5: { days: 7, online: 50000, agency: 53000, gap: 3000 },
    7: { days: 7, online: 50000, agency: 53000, gap: 3000 },
    14: { days: 14, online: 80000, agency: 84000, gap: 4000 },
    21: { days: 21, online: 100000, agency: 105000, gap: 5000 }
  };

  const REGIONAL_PASSES = [
    {
      id: 'kansai_hiroshima',
      days: 5,
      price: 17000,
      name: { ko: '5일 간사이-히로시마 에어리어 패스', zh: '5日關西廣島地區鐵路周遊券' },
      shortName: { ko: '간사이-히로시마 에어리어 패스', zh: '關西廣島地區鐵路周遊券' }
    },
    {
      id: 'kansai_wide',
      days: 5,
      price: 12000,
      name: { ko: '5일 간사이 와이드 에어리어 패스', zh: '5日關西廣域鐵路周遊券' },
      shortName: { ko: '간사이 와이드 에어리어 패스', zh: '關西廣域鐵路周遊券' }
    },
    {
      id: 'hokuriku_arch',
      days: 7,
      price: 35000,
      name: { ko: '7일 호쿠리쿠 아치 패스', zh: '7日北陸拱型鐵路周遊券' },
      shortName: { ko: '호쿠리쿠 아치 패스', zh: '北陸拱型鐵路周遊券' }
    }
  ];

  const PRESETS = {
    golden_7: {
      id: 'golden_7',
      days: 7,
      legs: {
        ko: [
          { id: 'tokyo_kyoto', label: '도쿄 → 교토' },
          { id: 'tokyo_osaka', label: '오사카 → 도쿄' }
        ],
        zh: [
          { id: 'tokyo_kyoto', label: '東京 → 京都' },
          { id: 'tokyo_osaka', label: '大阪 → 東京' }
        ]
      }
    },
    golden_hiroshima_7: {
      id: 'golden_hiroshima_7',
      days: 7,
      legs: {
        ko: [
          { id: 'tokyo_kyoto', label: '도쿄 → 교토' },
          { id: 'kyoto_hiroshima', label: '교토 → 히로시마' },
          { id: 'osaka_hiroshima', label: '히로시마 → 오사카' },
          { id: 'tokyo_osaka', label: '오사카 → 도쿄' }
        ],
        zh: [
          { id: 'tokyo_kyoto', label: '東京 → 京都' },
          { id: 'kyoto_hiroshima', label: '京都 → 廣島' },
          { id: 'osaka_hiroshima', label: '廣島 → 大阪' },
          { id: 'tokyo_osaka', label: '大阪 → 東京' }
        ]
      }
    },
    kanazawa_loop_7: {
      id: 'kanazawa_loop_7',
      days: 7,
      legsTokaido: {
        ko: [
          { id: 'tokyo_kanazawa', label: '도쿄 → 가나자와' },
          { id: 'kanazawa_kyoto', label: '가나자와 → 교토' },
          { id: 'tokyo_kyoto', label: '교토 → 도쿄' }
        ],
        zh: [
          { id: 'tokyo_kanazawa', label: '東京 → 金澤' },
          { id: 'kanazawa_kyoto', label: '金澤 → 京都' },
          { id: 'tokyo_kyoto', label: '京都 → 東京' }
        ]
      },
      legsKanazawa: {
        ko: [
          { id: 'tokyo_kanazawa', label: '도쿄 → 가나자와' },
          { id: 'kanazawa_kyoto', label: '가나자와 → 교토' },
          { id: 'kanazawa_kyoto', label: '교토 → 가나자와' },
          { id: 'tokyo_kanazawa', label: '가나자와 → 도쿄' }
        ],
        zh: [
          { id: 'tokyo_kanazawa', label: '東京 → 金澤' },
          { id: 'kanazawa_kyoto', label: '金澤 → 京都' },
          { id: 'kanazawa_kyoto', label: '京都 → 金澤' },
          { id: 'tokyo_kanazawa', label: '金澤 → 東京' }
        ]
      }
    },
    kansai_hiroshima_5: {
      id: 'kansai_hiroshima_5',
      days: 5,
      legs: {
        ko: [
          { id: 'kix_osaka', label: '간사이공항 → 오사카 (하루카)' },
          { id: 'osaka_hiroshima', label: '오사카 → 히로시마' },
          { id: 'osaka_hiroshima', label: '히로시마 → 오사카' },
          { id: 'kix_osaka', label: '오사카 → 간사이공항 (하루카)' }
        ],
        zh: [
          { id: 'kix_osaka', label: '關西機場 → 大阪（HARUKA）' },
          { id: 'osaka_hiroshima', label: '大阪 → 廣島' },
          { id: 'osaka_hiroshima', label: '廣島 → 大阪' },
          { id: 'kix_osaka', label: '大阪 → 關西機場（HARUKA）' }
        ]
      }
    }
  };

  function formatYen(amount, isApprox, lang) {
    const prefix = isApprox ? (lang === 'ko' ? '약 ' : '約 ') : '';
    return prefix + '¥' + Math.round(amount).toLocaleString('en-US');
  }

  function formatLocalFx(lang, yen) {
    if (lang === 'ko') {
      const krw = Math.round((yen / 100) * FX.ko.krwPer100Jpy);
      return '약 ' + krw.toLocaleString('en-US') + '원';
    }
    const twd = Math.round(yen * FX.zh.twdPer1Jpy);
    return '約 NT$' + twd.toLocaleString('en-US');
  }

  function collapseLegLabels(legs) {
    const order = [];
    const counts = Object.create(null);
    legs.forEach(function (leg) {
      const lbl = leg.label;
      if (!counts[lbl]) {
        counts[lbl] = 0;
        order.push(lbl);
      }
      counts[lbl] += 1;
    });
    return order.map(function (lbl) {
      return counts[lbl] > 1 ? counts[lbl] + '× ' + lbl : lbl;
    });
  }

  function joinLabels(labels, lang) {
    if (labels.length === 0) return '';
    return lang === 'ko' ? labels.join(', ') : labels.join('、');
  }

  function getPresetLegs(presetId, lang, kanazawaReturn) {
    const l = lang === 'zh' ? 'zh' : 'ko';
    const p = PRESETS[presetId];
    if (!p) return [];
    if (presetId === 'kanazawa_loop_7') {
      const src = kanazawaReturn === 'kanazawa' ? p.legsKanazawa[l] : p.legsTokaido[l];
      return src.map(function (item) { return { id: item.id, label: item.label }; });
    }
    return p.legs[l].map(function (item) { return { id: item.id, label: item.label }; });
  }

  function calculateJrPassI18n(input) {
    const lang = input.lang === 'zh' ? 'zh' : 'ko';
    const days = NATIONWIDE_TIERS[Number(input.days)] ? Number(input.days) : 7;
    const nexRoundTrip = Boolean(input.nexRoundTrip);
    const presetId = input.presetId || null;
    const kanazawaReturn = input.kanazawaReturn === 'kanazawa' ? 'kanazawa' : 'tokaido';
    const rawLegs = Array.isArray(input.legs) ? input.legs : [];

    const resolvedLegs = [];
    rawLegs.forEach(function (entry) {
      const def = LEGS[entry.id];
      if (!def) return;
      resolvedLegs.push({
        id: def.id,
        label: entry.label || def.label[lang],
        fare: def.fare,
        approx: Boolean(def.approx),
        nozomi: Boolean(def.nozomi),
        regional: def.regional || {}
      });
    });

    if (nexRoundTrip) {
      resolvedLegs.push({
        id: NEX_ROUND_TRIP.id,
        label: NEX_ROUND_TRIP.label[lang],
        fare: NEX_ROUND_TRIP.fare,
        approx: false,
        nozomi: false,
        regional: days > 7 ? {} : NEX_ROUND_TRIP.regional
      });
    }

    const nwTier = NATIONWIDE_TIERS[days];

    if (resolvedLegs.length === 0) {
      return {
        empty: true,
        lang: lang,
        days: days,
        nwTier: nwTier,
        legs: [],
        verdict: lang === 'ko'
          ? '운임을 비교하려면 열차 구간을 1개 이상 추가해 주세요.'
          : '請至少加入一個鐵路行程區段以進行比較。',
        warnings: [],
        notes: []
      };
    }

    const individualCost = resolvedLegs.reduce(function (acc, leg) { return acc + leg.fare; }, 0);
    const anyApprox = resolvedLegs.some(function (leg) { return leg.approx; });
    const hasNozomi = resolvedLegs.some(function (leg) { return leg.nozomi; });

    const individualOpt = {
      type: 'individual',
      cost: individualCost,
      approx: anyApprox,
      label: lang === 'ko' ? '개별 승차권 구매' : '單買車票',
      shortNext: lang === 'ko' ? '개별 승차권' : '單買車票'
    };

    const nationwideOpt = {
      type: 'nationwide',
      cost: nwTier.online,
      agencyCost: nwTier.agency,
      gap: nwTier.gap,
      days: nwTier.days,
      approx: false,
      label: lang === 'ko'
        ? nwTier.days + '일 전국 JR 패스 (공식 온라인)'
        : nwTier.days + '日全國版 JR Pass（官方線上）',
      shortNext: lang === 'ko'
        ? nwTier.days + '일 전국 JR 패스 공식 온라인가'
        : nwTier.days + '日全國版 JR Pass 官方線上價'
    };

    let bestRegional = null;
    REGIONAL_PASSES.forEach(function (rp) {
      const covered = [];
      const uncovered = [];
      let coveredSum = 0;
      let uncoveredSum = 0;

      resolvedLegs.forEach(function (leg) {
        if (leg.regional && leg.regional[rp.id]) {
          covered.push(leg);
          coveredSum += leg.fare;
        } else {
          uncovered.push(leg);
          uncoveredSum += leg.fare;
        }
      });

      if (covered.length === 0 || coveredSum <= rp.price) return;

      const totalCost = rp.price + uncoveredSum;
      const uncoveredApprox = uncovered.some(function (l) { return l.approx; });
      const rpName = rp.name[lang];
      const candidate = {
        type: 'regional',
        pass: { id: rp.id, days: rp.days, price: rp.price, name: rpName, shortName: rp.shortName[lang] },
        cost: totalCost,
        approx: uncoveredApprox,
        coveredLegs: covered,
        uncoveredLegs: uncovered,
        coveredSum: coveredSum,
        uncoveredSum: uncoveredSum,
        label: uncovered.length > 0
          ? (lang === 'ko' ? rpName + ' + 추가 승차권' : rpName + ' + 單買區段')
          : rpName,
        shortNext: uncovered.length > 0
          ? (lang === 'ko' ? rpName + ' + 개별 승차권 조합' : rpName + '搭配單買車票')
          : rpName
      };

      if (!bestRegional || candidate.cost < bestRegional.cost) {
        bestRegional = candidate;
      }
    });

    const candidates = [individualOpt, nationwideOpt];
    if (bestRegional) candidates.push(bestRegional);

    const tieOrder = { individual: 0, regional: 1, nationwide: 2 };
    candidates.sort(function (a, b) {
      if (a.cost !== b.cost) return a.cost - b.cost;
      return tieOrder[a.type] - tieOrder[b.type];
    });

    const winner = candidates[0];
    const runnerUp = candidates[1];
    const savings = runnerUp.cost - winner.cost;
    const savingsApprox = Boolean(winner.approx || runnerUp.approx);
    const winFx = formatLocalFx(lang, winner.cost);

    let verdictType = 'a';
    let verdict = '';

    if (winner.type === 'individual') {
      verdictType = 'a';
      if (lang === 'ko') {
        verdict = savings === 0
          ? '개별 승차권 구매가 ' + formatYen(winner.cost, winner.approx, 'ko') + ' (' + winFx + ')으로, ' + runnerUp.shortNext + '과(와) 금액이 같습니다.'
          : '개별 승차권 구매가 ' + formatYen(winner.cost, winner.approx, 'ko') + ' (' + winFx + ')으로, ' + runnerUp.shortNext + ' 대비 ' + formatYen(savings, savingsApprox, 'ko') + ' 저렴합니다.';
      } else {
        verdict = savings === 0
          ? '單買車票總計 ' + formatYen(winner.cost, winner.approx, 'zh') + '（' + winFx + '），與' + runnerUp.shortNext + '價格相同。'
          : '單買車票最划算：總計 ' + formatYen(winner.cost, winner.approx, 'zh') + '（' + winFx + '），比' + runnerUp.shortNext + '省下 ' + formatYen(savings, savingsApprox, 'zh') + '。';
      }
    } else if (winner.type === 'regional') {
      verdictType = 'b';
      const uncoveredNames = joinLabels(collapseLegLabels(winner.uncoveredLegs), lang);
      if (winner.uncoveredLegs.length === 0) {
        if (lang === 'ko') {
          verdict = savings === 0
            ? winner.pass.name + ' 구매가 ' + formatYen(winner.cost, winner.approx, 'ko') + ' (' + winFx + ')으로, ' + runnerUp.shortNext + '과(와) 금액이 같습니다.'
            : winner.pass.name + ' 구매가 ' + formatYen(winner.cost, winner.approx, 'ko') + ' (' + winFx + ')으로, ' + runnerUp.shortNext + ' 대비 ' + formatYen(savings, savingsApprox, 'ko') + ' 절약됩니다.';
        } else {
          verdict = savings === 0
            ? '購買' + winner.pass.name + '為 ' + formatYen(winner.cost, winner.approx, 'zh') + '（' + winFx + '），與' + runnerUp.shortNext + '價格相同。'
            : '購買' + winner.pass.name + '最划算：' + formatYen(winner.cost, winner.approx, 'zh') + '（' + winFx + '），比' + runnerUp.shortNext + '省下 ' + formatYen(savings, savingsApprox, 'zh') + '。';
        }
      } else {
        if (lang === 'ko') {
          verdict = savings === 0
            ? winner.pass.name + ' + ' + uncoveredNames + ' 개별 구매: 총 ' + formatYen(winner.cost, winner.approx, 'ko') + ' (' + winFx + ')으로, ' + runnerUp.shortNext + '과(와) 금액이 같습니다.'
            : winner.pass.name + ' + ' + uncoveredNames + ' 개별 구매: 총 ' + formatYen(winner.cost, winner.approx, 'ko') + ' (' + winFx + ')으로, ' + runnerUp.shortNext + ' 대비 ' + formatYen(savings, savingsApprox, 'ko') + ' 절약됩니다.';
        } else {
          verdict = savings === 0
            ? '購買' + winner.pass.name + '搭配單買「' + uncoveredNames + '」：合計 ' + formatYen(winner.cost, winner.approx, 'zh') + '（' + winFx + '），與' + runnerUp.shortNext + '價格相同。'
            : '購買' + winner.pass.name + '搭配單買「' + uncoveredNames + '」最划算：合計 ' + formatYen(winner.cost, winner.approx, 'zh') + '（' + winFx + '），比' + runnerUp.shortNext + '省下 ' + formatYen(savings, savingsApprox, 'zh') + '。';
        }
      }
    } else {
      verdictType = 'c';
      if (lang === 'ko') {
        verdict = savings === 0
          ? winner.days + '일 전국 JR 패스 공식 온라인 구매(' + formatYen(winner.cost, false, 'ko') + ', ' + winFx + ')가 ' + runnerUp.shortNext + '과(와) 동일하며(노조미·미즈호 추가권 제외), 해외 여행사는 ¥' + winner.gap.toLocaleString('en-US') + ' 더 비쌉니다.'
          : winner.days + '일 전국 JR 패스 공식 온라인 구매(' + formatYen(winner.cost, false, 'ko') + ', ' + winFx + ')가 ' + runnerUp.shortNext + ' 대비 ' + formatYen(savings, savingsApprox, 'ko') + ' 저렴합니다(노조미·미즈호 추가권 제외). 해외 여행사는 ¥' + winner.gap.toLocaleString('en-US') + ' 더 비쌉니다.';
      } else {
        verdict = savings === 0
          ? '官方線上購買 ' + winner.days + '日全國版 JR Pass（' + formatYen(winner.cost, false, 'zh') + '，' + winFx + '）與' + runnerUp.shortNext + '同價（未含希望號／瑞穗號加價票）；海外旅行社售價貴 ¥' + winner.gap.toLocaleString('en-US') + '。'
          : '官方線上購買 ' + winner.days + '日全國版 JR Pass（' + formatYen(winner.cost, false, 'zh') + '，' + winFx + '）比' + runnerUp.shortNext + '省下 ' + formatYen(savings, savingsApprox, 'zh') + '（未含希望號／瑞穗號加價票）；海外旅行社售價貴 ¥' + winner.gap.toLocaleString('en-US') + '。';
      }
    }

    // Triggered Vermilion Warnings (#B3261E ONLY when Nationwide wins & condition triggers)
    const warnings = [];
    if (winner.type === 'nationwide') {
      if (savings < winner.gap) {
        warnings.push(
          lang === 'ko'
            ? '해외 여행사 가격(¥' + winner.agencyCost.toLocaleString('en-US') + ')으로 구매하면 전국 JR 패스가 더 이상 가장 저렴하지 않습니다.'
            : '若以海外旅行社價格（¥' + winner.agencyCost.toLocaleString('en-US') + '）購買，全國版 JR Pass 將不再是最划算的選擇。'
        );
      }
      if (hasNozomi) {
        warnings.push(
          lang === 'ko'
            ? '노조미(Nozomi)·미즈호(Mizuho) 열차 이용 시 별도 추가권이 필요하며, 위 금액에는 포함되어 있지 않습니다.'
            : '搭乘希望號（Nozomi）或瑞穗號（Mizuho）須另購加價專用票，上述金額未含此費用。'
        );
      }
    }

    // Contextual calm notes
    const notes = [];
    const regionalInTop2 = bestRegional && (winner.type === 'regional' || runnerUp.type === 'regional');

    if (regionalInTop2 && days > bestRegional.pass.days) {
      notes.push(
        lang === 'ko'
          ? bestRegional.pass.days + '일 ' + bestRegional.pass.shortName + '로 이용하는 모든 구간은 ' + days + '일 일정 중 연속 ' + bestRegional.pass.days + '일 이내에 포함되어야 합니다.'
          : '使用 ' + bestRegional.pass.days + ' 日' + bestRegional.pass.shortName + '涵蓋的所有車程，須安排於 ' + days + ' 天行程中的連續 ' + bestRegional.pass.days + ' 天內。'
      );
    }

    if (bestRegional && bestRegional.pass.id === 'hokuriku_arch' && days > 7 && nexRoundTrip) {
      notes.push(
        lang === 'ko'
          ? '8일 이상 일정에서는 입국·출국 나리타 익스프레스 왕복이 7일 연속 유효기간을 넘기므로 7일 호쿠리쿠 아치 패스 포함 대상에서 제외했습니다(+¥5,200).'
          : '超過 7 天的行程因入境與出境無法同時落在連續 7 日效期內，成田特快來回票（¥5,200）不計入 7日北陸拱型鐵路周遊券涵蓋範圍。'
      );
    }

    if (bestRegional && bestRegional.pass.id === 'kansai_hiroshima') {
      const hasKyotoHiroshima = bestRegional.coveredLegs.some(function (l) { return l.id === 'kyoto_hiroshima'; });
      if (hasKyotoHiroshima) {
        if (winner.type === 'regional') {
          notes.push(
            lang === 'ko'
              ? '교토–신오사카 구간은 5일 간사이-히로시마 에어리어 패스에 포함된 JR 일반열차(신쾌속 등)를 이용하세요.'
              : '京都至新大阪區間請搭乘 5日關西廣島地區鐵路周遊券涵蓋的 JR 在來線列車（如新快速）。'
          );
        } else if (runnerUp.type === 'regional') {
          notes.push(
            lang === 'ko'
              ? '5일 간사이-히로시마 에어리어 패스를 대신 선택할 경우: 교토–신오사카 구간은 패스에 포함된 JR 일반열차를 이용하세요.'
              : '若改購 5日關西廣島地區鐵路周遊券：京都至新大阪區間須改搭周遊券涵蓋的 JR 在來線列車。'
          );
        }
      }
      if (presetId === 'kansai_hiroshima_5' || (bestRegional.coveredLegs.some(function (l) { return l.id === 'osaka_hiroshima'; }) && anyApprox)) {
        notes.push(
          lang === 'ko'
            ? 'JR 미야지마 페리도 무료 포함됩니다. 하루카 공항 특급 운임은 추정치입니다.'
            : 'JR 宮島渡輪亦涵蓋在內；HARUKA 機場特快車資為預估金額。'
        );
      } else if (winner.type === 'regional' && bestRegional.coveredLegs.some(function (l) { return l.id === 'osaka_hiroshima'; })) {
        notes.push(
          lang === 'ko'
            ? 'JR 미야지마 페리도 5일 간사이-히로시마 에어리어 패스에 포함됩니다.'
            : 'JR 宮島渡輪亦包含於 5日關西廣島地區鐵路周遊券中。'
        );
      }
    }

    if (presetId === 'kanazawa_loop_7') {
      const tokaidoIndTotal = 36490 + (nexRoundTrip ? NEX_ROUND_TRIP.fare : 0);
      const archTotalViaKanazawa = 35000 + (days > 7 && nexRoundTrip ? NEX_ROUND_TRIP.fare : 0);
      const archTotalViaTokaido = 49170 + (days > 7 && nexRoundTrip ? NEX_ROUND_TRIP.fare : 0);
      const archSaveVsTokaido = tokaidoIndTotal - archTotalViaKanazawa;
      if (kanazawaReturn === 'tokaido') {
        notes.push(
          lang === 'ko'
            ? '가나자와 경유로 복귀하며 7일 호쿠리쿠 아치 패스(¥' + archTotalViaKanazawa.toLocaleString('en-US') + ')를 쓰면 이 루프보다 ¥' + archSaveVsTokaido.toLocaleString('en-US') + ' 절약됩니다. 단, 호쿠리쿠 아치 패스는 교토–도쿄 도카이도 신칸센을 포함하지 않으므로 도카이도로 복귀 시 총 ¥' + archTotalViaTokaido.toLocaleString('en-US') + '이 됩니다.'
            : '若改由金澤折返並使用 7日北陸拱型鐵路周遊券（¥' + archTotalViaKanazawa.toLocaleString('en-US') + '），可比此東海道環狀單買省下 ¥' + archSaveVsTokaido.toLocaleString('en-US') + '。注意：北陸拱型鐵路周遊券不涵蓋京都至東京的東海道新幹線，若搭東海道回東京總價為 ¥' + archTotalViaTokaido.toLocaleString('en-US') + '。'
        );
      } else {
        notes.push(
          lang === 'ko'
            ? '가나자와 경유 왕복은 7일 호쿠리쿠 아치 패스(¥35,000)에 전 구간 포함됩니다. 교토–도쿄 도카이도 신칸센은 미포함이므로 도카이도 복귀 시 패스 조합은 ¥' + archTotalViaTokaido.toLocaleString('en-US') + '(개별 승차권은 ¥' + tokaidoIndTotal.toLocaleString('en-US') + ')입니다.'
            : '由金澤折返全段皆涵蓋於 7日北陸拱型鐵路周遊券（¥35,000）。本券不涵蓋京都至東京的東海道新幹線，若由東海道回程合計為 ¥' + archTotalViaTokaido.toLocaleString('en-US') + '（單買車票為 ¥' + tokaidoIndTotal.toLocaleString('en-US') + '）。'
        );
      }
    } else if (anyApprox && !notes.some(function (n) { return n.indexOf('하루카') !== -1 || n.indexOf('HARUKA') !== -1; })) {
      notes.push(
        lang === 'ko'
          ? '하루카(Haruka) 공항 특급 운임은 지정석 기준 약 ¥2,500 추정치입니다.'
          : 'HARUKA 機場特快指定席車資以約 ¥2,500 估算。'
      );
    }

    notes.push(
      lang === 'ko'
        ? '원화 표시 기준: 100 JPY ≈ 920 KRW 참고 환율.'
        : '台幣換算基準：1 JPY ≈ 0.21 TWD 參考匯率。'
    );

    // Visual break-even bar data
    const nationwideInTop2 = (winner.type === 'nationwide' || runnerUp.type === 'nationwide');
    const maxCost = Math.max(winner.cost, runnerUp.cost, 1);

    const chart = {
      bars: [
        {
          type: winner.type,
          label: winner.label,
          cost: winner.cost,
          approx: winner.approx,
          pct: Math.max(2, Math.round((winner.cost / maxCost) * 1000) / 10),
          isWinner: true
        },
        {
          type: runnerUp.type,
          label: runnerUp.label,
          cost: runnerUp.cost,
          approx: runnerUp.approx,
          pct: Math.max(2, Math.round((runnerUp.cost / maxCost) * 1000) / 10),
          isWinner: false
        }
      ],
      thirdLineParts: nationwideInTop2
        ? null
        : {
          days: nwTier.days,
          online: '¥' + nwTier.online.toLocaleString('en-US'),
          agency: '¥' + nwTier.agency.toLocaleString('en-US')
        }
    };

    const tableRegionalPass = bestRegional ? bestRegional.pass : null;
    const rows = resolvedLegs.map(function (leg) {
      let regionalCell = lang === 'ko' ? '미포함' : '不涵蓋';
      if (tableRegionalPass) {
        if (leg.regional && leg.regional[tableRegionalPass.id]) {
          regionalCell = leg.id === 'kyoto_hiroshima' && tableRegionalPass.id === 'kansai_hiroshima'
            ? (lang === 'ko' ? '포함 (교토–신오사카 JR 일반열차 + 산요)' : '涵蓋（京都–新大阪在來線 + 山陽）')
            : (lang === 'ko' ? '포함' : '涵蓋');
        } else if (leg.id === 'nex_rt' && tableRegionalPass.id === 'hokuriku_arch' && days > 7) {
          regionalCell = lang === 'ko' ? '별도 ¥5,200 (7일 초과)' : '另付 ¥5,200（超過 7 日）';
        } else {
          regionalCell = (lang === 'ko' ? '별도 ' : '另付 ') + formatYen(leg.fare, leg.approx, lang);
        }
      } else if (presetId === 'kanazawa_loop_7' && kanazawaReturn === 'tokaido') {
        regionalCell = leg.regional && leg.regional.hokuriku_arch
          ? (lang === 'ko' ? '7일 호쿠리쿠 아치 포함' : '7日北陸拱型涵蓋')
          : (lang === 'ko' ? '미포함 (별도 ' : '不涵蓋（另付 ') + formatYen(leg.fare, leg.approx, lang) + (lang === 'ko' ? ')' : '）');
      }

      const nationwideCell = leg.nozomi
        ? (lang === 'ko' ? '포함 (히카리·사쿠라 / 노조미·미즈호 추가권)' : '涵蓋（光號／櫻花號；希望號／瑞穗號另加價）')
        : (lang === 'ko' ? '포함' : '涵蓋');

      return {
        label: leg.label,
        fareText: formatYen(leg.fare, leg.approx, lang),
        regionalCell: regionalCell,
        nationwideCell: nationwideCell
      };
    });

    return {
      empty: false,
      lang: lang,
      days: days,
      nwTier: nwTier,
      legs: resolvedLegs,
      individual: individualOpt,
      regional: bestRegional,
      nationwide: nationwideOpt,
      winner: winner,
      runnerUp: runnerUp,
      savings: savings,
      savingsApprox: savingsApprox,
      verdictType: verdictType,
      verdict: verdict,
      warnings: warnings,
      notes: notes,
      chart: chart,
      rows: rows,
      tableRegionalPass: tableRegionalPass
    };
  }

  function initBrowser() {
    if (typeof document === 'undefined') return;
    const rootEl = document.getElementById('jr-i18n-app');
    if (!rootEl) return;

    const lang = rootEl.getAttribute('data-lang') === 'zh' ? 'zh' : 'ko';
    const state = {
      presetId: 'golden_7',
      days: 7,
      nexRoundTrip: false,
      kanazawaReturn: 'tokaido',
      legs: getPresetLegs('golden_7', lang, 'tokaido')
    };

    const presetBtns = Array.prototype.slice.call(document.querySelectorAll('[data-jr-preset]'));
    const returnBox = document.getElementById('jr-return-box');
    const returnBtns = Array.prototype.slice.call(document.querySelectorAll('[data-kanazawa-return]'));
    const nexCheck = document.getElementById('jr-nex-check');
    const editDetailsEl = document.getElementById('jr-edit-details');
    const dayBtns = Array.prototype.slice.call(document.querySelectorAll('[data-jr-days]'));
    const legListEl = document.getElementById('jr-leg-list');
    const addLegSelect = document.getElementById('jr-add-leg-select');
    const addLegBtn = document.getElementById('jr-add-leg-btn');
    const copyBtn = document.getElementById('jr-copy-link-btn');
    const breakdownSection = document.getElementById('jr-breakdown-section');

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
      if (state.presetId) {
        p.set('preset', state.presetId);
        if (state.presetId === 'kanazawa_loop_7' && state.kanazawaReturn === 'kanazawa') {
          p.set('ret', 'kanazawa');
        }
      } else {
        p.set('preset', 'custom');
        p.set('days', String(state.days));
        if (state.legs.length > 0) {
          p.set('legs', state.legs.map(function (l) { return l.id; }).join(','));
        }
      }
      if (state.nexRoundTrip) p.set('nex', '1');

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
      if (p.get('nex') === '1') state.nexRoundTrip = true;
      if (p.get('ret') === 'kanazawa') state.kanazawaReturn = 'kanazawa';

      const presetParam = p.get('preset');
      if (presetParam && PRESETS[presetParam]) {
        state.presetId = presetParam;
        state.days = PRESETS[presetParam].days;
        state.legs = getPresetLegs(presetParam, lang, state.kanazawaReturn);
      } else if (presetParam === 'custom') {
        state.presetId = null;
        if (editDetailsEl) editDetailsEl.open = true;
        const dParam = Number(p.get('days'));
        if (NATIONWIDE_TIERS[dParam]) state.days = dParam;
        const legsParam = p.get('legs');
        if (legsParam) {
          const parsed = [];
          legsParam.split(',').forEach(function (id) {
            if (LEGS[id]) parsed.push({ id: id, label: LEGS[id].label[lang] });
          });
          if (parsed.length > 0) state.legs = parsed;
        }
      }
    }

    function appendMono(parent, text) {
      const sp = document.createElement('span');
      sp.className = 'mono';
      sp.textContent = text;
      parent.appendChild(sp);
    }

    function renderLegEditor() {
      dayBtns.forEach(function (btn) {
        const active = Number(btn.getAttribute('data-jr-days')) === state.days;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      legListEl.innerHTML = '';
      if (state.legs.length === 0) {
        const emptyLi = document.createElement('li');
        emptyLi.className = 'jr-leg-item';
        emptyLi.textContent = lang === 'ko' ? '추가된 구간이 없습니다.' : '尚未加入任何行程區段。';
        legListEl.appendChild(emptyLi);
        return;
      }

      state.legs.forEach(function (item, idx) {
        const def = LEGS[item.id];
        if (!def) return;
        const li = document.createElement('li');
        li.className = 'jr-leg-item';

        const meta = document.createElement('div');
        meta.className = 'jr-leg-meta';
        const title = document.createElement('span');
        title.textContent = item.label || def.label[lang];
        const fare = document.createElement('span');
        fare.className = 'jr-leg-fare';
        if (def.approx) fare.appendChild(document.createTextNode(lang === 'ko' ? '약 ' : '約 '));
        appendMono(fare, '¥' + def.fare.toLocaleString('en-US'));
        meta.appendChild(title);
        meta.appendChild(fare);

        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'jr-remove-btn';
        rm.textContent = lang === 'ko' ? '삭제' : '移除';
        rm.setAttribute('aria-label', (lang === 'ko' ? '삭제: ' : '移除：') + (item.label || def.label[lang]));
        rm.addEventListener('click', function () {
          state.presetId = null;
          state.legs.splice(idx, 1);
          renderAll();
        });

        li.appendChild(meta);
        li.appendChild(rm);
        legListEl.appendChild(li);
      });
    }

    function renderAll() {
      presetBtns.forEach(function (btn) {
        const active = btn.getAttribute('data-jr-preset') === state.presetId;
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      if (returnBox) {
        returnBox.hidden = state.presetId !== 'kanazawa_loop_7';
      }
      returnBtns.forEach(function (btn) {
        const active = btn.getAttribute('data-kanazawa-return') === state.kanazawaReturn;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      nexCheck.checked = state.nexRoundTrip;
      renderLegEditor();

      const res = calculateJrPassI18n({
        lang: lang,
        presetId: state.presetId,
        days: state.days,
        nexRoundTrip: state.nexRoundTrip,
        kanazawaReturn: state.kanazawaReturn,
        legs: state.legs
      });

      const verdictEl = document.getElementById('jr-verdict-text');
      const warningsEl = document.getElementById('jr-warnings');
      const notesEl = document.getElementById('jr-notes');
      const chartEl = document.getElementById('jr-chart');
      const tbodyEl = document.getElementById('jr-breakdown-body');
      const regHeaderEl = document.getElementById('jr-regional-col-head');
      const nwHeaderEl = document.getElementById('jr-nw-col-head');

      verdictEl.textContent = res.verdict;
      warningsEl.innerHTML = '';
      notesEl.innerHTML = '';
      chartEl.innerHTML = '';
      tbodyEl.innerHTML = '';

      if (res.empty) {
        warningsEl.hidden = true;
        notesEl.hidden = true;
        chartEl.hidden = true;
        if (breakdownSection) breakdownSection.hidden = true;
        syncUrl();
        return;
      }

      if (breakdownSection) breakdownSection.hidden = false;

      if (res.warnings.length > 0) {
        warningsEl.hidden = false;
        res.warnings.forEach(function (msg) {
          const p = document.createElement('p');
          p.className = 'jr-warning-item';
          p.textContent = msg;
          warningsEl.appendChild(p);
        });
      } else {
        warningsEl.hidden = true;
      }

      if (res.notes.length > 0) {
        notesEl.hidden = false;
        res.notes.forEach(function (msg) {
          const p = document.createElement('p');
          p.className = 'jr-route-note';
          p.textContent = msg;
          notesEl.appendChild(p);
        });
      } else {
        notesEl.hidden = true;
      }

      // Visual Break-Even Bar
      chartEl.hidden = false;
      res.chart.bars.forEach(function (bar) {
        const row = document.createElement('div');
        row.className = 'jr-bar-row';

        const head = document.createElement('div');
        head.className = 'jr-bar-head';
        const lbl = document.createElement('span');
        lbl.className = 'jr-bar-label';
        lbl.textContent = bar.label;
        const amt = document.createElement('span');
        amt.className = 'jr-bar-amount';
        if (bar.type === 'nationwide') {
          appendMono(amt, '¥' + Math.round(bar.cost).toLocaleString('en-US'));
          amt.appendChild(document.createTextNode(lang === 'ko' ? ' 온라인 (' : ' 線上（'));
          appendMono(amt, '¥' + Math.round(res.nwTier.agency).toLocaleString('en-US'));
          amt.appendChild(document.createTextNode(lang === 'ko' ? ' 여행사)' : ' 海外旅行社）'));
        } else {
          if (bar.approx) amt.appendChild(document.createTextNode(lang === 'ko' ? '약 ' : '約 '));
          appendMono(amt, '¥' + Math.round(bar.cost).toLocaleString('en-US'));
        }
        head.appendChild(lbl);
        head.appendChild(amt);

        const track = document.createElement('div');
        track.className = 'jr-bar-track';
        track.setAttribute('aria-hidden', 'true');
        const fill = document.createElement('span');
        fill.className = 'jr-bar-fill ' + (bar.isWinner ? 'is-winner' : 'is-higher');
        fill.style.width = bar.pct + '%';
        track.appendChild(fill);

        row.appendChild(head);
        row.appendChild(track);
        chartEl.appendChild(row);
      });

      if (res.chart.thirdLineParts) {
        const p3 = document.createElement('p');
        p3.className = 'jr-third-line';
        p3.appendChild(document.createTextNode(
          lang === 'ko'
            ? '전국 JR 패스 (' + res.chart.thirdLineParts.days + '일): '
            : '全國版 JR Pass（' + res.chart.thirdLineParts.days + ' 日）：'
        ));
        appendMono(p3, res.chart.thirdLineParts.online);
        p3.appendChild(document.createTextNode(lang === 'ko' ? ' 온라인 (' : ' 線上（'));
        appendMono(p3, res.chart.thirdLineParts.agency);
        p3.appendChild(document.createTextNode(lang === 'ko' ? ' 해외 여행사)' : ' 海外旅行社）'));
        chartEl.appendChild(p3);
      }

      // Breakdown Table
      regHeaderEl.textContent = res.tableRegionalPass
        ? res.tableRegionalPass.name
        : (state.presetId === 'kanazawa_loop_7'
          ? (lang === 'ko' ? '7일 호쿠리쿠 아치 패스' : '7日北陸拱型鐵路周遊券')
          : (lang === 'ko' ? '지역 패스' : '地區周遊券'));
      nwHeaderEl.textContent = lang === 'ko'
        ? res.nwTier.days + '일 전국 JR 패스'
        : res.nwTier.days + '日全國版 JR Pass';

      res.rows.forEach(function (r) {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td');
        td1.textContent = r.label;
        const td2 = document.createElement('td');
        if (r.fareText.indexOf('약 ') === 0 || r.fareText.indexOf('約 ') === 0) {
          td2.appendChild(document.createTextNode(r.fareText.slice(0, 2)));
          appendMono(td2, r.fareText.slice(2));
        } else {
          appendMono(td2, r.fareText);
        }
        const td3 = document.createElement('td');
        td3.textContent = r.regionalCell;
        const td4 = document.createElement('td');
        td4.textContent = r.nationwideCell;
        tr.appendChild(td1);
        tr.appendChild(td2);
        tr.appendChild(td3);
        tr.appendChild(td4);
        tbodyEl.appendChild(tr);
      });

      // Totals Row
      const trTot = document.createElement('tr');
      const t1 = document.createElement('td');
      const s1 = document.createElement('strong');
      s1.textContent = lang === 'ko' ? '합계' : '合計';
      t1.appendChild(s1);

      const t2 = document.createElement('td');
      const s2 = document.createElement('strong');
      if (res.individual.approx) s2.appendChild(document.createTextNode(lang === 'ko' ? '약 ' : '約 '));
      appendMono(s2, '¥' + Math.round(res.individual.cost).toLocaleString('en-US'));
      t2.appendChild(s2);

      const t3 = document.createElement('td');
      if (res.regional) {
        if (res.regional.approx) t3.appendChild(document.createTextNode(lang === 'ko' ? '약 ' : '約 '));
        appendMono(t3, '¥' + Math.round(res.regional.cost).toLocaleString('en-US'));
      } else if (state.presetId === 'kanazawa_loop_7') {
        appendMono(t3, '¥49,170');
        t3.appendChild(document.createTextNode(lang === 'ko' ? ' (도카이도) 또는 ' : '（經東海道）或 '));
        appendMono(t3, '¥35,000');
        t3.appendChild(document.createTextNode(lang === 'ko' ? ' (가나자와)' : '（經金澤）'));
      } else {
        t3.textContent = lang === 'ko' ? '절감 없음' : '無節省';
      }

      const t4 = document.createElement('td');
      appendMono(t4, '¥' + res.nwTier.online.toLocaleString('en-US'));
      t4.appendChild(document.createTextNode(lang === 'ko' ? ' 온라인, ' : ' 線上、'));
      appendMono(t4, '¥' + res.nwTier.agency.toLocaleString('en-US'));
      t4.appendChild(document.createTextNode(lang === 'ko' ? ' 해외 여행사' : ' 海外旅行社'));

      trTot.appendChild(t1);
      trTot.appendChild(t2);
      trTot.appendChild(t3);
      trTot.appendChild(t4);
      tbodyEl.appendChild(trTot);

      syncUrl();
    }

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-jr-preset');
        if (!PRESETS[id]) return;
        state.presetId = id;
        state.days = PRESETS[id].days;
        state.legs = getPresetLegs(id, lang, state.kanazawaReturn);
        renderAll();
      });
    });

    returnBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mode = btn.getAttribute('data-kanazawa-return');
        state.kanazawaReturn = mode === 'kanazawa' ? 'kanazawa' : 'tokaido';
        if (state.presetId === 'kanazawa_loop_7') {
          state.legs = getPresetLegs('kanazawa_loop_7', lang, state.kanazawaReturn);
        }
        renderAll();
      });
    });

    nexCheck.addEventListener('change', function () {
      state.nexRoundTrip = nexCheck.checked;
      renderAll();
    });

    dayBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const d = Number(btn.getAttribute('data-jr-days'));
        if (!NATIONWIDE_TIERS[d]) return;
        state.presetId = null;
        state.days = d;
        renderAll();
      });
    });

    addLegBtn.addEventListener('click', function () {
      const id = addLegSelect.value;
      if (!LEGS[id]) return;
      state.presetId = null;
      state.legs.push({ id: id, label: LEGS[id].label[lang] });
      renderAll();
    });

    if (copyBtn) {
      const original = copyBtn.textContent;
      const copiedMsg = lang === 'ko' ? '링크 복사 완료' : '已複製連結';
      const failedMsg = lang === 'ko' ? '주소창에서 복사해 주세요' : '請從網址列複製';

      function show(msg) {
        copyBtn.textContent = msg;
        setTimeout(function () {
          copyBtn.textContent = original;
        }, 2200);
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
        try {
          ok = Boolean(document.execCommand('copy'));
        } catch (e) {
          ok = false;
        }
        document.body.removeChild(ta);
        return ok;
      }

      copyBtn.addEventListener('click', function () {
        syncUrl();
        const url = window.location.href;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () {
            show(copiedMsg);
          }).catch(function () {
            show(fallbackCopy(url) ? copiedMsg : failedMsg);
          });
        } else {
          show(fallbackCopy(url) ? copiedMsg : failedMsg);
        }
      });
    }

    applyUrlState();
    renderAll();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBrowser);
    } else {
      initBrowser();
    }
  }

  return {
    FX: FX,
    LEGS: LEGS,
    NEX_ROUND_TRIP: NEX_ROUND_TRIP,
    NATIONWIDE_TIERS: NATIONWIDE_TIERS,
    REGIONAL_PASSES: REGIONAL_PASSES,
    PRESETS: PRESETS,
    getPresetLegs: getPresetLegs,
    calculateJrPassI18n: calculateJrPassI18n
  };
}));
