/* TabiKit JP — Localized Nov 1, 2026 Japan Tax-Free Refund Calculator (KO / ZH-Hant)
 * Exact math parity with app.js. Zero dependencies. Works offline.
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    root.TabiKitTaxI18n = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FX = {
    ko: { krwPer100Jpy: 920 },
    zh: { twdPer1Jpy: 0.21 }
  };

  function formatYen(n) {
    return '¥' + Math.round(n).toLocaleString('en-US');
  }

  function formatLocalCurrency(lang, yen) {
    if (lang === 'ko') {
      const krw = Math.round((yen / 100) * FX.ko.krwPer100Jpy);
      return '약 ' + krw.toLocaleString('en-US') + '원';
    }
    const twd = Math.round(yen * FX.zh.twdPer1Jpy);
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

  function calculateTaxI18n(input) {
    const lang = input.lang === 'zh' ? 'zh' : 'ko';
    const mode = input.mode === 'excl' ? 'excl' : 'incl';
    const taxRate = Number(input.taxRate) === 0.08 ? 0.08 : 0.10;
    const rawStr = input.amount === null || input.amount === undefined ? '' : String(input.amount).trim();
    const rawAmount = rawStr === '' ? NaN : Number(rawStr);
    const feePct = Math.min(3, Math.max(0, Number.isFinite(Number(input.feePct)) ? Number(input.feePct) : 1.5));

    if (!Number.isFinite(rawAmount) || rawAmount < 0) {
      return {
        valid: false,
        error: lang === 'ko'
          ? '0 이상의 엔화(JPY) 결제 금액을 입력해 주세요.'
          : '請輸入 0 以上的日圓（JPY）消費金額。'
      };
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
    let netText = '';
    let fxNote = '';
    let feeYen = 0;
    let netYen = 0;

    const ratePct = Math.round(taxRate * 100);
    const minIncl = Math.round(5000 * (1 + taxRate));

    if (daysBetween !== null && daysBetween < 0) {
      eligible = false;
      isHazard = true;
      if (lang === 'ko') {
        verdict = '출국일이 구입일보다 이전입니다.';
        reason = '구입일과 일본 출국일을 다시 확인해 주세요. 출국일은 구입일과 같거나 그 이후여야 합니다.';
      } else {
        verdict = '出境日期早於購物日期。';
        reason = '請重新確認購物日與出境日。出境日期必須與購物日相同或在其之後。';
      }
    } else if (exTax < 5000) {
      eligible = false;
      isHazard = true;
      const shortfall = 5000 - exTax;
      if (lang === 'ko') {
        verdict = '면세 대상이 아닙니다. 세전 ¥5,000 이상이어야 합니다.';
        reason = '세전 금액이 ' + formatYen(exTax) + '으로, 1개 매장 1일 최소 기준(¥5,000 / ' + ratePct + '% 세금포함 ' + formatYen(minIncl) + ')보다 ' + formatYen(shortfall) + ' 부족합니다.';
        fxNote = '최소 조건: 1개 매장 1일 세전 ¥5,000 이상, 구입 다음 날부터 90일 이내 출국.';
      } else {
        verdict = '不符合退稅資格。單店當日未稅金額需滿 ¥5,000。';
        reason = '您的未稅小計為 ' + formatYen(exTax) + '，距離單店當日最低門檻（未稅 ¥5,000，' + ratePct + '% 含稅 ' + formatYen(minIncl) + '）尚差 ' + formatYen(shortfall) + '。';
        fxNote = '最低門檻：同店當日未稅滿 ¥5,000，且須於購物翌日起 90 天內出境。';
      }
    } else if (daysBetween !== null && daysBetween > 90) {
      eligible = false;
      isHazard = true;
      if (lang === 'ko') {
        verdict = '구입 후 ' + daysBetween + '일 뒤 출국입니다. 면세 환급 기한은 90일 이내입니다.';
        reason = '2026년 11월 1일 시행 리펀드 방식에서는 구입일 다음 날부터 90일 이내에 일본에서 출국하며 세관 반출 확인을 완료해야 합니다.';
        fxNote = '최소 조건: 1개 매장 1일 세전 ¥5,000 이상, 구입 다음 날부터 90일 이내 출국.';
      } else {
        verdict = '您將於購物後第 ' + daysBetween + ' 天出境。退稅規定期限為 90 天內。';
        reason = '依 2026 年 11 月 1 日施行之事後退稅新制，須於購物翌日起 90 天內攜帶商品出境並完成海關確認。';
        fxNote = '最低門檻：同店當日未稅滿 ¥5,000，且須於購物翌日起 90 天內出境。';
      }
    } else {
      eligible = true;
      isHazard = false;
      feeYen = Math.round(exTax * (feePct / 100));
      netYen = Math.max(0, grossTax - feeYen);
      const grossLocal = formatLocalCurrency(lang, grossTax);
      const netLocal = formatLocalCurrency(lang, netYen);
      const feeLabel = (Math.round(feePct * 10) / 10).toFixed(1);

      if (lang === 'ko') {
        verdict = '수수료 차감 전 최대 ' + formatYen(grossTax) + ' (' + grossLocal + ') 환급 가능';
        reason = '매장 결제 ' + formatYen(taxIncl) + ' (세전 ' + formatYen(exTax) + ', 소비세 ' + ratePct + '%) — 세전 ¥5,000 기준' +
          (daysBetween !== null ? '과 90일 이내 출국 조건(' + daysBetween + '일)을 충족합니다.' : '을 충족합니다.');
        netText = '수수료 ' + feeLabel + '% 적용 시 예상 실수령액: 약 ' + formatYen(netYen) + ' (' + netLocal + ')';
        fxNote = '예상 수수료 ' + formatYen(feeYen) + ' (세전 금액 기준 추정, 실제 수수료는 매장·환급 대행사에 따라 0%–1.55% 등 상이). 100 JPY ≈ 920 KRW 참고 환율.';
      } else {
        verdict = '扣除手續費前最高可退 ' + formatYen(grossTax) + '（' + grossLocal + '）';
        reason = '結帳金額 ' + formatYen(taxIncl) + '（未稅 ' + formatYen(exTax) + '，消費稅 ' + ratePct + '%）符合未稅滿 ¥5,000 門檻' +
          (daysBetween !== null ? '及 90 天內出境規定（' + daysBetween + ' 天）。' : '。');
        netText = '預估扣除 ' + feeLabel + '% 手續費後實拿：約 ' + formatYen(netYen) + '（' + netLocal + '）';
        fxNote = '預估手續費 ' + formatYen(feeYen) + '（以未稅金額估算，實際費率依商店或退稅機構而異，約 0%–1.55%）。1 JPY ≈ 0.21 TWD 參考匯率。';
      }
    }

    return {
      valid: true,
      lang: lang,
      eligible: eligible,
      isHazard: isHazard,
      exTax: exTax,
      grossTax: grossTax,
      taxIncl: taxIncl,
      daysBetween: daysBetween,
      feePct: Math.round(feePct * 10) / 10,
      feeYen: feeYen,
      netYen: netYen,
      verdict: verdict,
      reason: reason,
      netText: netText,
      fxNote: fxNote
    };
  }

  function initBrowser() {
    if (typeof document === 'undefined') return;
    const rootEl = document.getElementById('tax-i18n-app');
    if (!rootEl) return;

    const lang = rootEl.getAttribute('data-lang') === 'zh' ? 'zh' : 'ko';
    const today = new Date();

    const state = {
      mode: 'incl',
      taxRate: 0.10
    };

    const form = document.getElementById('tax-form');
    const amountInput = document.getElementById('tax-amount');
    const purchaseDateInput = document.getElementById('purchase-date');
    const departureDateInput = document.getElementById('departure-date');
    const feeSlider = document.getElementById('fee-slider');
    const feeReadout = document.getElementById('fee-readout');
    const errorEl = document.getElementById('tax-error');
    const copyBtn = document.getElementById('tax-copy-btn');

    purchaseDateInput.value = toIsoDateLocal(today);
    departureDateInput.value = addDaysLocal(today, 7);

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
      p.set('mode', state.mode);
      if (amountInput.value) p.set('amt', amountInput.value);
      p.set('rate', String(state.taxRate));
      if (purchaseDateInput.value) p.set('pdate', purchaseDateInput.value);
      if (departureDateInput.value) p.set('ddate', departureDateInput.value);
      p.set('fee', feeSlider.value);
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
      if (p.get('mode') === 'incl' || p.get('mode') === 'excl') state.mode = p.get('mode');
      if (p.has('amt')) amountInput.value = p.get('amt');
      if (p.get('rate') === '0.08' || p.get('rate') === '0.1' || p.get('rate') === '0.10') {
        state.taxRate = Number(p.get('rate'));
      }
      if (p.get('pdate')) purchaseDateInput.value = p.get('pdate');
      if (p.get('ddate')) departureDateInput.value = p.get('ddate');
      if (p.has('fee')) feeSlider.value = p.get('fee');
    }

    function updateToggles() {
      document.querySelectorAll('[data-tax-mode]').forEach(function (btn) {
        const active = btn.getAttribute('data-tax-mode') === state.mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      document.querySelectorAll('[data-tax-rate]').forEach(function (btn) {
        const active = Number(btn.getAttribute('data-tax-rate')) === state.taxRate;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const amt = Number(amountInput.value);
      document.querySelectorAll('[data-tax-preset]').forEach(function (btn) {
        const active = Number.isFinite(amt) && amt === Number(btn.getAttribute('data-tax-preset'));
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      feeReadout.textContent = Number(feeSlider.value).toFixed(1) + '%';
    }

    function render() {
      updateToggles();
      const res = calculateTaxI18n({
        lang: lang,
        mode: state.mode,
        amount: amountInput.value,
        taxRate: state.taxRate,
        purchaseDate: purchaseDateInput.value,
        departureDate: departureDateInput.value,
        feePct: feeSlider.value
      });

      const banner = document.getElementById('tax-verdict-banner');
      const verdictEl = document.getElementById('tax-verdict-text');
      const netEl = document.getElementById('tax-net-estimate');
      const reasonEl = document.getElementById('tax-reason');
      const fxEl = document.getElementById('tax-fx-note');
      const exEl = document.getElementById('tax-metric-extax');
      const grossEl = document.getElementById('tax-metric-gross');
      const daysEl = document.getElementById('tax-metric-days');

      if (!res.valid) {
        errorEl.textContent = res.error;
        errorEl.hidden = false;
        banner.classList.add('is-hazard');
        verdictEl.textContent = lang === 'ko' ? '금액을 확인해 주세요.' : '請確認消費金額。';
        exEl.textContent = '—';
        grossEl.textContent = '—';
        daysEl.textContent = '—';
        reasonEl.textContent = res.error;
        netEl.hidden = true;
        fxEl.hidden = true;
        return;
      }

      errorEl.hidden = true;
      banner.classList.toggle('is-hazard', res.isHazard);
      verdictEl.textContent = res.verdict;
      exEl.textContent = formatYen(res.exTax);
      grossEl.textContent = formatYen(res.grossTax);
      daysEl.textContent = res.daysBetween !== null
        ? (lang === 'ko' ? res.daysBetween + '일' : res.daysBetween + ' 天')
        : '—';
      reasonEl.textContent = res.reason;

      if (res.eligible) {
        netEl.hidden = false;
        netEl.textContent = res.netText;
      } else {
        netEl.hidden = true;
      }

      if (res.fxNote) {
        fxEl.hidden = false;
        fxEl.textContent = res.fxNote;
      } else {
        fxEl.hidden = true;
      }

      syncUrl();
    }

    document.querySelectorAll('[data-tax-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.getAttribute('data-tax-mode');
        render();
      });
    });

    document.querySelectorAll('[data-tax-rate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.taxRate = Number(btn.getAttribute('data-tax-rate'));
        render();
      });
    });

    document.querySelectorAll('[data-tax-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        amountInput.value = btn.getAttribute('data-tax-preset');
        render();
      });
    });

    form.addEventListener('input', render);
    form.addEventListener('change', render);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      render();
    });

    if (copyBtn) {
      const originalText = copyBtn.textContent;
      const copiedText = lang === 'ko' ? '링크 복사 완료' : '已複製連結';
      const failedText = lang === 'ko' ? '주소창에서 복사해 주세요' : '請從網址列複製';

      function showStatus(msg) {
        copyBtn.textContent = msg;
        setTimeout(function () {
          copyBtn.textContent = originalText;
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
            showStatus(copiedText);
          }).catch(function () {
            showStatus(fallbackCopy(url) ? copiedText : failedText);
          });
        } else {
          showStatus(fallbackCopy(url) ? copiedText : failedText);
        }
      });
    }

    applyUrlState();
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
    FX: FX,
    calculateTaxI18n: calculateTaxI18n
  };
}));
