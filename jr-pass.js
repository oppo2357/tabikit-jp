/* TabiKit JP — 2026–2027 Japan Rail Pass & Regional Pass Calculator
 * Zero dependencies. Works offline. State synced to URL query/hash.
 * Prices verified 2026-12-29 (including Oct 1, 2026 overseas agency hike).
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TabiKitJrPass = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const LEGS = {
    tokyo_kyoto: {
      id: 'tokyo_kyoto',
      label: 'Tokyo ↔ Kyoto',
      defaultDir: 'Tokyo → Kyoto',
      fare: 14170,
      approx: false,
      nozomi: true,
      regional: {}
    },
    tokyo_osaka: {
      id: 'tokyo_osaka',
      label: 'Tokyo ↔ Osaka',
      defaultDir: 'Osaka → Tokyo',
      fare: 14720,
      approx: false,
      nozomi: true,
      regional: {}
    },
    tokyo_nagoya: {
      id: 'tokyo_nagoya',
      label: 'Tokyo ↔ Nagoya',
      defaultDir: 'Tokyo → Nagoya',
      fare: 11300,
      approx: false,
      nozomi: true,
      regional: {}
    },
    tokyo_kanazawa: {
      id: 'tokyo_kanazawa',
      label: 'Tokyo ↔ Kanazawa',
      defaultDir: 'Tokyo → Kanazawa',
      fare: 14600,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    },
    kanazawa_kyoto: {
      id: 'kanazawa_kyoto',
      label: 'Kanazawa ↔ Kyoto',
      defaultDir: 'Kanazawa → Kyoto',
      fare: 7720,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    },
    tokyo_hiroshima: {
      id: 'tokyo_hiroshima',
      label: 'Tokyo ↔ Hiroshima',
      defaultDir: 'Tokyo → Hiroshima',
      fare: 19960,
      approx: false,
      nozomi: true,
      regional: {}
    },
    kyoto_hiroshima: {
      id: 'kyoto_hiroshima',
      label: 'Kyoto ↔ Hiroshima',
      defaultDir: 'Kyoto → Hiroshima',
      fare: 11600,
      approx: false,
      nozomi: true,
      regional: { kansai_hiroshima: true },
      regionalNote: 'Use local JR trains between Kyoto and Shin-Osaka — covered by the pass.'
    },
    osaka_hiroshima: {
      id: 'osaka_hiroshima',
      label: 'Osaka ↔ Hiroshima',
      defaultDir: 'Osaka → Hiroshima',
      fare: 10950,
      approx: false,
      nozomi: true,
      regional: { kansai_hiroshima: true }
    },
    tokyo_sendai: {
      id: 'tokyo_sendai',
      label: 'Tokyo ↔ Sendai',
      defaultDir: 'Tokyo → Sendai',
      fare: 11630,
      approx: false,
      nozomi: false,
      regional: {}
    },
    tokyo_nagano: {
      id: 'tokyo_nagano',
      label: 'Tokyo ↔ Nagano',
      defaultDir: 'Tokyo → Nagano',
      fare: 8340,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    },
    kix_osaka: {
      id: 'kix_osaka',
      label: 'KIX ↔ Osaka (Haruka)',
      defaultDir: 'KIX → Osaka (Haruka)',
      fare: 2500,
      approx: true,
      nozomi: false,
      regional: { kansai_hiroshima: true, kansai_wide: true, hokuriku_arch: true }
    },
    nex_oneway: {
      id: 'nex_oneway',
      label: 'Narita ↔ Tokyo (N\'EX one-way)',
      defaultDir: 'Narita → Tokyo (N\'EX)',
      fare: 3140,
      approx: false,
      nozomi: false,
      regional: { hokuriku_arch: true }
    }
  };

  const NEX_ROUND_TRIP = {
    id: 'nex_rt',
    label: 'Narita Express round trip (N\'EX)',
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
    { id: 'kansai_hiroshima', name: '5-day Kansai–Hiroshima Area Pass', shortName: 'Kansai–Hiroshima Area Pass', days: 5, price: 17000 },
    { id: 'kansai_wide', name: '5-day Kansai Wide Area Pass', shortName: 'Kansai Wide Area Pass', days: 5, price: 12000 },
    { id: 'hokuriku_arch', name: '7-day Hokuriku Arch Pass', shortName: 'Hokuriku Arch Pass', days: 7, price: 35000 }
  ];

  const PRESETS = {
    golden_7: {
      id: 'golden_7',
      title: 'Golden Route, 7 days',
      sub: 'Tokyo → Kyoto, Osaka → Tokyo',
      days: 7,
      legs: [
        { id: 'tokyo_kyoto', label: 'Tokyo → Kyoto' },
        { id: 'tokyo_osaka', label: 'Osaka → Tokyo' }
      ]
    },
    golden_hiroshima_7: {
      id: 'golden_hiroshima_7',
      title: 'Golden Route + Hiroshima, 7 days',
      sub: 'Tokyo → Kyoto → Hiroshima → Osaka → Tokyo',
      days: 7,
      legs: [
        { id: 'tokyo_kyoto', label: 'Tokyo → Kyoto' },
        { id: 'kyoto_hiroshima', label: 'Kyoto → Hiroshima' },
        { id: 'osaka_hiroshima', label: 'Hiroshima → Osaka' },
        { id: 'tokyo_osaka', label: 'Osaka → Tokyo' }
      ]
    },
    kanazawa_loop_7: {
      id: 'kanazawa_loop_7',
      title: 'Tokyo–Kanazawa–Kyoto loop, 7 days',
      sub: 'Tokyo → Kanazawa → Kyoto → Tokyo',
      days: 7,
      legsTokaido: [
        { id: 'tokyo_kanazawa', label: 'Tokyo → Kanazawa' },
        { id: 'kanazawa_kyoto', label: 'Kanazawa → Kyoto' },
        { id: 'tokyo_kyoto', label: 'Kyoto → Tokyo' }
      ],
      legsKanazawa: [
        { id: 'tokyo_kanazawa', label: 'Tokyo → Kanazawa' },
        { id: 'kanazawa_kyoto', label: 'Kanazawa → Kyoto' },
        { id: 'kanazawa_kyoto', label: 'Kyoto → Kanazawa' },
        { id: 'tokyo_kanazawa', label: 'Kanazawa → Tokyo' }
      ]
    },
    kansai_hiroshima_5: {
      id: 'kansai_hiroshima_5',
      title: 'Kansai + Hiroshima, 5 days',
      sub: 'KIX → Osaka → Hiroshima → Osaka → KIX',
      days: 5,
      legs: [
        { id: 'kix_osaka', label: 'KIX → Osaka (Haruka)' },
        { id: 'osaka_hiroshima', label: 'Osaka → Hiroshima' },
        { id: 'osaka_hiroshima', label: 'Hiroshima → Osaka' },
        { id: 'kix_osaka', label: 'Osaka → KIX (Haruka)' }
      ]
    }
  };

  function formatJpy(amount, isApprox) {
    return (isApprox ? 'about ' : '') + 'JPY ' + Math.round(amount).toLocaleString('en-US');
  }

  function joinLabels(labels) {
    if (labels.length === 0) return '';
    if (labels.length === 1) return labels[0];
    if (labels.length === 2) return labels[0] + ' and ' + labels[1];
    return labels.slice(0, -1).join(', ') + ' and ' + labels[labels.length - 1];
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

  function getPresetLegs(presetId, kanazawaReturn) {
    const p = PRESETS[presetId];
    if (!p) return [];
    if (presetId === 'kanazawa_loop_7') {
      const src = kanazawaReturn === 'kanazawa' ? p.legsKanazawa : p.legsTokaido;
      return src.map(function (item) { return { id: item.id, label: item.label }; });
    }
    return p.legs.map(function (item) { return { id: item.id, label: item.label }; });
  }

  function calculateJrPass(input) {
    const days = NATIONWIDE_TIERS[Number(input.days)] ? Number(input.days) : 7;
    const nexRoundTrip = Boolean(input.nexRoundTrip);
    const presetId = input.presetId || null;
    const kanazawaReturn = input.kanazawaReturn === 'kanazawa' ? 'kanazawa' : 'tokaido';
    const rawLegs = Array.isArray(input.legs) ? input.legs : [];

    // Resolve legs against verified catalog
    const resolvedLegs = [];
    rawLegs.forEach(function (entry) {
      const def = LEGS[entry.id];
      if (!def) return;
      resolvedLegs.push({
        id: def.id,
        label: entry.label || def.defaultDir,
        fare: def.fare,
        approx: Boolean(def.approx),
        nozomi: Boolean(def.nozomi),
        regional: def.regional || {},
        regionalNote: def.regionalNote || ''
      });
    });

    if (nexRoundTrip) {
      resolvedLegs.push({
        id: NEX_ROUND_TRIP.id,
        label: NEX_ROUND_TRIP.label,
        fare: NEX_ROUND_TRIP.fare,
        approx: false,
        nozomi: false,
        regional: days > 7 ? {} : NEX_ROUND_TRIP.regional,
        regionalNote: ''
      });
    }

    const nwTier = NATIONWIDE_TIERS[days];

    if (resolvedLegs.length === 0) {
      return {
        empty: true,
        days: days,
        nwTier: nwTier,
        legs: [],
        verdict: 'Add at least one train leg to compare fares.',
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
      label: 'Individual tickets',
      shortNext: 'individual tickets'
    };

    const nationwideOpt = {
      type: 'nationwide',
      cost: nwTier.online,
      agencyCost: nwTier.agency,
      gap: nwTier.gap,
      days: nwTier.days,
      approx: false,
      label: nwTier.days + '-day Japan Rail Pass (online)',
      shortNext: 'the ' + nwTier.days + '-day Japan Rail Pass online'
    };

    // Evaluate each regional pass; only consider passes that actually save money on covered legs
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
      const candidate = {
        type: 'regional',
        pass: rp,
        cost: totalCost,
        approx: uncoveredApprox,
        coveredLegs: covered,
        uncoveredLegs: uncovered,
        coveredSum: coveredSum,
        uncoveredSum: uncoveredSum,
        label: rp.name + (uncovered.length > 0 ? ' + extra tickets' : ''),
        shortNext: 'the ' + rp.name + (uncovered.length > 0 ? ' plus individual tickets' : '')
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

    let verdictType = 'a';
    let verdict = '';

    if (winner.type === 'individual') {
      verdictType = 'a';
      if (savings === 0) {
        verdict = 'Buy individual tickets for ' + formatJpy(winner.cost, winner.approx) +
          '; this matches the price of ' + runnerUp.shortNext + '.';
      } else {
        verdict = 'Buy individual tickets for ' + formatJpy(winner.cost, winner.approx) +
          ' and save ' + formatJpy(savings, savingsApprox) + ' compared with ' + runnerUp.shortNext + '.';
      }
    } else if (winner.type === 'regional') {
      verdictType = 'b';
      if (winner.uncoveredLegs.length === 0) {
        if (savings === 0) {
          verdict = 'Buy the ' + winner.pass.name + ': ' + formatJpy(winner.cost, winner.approx) +
            '; this matches the price of ' + runnerUp.shortNext + '.';
        } else {
          verdict = 'Buy the ' + winner.pass.name + ': ' + formatJpy(winner.cost, winner.approx) +
            ', saving ' + formatJpy(savings, savingsApprox) + ' compared with ' + runnerUp.shortNext + '.';
        }
      } else {
        const uncoveredNames = joinLabels(collapseLegLabels(winner.uncoveredLegs));
        if (savings === 0) {
          verdict = 'Buy the ' + winner.pass.name + ' plus individual tickets for ' + uncoveredNames +
            ': ' + formatJpy(winner.cost, winner.approx) + ' in all; this matches the price of ' + runnerUp.shortNext + '.';
        } else {
          verdict = 'Buy the ' + winner.pass.name + ' plus individual tickets for ' + uncoveredNames +
            ': ' + formatJpy(winner.cost, winner.approx) + ' in all, saving ' +
            formatJpy(savings, savingsApprox) + ' compared with ' + runnerUp.shortNext + '.';
        }
      }
    } else {
      verdictType = 'c';
      if (savings === 0) {
        verdict = 'Buy the ' + winner.days + '-day Japan Rail Pass online for ' + formatJpy(winner.cost, false) +
          '; this matches the price of ' + runnerUp.shortNext +
          ', before any Nozomi or Mizuho supplements; overseas agencies charge JPY ' +
          winner.gap.toLocaleString('en-US') + ' more.';
      } else {
        verdict = 'Buy the ' + winner.days + '-day Japan Rail Pass online for ' + formatJpy(winner.cost, false) +
          ' and save ' + formatJpy(savings, savingsApprox) + ' compared with ' + runnerUp.shortNext +
          ', before any Nozomi or Mizuho supplements; overseas agencies charge JPY ' +
          winner.gap.toLocaleString('en-US') + ' more.';
      }
    }

    // Triggered Vermilion Warnings (#B3261E ONLY when triggered!)
    const warnings = [];
    if (winner.type === 'nationwide') {
      if (savings < winner.gap) {
        warnings.push('At the agency price of JPY ' + winner.agencyCost.toLocaleString('en-US') + ', this pass is no longer the cheapest option.');
      }
      if (hasNozomi) {
        warnings.push('Nozomi and Mizuho need a supplement ticket, which is not included in this total.');
      }
    }

    // Contextual Route Notes (calm neutral notes, never vermilion)
    const notes = [];
    const regionalInTop2 = bestRegional && (winner.type === 'regional' || runnerUp.type === 'regional');

    if (regionalInTop2 && days > bestRegional.pass.days) {
      notes.push(
        'All trips covered by the ' + bestRegional.pass.days + '-day ' + bestRegional.pass.shortName +
        ' must fit within ' + bestRegional.pass.days + ' consecutive days of your ' + days + '-day trip.'
      );
    }

    if (bestRegional && bestRegional.pass.id === 'hokuriku_arch' && days > 7 && nexRoundTrip) {
      notes.push('Narita Express round trip is excluded from the 7-day Hokuriku Arch Pass on trips longer than 7 days because arrival and departure fall outside one 7-day window.');
    }

    if (bestRegional && bestRegional.pass.id === 'kansai_hiroshima') {
      const hasKyotoHiroshima = bestRegional.coveredLegs.some(function (l) { return l.id === 'kyoto_hiroshima'; });
      if (hasKyotoHiroshima) {
        if (winner.type === 'regional') {
          notes.push('Use local JR trains between Kyoto and Shin-Osaka — covered by the 5-day Kansai–Hiroshima Area Pass.');
        } else if (runnerUp.type === 'regional') {
          notes.push('If using the 5-day Kansai–Hiroshima Area Pass instead: use local JR trains between Kyoto and Shin-Osaka.');
        }
      }
      if (presetId === 'kansai_hiroshima_5' || (bestRegional.coveredLegs.some(function (l) { return l.id === 'osaka_hiroshima'; }) && anyApprox)) {
        notes.push('Miyajima ferry also covered; Haruka fare is approximate.');
      } else if (winner.type === 'regional' && bestRegional.coveredLegs.some(function (l) { return l.id === 'osaka_hiroshima'; })) {
        notes.push('Miyajima ferry is also covered by the 5-day Kansai–Hiroshima Area Pass.');
      }
    }

    if (presetId === 'kanazawa_loop_7') {
      const tokaidoIndTotal = 36490 + (nexRoundTrip ? NEX_ROUND_TRIP.fare : 0);
      const archTotalViaKanazawa = 35000 + (days > 7 && nexRoundTrip ? NEX_ROUND_TRIP.fare : 0);
      const archTotalViaTokaido = 49170 + (days > 7 && nexRoundTrip ? NEX_ROUND_TRIP.fare : 0);
      const archSaveVsTokaido = tokaidoIndTotal - archTotalViaKanazawa;
      if (kanazawaReturn === 'tokaido') {
        notes.push('Return via Kanazawa with the 7-day Hokuriku Arch Pass (JPY ' + archTotalViaKanazawa.toLocaleString('en-US') + ') to save JPY ' + archSaveVsTokaido.toLocaleString('en-US') + ' vs this loop. Hokuriku Arch Pass does not cover the Tokaido Shinkansen between Kyoto and Tokyo; returning via Tokaido with the pass costs JPY ' + archTotalViaTokaido.toLocaleString('en-US') + '.');
      } else {
        notes.push('Return via Kanazawa is covered by the 7-day Hokuriku Arch Pass (JPY 35,000). Hokuriku Arch Pass does not cover the Tokaido Shinkansen between Kyoto and Tokyo; returning via Tokaido costs JPY ' + archTotalViaTokaido.toLocaleString('en-US') + ' with the pass (or JPY ' + tokaidoIndTotal.toLocaleString('en-US') + ' on individual tickets).');
      }
    } else if (anyApprox && !notes.some(function (n) { return n.indexOf('Haruka') !== -1; })) {
      notes.push('Haruka airport express fare is approximate (~JPY 2,500 reserved).');
    }

    // Visual break-even bar data (zero-based common scale)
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
          isWinner: true,
          agencyNote: winner.type === 'nationwide'
            ? 'JPY ' + winner.cost.toLocaleString('en-US') + ' online (JPY ' + winner.agencyCost.toLocaleString('en-US') + ' via agency)'
            : formatJpy(winner.cost, winner.approx)
        },
        {
          type: runnerUp.type,
          label: runnerUp.label,
          cost: runnerUp.cost,
          approx: runnerUp.approx,
          pct: Math.max(2, Math.round((runnerUp.cost / maxCost) * 1000) / 10),
          isWinner: false,
          agencyNote: runnerUp.type === 'nationwide'
            ? 'JPY ' + runnerUp.cost.toLocaleString('en-US') + ' online (JPY ' + runnerUp.agencyCost.toLocaleString('en-US') + ' via agency)'
            : formatJpy(runnerUp.cost, runnerUp.approx)
        }
      ],
      thirdLineParts: nationwideInTop2
        ? null
        : {
          days: nwTier.days,
          online: 'JPY ' + nwTier.online.toLocaleString('en-US'),
          agency: 'JPY ' + nwTier.agency.toLocaleString('en-US')
        },
      thirdLine: nationwideInTop2
        ? ''
        : 'Nationwide pass (' + nwTier.days + ' days): JPY ' + nwTier.online.toLocaleString('en-US') +
          ' online (JPY ' + nwTier.agency.toLocaleString('en-US') + ' via agency)'
    };

    // Breakdown rows for Fare Breakdown Table
    const tableRegionalPass = bestRegional ? bestRegional.pass : null;
    const rows = resolvedLegs.map(function (leg) {
      let regionalCell = 'Not covered';
      if (tableRegionalPass) {
        if (leg.regional && leg.regional[tableRegionalPass.id]) {
          regionalCell = leg.id === 'kyoto_hiroshima' && tableRegionalPass.id === 'kansai_hiroshima'
            ? 'Covered (local JR Kyoto–Shin-Osaka + Sanyo)'
            : 'Covered';
        } else if (leg.id === 'nex_rt' && tableRegionalPass.id === 'hokuriku_arch' && days > 7) {
          regionalCell = 'Pay JPY 5,200 (spans >7 days)';
        } else {
          regionalCell = 'Pay ' + formatJpy(leg.fare, leg.approx);
        }
      } else if (presetId === 'kanazawa_loop_7' && kanazawaReturn === 'tokaido') {
        regionalCell = leg.regional && leg.regional.hokuriku_arch
          ? 'Covered by 7-day Hokuriku Arch'
          : 'Not covered (pay ' + formatJpy(leg.fare, leg.approx) + ')';
      }

      const nationwideCell = leg.nozomi
        ? 'Covered (Hikari/Sakura; Nozomi/Mizuho extra)'
        : 'Covered';

      return {
        label: leg.label,
        fareText: formatJpy(leg.fare, leg.approx),
        regionalCell: regionalCell,
        nationwideCell: nationwideCell
      };
    });

    return {
      empty: false,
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

  // Browser UI Controller
  function initBrowser() {
    if (typeof document === 'undefined') return;

    const state = {
      presetId: 'golden_7',
      days: 7,
      nexRoundTrip: false,
      kanazawaReturn: 'tokaido',
      legs: getPresetLegs('golden_7', 'tokaido')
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
          // Ignore restricted history API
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
        state.legs = getPresetLegs(presetParam, state.kanazawaReturn);
      } else if (presetParam === 'custom') {
        state.presetId = null;
        if (editDetailsEl) editDetailsEl.open = true;
        const dParam = Number(p.get('days'));
        if (NATIONWIDE_TIERS[dParam]) state.days = dParam;
        const legsParam = p.get('legs');
        if (legsParam) {
          const parsed = [];
          legsParam.split(',').forEach(function (id) {
            if (LEGS[id]) parsed.push({ id: id, label: LEGS[id].label });
          });
          if (parsed.length > 0) state.legs = parsed;
        }
      }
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
        emptyLi.textContent = 'No legs added yet.';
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
        title.textContent = item.label || def.defaultDir;
        const fare = document.createElement('span');
        fare.className = 'jr-leg-fare mono';
        fare.textContent = formatJpy(def.fare, def.approx);
        meta.appendChild(title);
        meta.appendChild(fare);

        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'jr-remove-btn';
        rm.setAttribute('aria-label', 'Remove ' + (item.label || def.defaultDir));
        rm.textContent = 'Remove';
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
      // Update preset & return toggle UI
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

      const res = calculateJrPass({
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

      // Triggered Vermilion Warnings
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

      // Contextual calm notes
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

      function appendMono(parent, text) {
        const sp = document.createElement('span');
        sp.className = 'mono';
        sp.textContent = text;
        parent.appendChild(sp);
      }

      // Visual Break-Even Bar (zero-based, 16px height, 0px radius, zero animations)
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
          appendMono(amt, 'JPY ' + Math.round(bar.cost).toLocaleString('en-US'));
          amt.appendChild(document.createTextNode(' online ('));
          appendMono(amt, 'JPY ' + Math.round(res.nwTier.agency).toLocaleString('en-US'));
          amt.appendChild(document.createTextNode(' via agency)'));
        } else {
          if (bar.approx) amt.appendChild(document.createTextNode('about '));
          appendMono(amt, 'JPY ' + Math.round(bar.cost).toLocaleString('en-US'));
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
        p3.appendChild(document.createTextNode('Nationwide pass (' + res.chart.thirdLineParts.days + ' days): '));
        appendMono(p3, res.chart.thirdLineParts.online);
        p3.appendChild(document.createTextNode(' online ('));
        appendMono(p3, res.chart.thirdLineParts.agency);
        p3.appendChild(document.createTextNode(' via agency)'));
        chartEl.appendChild(p3);
      }

      // Breakdown Table
      regHeaderEl.textContent = res.tableRegionalPass
        ? res.tableRegionalPass.name
        : (state.presetId === 'kanazawa_loop_7' ? '7-day Hokuriku Arch Pass' : 'Regional pass');
      nwHeaderEl.textContent = res.nwTier.days + '-day JR Pass';

      res.rows.forEach(function (r) {
        const tr = document.createElement('tr');
        const td1 = document.createElement('td');
        td1.textContent = r.label;
        const td2 = document.createElement('td');
        td2.className = 'mono';
        td2.textContent = r.fareText;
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

      // Totals summary row (body sans font for English prose, .mono strictly for numbers)
      const trTot = document.createElement('tr');
      const t1 = document.createElement('td');
      const strong1 = document.createElement('strong');
      strong1.textContent = 'Total';
      t1.appendChild(strong1);

      const t2 = document.createElement('td');
      const strong2 = document.createElement('strong');
      if (res.individual.approx) {
        strong2.appendChild(document.createTextNode('about '));
      }
      appendMono(strong2, 'JPY ' + Math.round(res.individual.cost).toLocaleString('en-US'));
      t2.appendChild(strong2);

      const t3 = document.createElement('td');
      if (res.regional) {
        if (res.regional.approx) t3.appendChild(document.createTextNode('about '));
        appendMono(t3, 'JPY ' + Math.round(res.regional.cost).toLocaleString('en-US'));
      } else if (state.presetId === 'kanazawa_loop_7') {
        appendMono(t3, 'JPY 49,170');
        t3.appendChild(document.createTextNode(' (via Tokaido) or '));
        appendMono(t3, 'JPY 35,000');
        t3.appendChild(document.createTextNode(' (via Kanazawa)'));
      } else {
        t3.textContent = 'No savings';
      }

      const t4 = document.createElement('td');
      appendMono(t4, 'JPY ' + res.nwTier.online.toLocaleString('en-US'));
      t4.appendChild(document.createTextNode(' online, '));
      appendMono(t4, 'JPY ' + res.nwTier.agency.toLocaleString('en-US'));
      t4.appendChild(document.createTextNode(' agency'));

      trTot.appendChild(t1);
      trTot.appendChild(t2);
      trTot.appendChild(t3);
      trTot.appendChild(t4);
      tbodyEl.appendChild(trTot);

      syncUrl();
    }

    // Wire presets
    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const id = btn.getAttribute('data-jr-preset');
        if (!PRESETS[id]) return;
        state.presetId = id;
        state.days = PRESETS[id].days;
        state.legs = getPresetLegs(id, state.kanazawaReturn);
        renderAll();
      });
    });

    // Wire Kanazawa return toggle
    returnBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mode = btn.getAttribute('data-kanazawa-return');
        state.kanazawaReturn = mode === 'kanazawa' ? 'kanazawa' : 'tokaido';
        if (state.presetId === 'kanazawa_loop_7') {
          state.legs = getPresetLegs('kanazawa_loop_7', state.kanazawaReturn);
        }
        renderAll();
      });
    });

    // Wire Narita Express toggle
    nexCheck.addEventListener('change', function () {
      state.nexRoundTrip = nexCheck.checked;
      renderAll();
    });

    // Wire custom trip days
    dayBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const d = Number(btn.getAttribute('data-jr-days'));
        if (!NATIONWIDE_TIERS[d]) return;
        state.presetId = null;
        state.days = d;
        renderAll();
      });
    });

    // Wire Add leg (use bidirectional LEGS[id].label for custom legs)
    addLegBtn.addEventListener('click', function () {
      const id = addLegSelect.value;
      if (!LEGS[id]) return;
      state.presetId = null;
      state.legs.push({ id: id, label: LEGS[id].label });
      renderAll();
    });

    // Wire Copy link button
    copyBtn.addEventListener('click', function () {
      syncUrl();
      const url = window.location.href;
      const original = 'Copy link to this result';

      function show(msg) {
        copyBtn.textContent = msg;
        setTimeout(function () {
          copyBtn.textContent = original;
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          show('Link copied');
        }).catch(function () {
          show(fallbackCopy(url) ? 'Link copied' : 'Copy from address bar');
        });
      } else {
        show(fallbackCopy(url) ? 'Link copied' : 'Copy from address bar');
      }
    });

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
    LEGS: LEGS,
    NEX_ROUND_TRIP: NEX_ROUND_TRIP,
    NATIONWIDE_TIERS: NATIONWIDE_TIERS,
    REGIONAL_PASSES: REGIONAL_PASSES,
    PRESETS: PRESETS,
    getPresetLegs: getPresetLegs,
    calculateJrPass: calculateJrPass
  };
}));
