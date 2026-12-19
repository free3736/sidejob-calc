/* 부업 정산 계산기 — 계산 로직 (2026-12-19 기준)
 * 출처는 각 카드의 안내 문구와 guides/ 글에 적었다.
 * 모든 계산은 페이지 안에서만 이뤄지고 아무것도 전송하지 않는다. */
(function () {
  'use strict';

  function parseAmount(str) {
    var digits = String(str || '').replace(/[^\d]/g, '');
    return digits ? parseInt(digits, 10) : 0;
  }

  function won(n) {
    if (!isFinite(n)) return '-';
    return Math.round(n).toLocaleString('ko-KR') + '원';
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  // 입력 칸에 1,000 단위 구분을 넣어 준다.
  function bindInput(id, onchange) {
    var el = document.getElementById(id);
    if (!el) return;
    function render() {
      var v = parseAmount(el.value);
      el.value = v ? v.toLocaleString('ko-KR') : '';
      onchange(v);
    }
    el.addEventListener('input', render);
    render();
  }

  // 1) 3.3% 원천징수 ------------------------------------------------------
  bindInput('in-withholding', function (amount) {
    var income = Math.floor(amount * 0.03 / 10) * 10; // 소득세 3%, 10원 미만 버림
    var local = Math.floor(income * 0.1 / 10) * 10;   // 지방소득세 = 소득세의 10%
    setText('wh-income', '-' + won(income));
    setText('wh-local', '-' + won(local));
    setText('wh-net', won(amount - income - local));
  });

  // 2) 크몽 --------------------------------------------------------------
  // 서비스 이용료 구간: 70만 원까지 16.4%, 70만~200만 원 9.4%, 200만 원 초과 4.4%
  function kmongFees(gross) {
    var tiers = [
      { upTo: 700000, rate: 0.164 },
      { upTo: 2000000, rate: 0.094 },
      { upTo: Infinity, rate: 0.044 }
    ];
    var service = 0;
    var prev = 0;
    tiers.forEach(function (t) {
      var part = Math.max(0, Math.min(gross, t.upTo) - prev);
      service += part * t.rate;
      prev = t.upTo;
    });
    service = Math.round(service);
    var pg = Math.round(gross * 0.033);
    var vat = Math.round((service + pg) * 0.1);
    return { service: service, pg: pg, vat: vat, net: gross - service - pg - vat };
  }
  bindInput('in-kmong', function (amount) {
    var f = kmongFees(amount);
    setText('km-service', '-' + won(f.service));
    setText('km-pg', '-' + won(f.pg));
    setText('km-vat', '-' + won(f.vat));
    setText('km-net', won(f.net));
  });

  // 3) 쿠팡 파트너스 ------------------------------------------------------
  bindInput('in-coupang', function (amount) {
    var rev = amount * 0.03;
    var withheld = Math.floor(rev * 0.033 / 10) * 10;
    setText('cp-rev', won(rev));
    setText('cp-approval', amount >= 150000 ? '충족 (' + won(amount) + ')' : won(150000 - amount) + ' 남음');
    setText('cp-min', rev >= 10000 ? '충족' : won(10000 - rev) + ' 부족');
    setText('cp-net', won(rev - withheld));
  });

  // 4) 크티(CTEE) --------------------------------------------------------
  bindInput('in-ctee', function (amount) {
    var platform = Math.round(amount * 0.115);
    var pg = Math.round(amount * 0.0318);
    var vat = Math.round((platform + pg) * 0.1);
    setText('ct-platform', '-' + won(platform));
    setText('ct-pg', '-' + won(pg));
    setText('ct-vat', '-' + won(vat));
    setText('ct-net', won(amount - platform - pg - vat));
  });

  // 5) 미리캔버스 로열티 --------------------------------------------------
  var mcMonth = 0, mcAcc = 0;
  function mcRender() {
    var total = mcMonth + mcAcc;
    var THRESHOLD = 100000;
    var left = Math.max(0, THRESHOLD - total);
    setText('mc-total', won(total));
    setText('mc-left', left > 0 ? won(left) : '0원 (지급 요건 충족)');
    var bar = document.getElementById('mc-bar');
    if (bar) bar.style.width = Math.min(100, (total / THRESHOLD) * 100).toFixed(1) + '%';
    setText('mc-status', total >= THRESHOLD ? '다음 달 25일 지급 대상' : '아직 대기');
  }
  bindInput('in-mc-month', function (v) { mcMonth = v; mcRender(); });
  bindInput('in-mc-acc', function (v) { mcAcc = v; mcRender(); });

  // 탭 전환 --------------------------------------------------------------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function activate(tab) {
    tabs.forEach(function (t) {
      var selected = t === tab;
      t.setAttribute('aria-selected', selected ? 'true' : 'false');
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
  }
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { activate(tab); });
    tab.addEventListener('keydown', function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        activate(next);
      }
    });
  });

  // 소수 입력(운행시간 등)을 받는 입력 칸 -------------------------------------------------
  function parseDecimal(str) {
    var cleaned = String(str || '').replace(/,/g, '').replace(/[^\d.]/g, '');
    var n = parseFloat(cleaned);
    return isFinite(n) ? n : 0;
  }

  function bindDecimalInput(id, onchange) {
    var el = document.getElementById(id);
    if (!el) return;
    function render() { onchange(parseDecimal(el.value)); }
    el.addEventListener('input', render);
    el.addEventListener('blur', function () {
      var v = parseDecimal(el.value);
      el.value = v ? v.toLocaleString('ko-KR', { maximumFractionDigits: 1 }) : '';
      render();
    });
    render();
  }

  // 원천징수: 소득세(incomeRate)와 그 10%인 지방소득세. 각각 10원 미만 버림.
  function withholding(amount, incomeRate) {
    var income = Math.floor(amount * incomeRate / 10) * 10;
    var local = Math.floor(income * 0.1 / 10) * 10;
    return { income: income, local: local, total: income + local };
  }

  // 6) 배달 시급·순수익 계산기 (delivery-hourly-calc.html) ------------------------------
  // 기준(2026-12-19 확인): 필요경비 공제율 19.8% → 월 보수액 = 수입 × 80.2%,
  // 산재보험 1.76%의 1/2, 고용보험 1.6%의 1/2(월 보수액 80만 원 미만 0원,
  // 80만~133만 원 미만은 기준보수 133만 원 → 10,640원).
  var dh = { count: 0, fee: 0, hours: 0, fuel: 0, other: 0, rate: 0.03 };
  function deliveryRender() {
    var gross = dh.count * dh.fee;
    var pay = gross * 0.802; // 월 보수액
    // 선택값은 지방소득세를 포함한 합계 세율(3.3% / 2.2%) → 소득세율(3% / 2%)로 환산
    var incomeRate = dh.rate === 0.022 ? 0.02 : 0.03;
    var wh = withholding(gross, incomeRate);
    var accident = Math.floor(pay * 0.0176 / 2);
    var employ = pay < 800000 ? 0 : Math.floor(Math.max(pay, 1330000) * 0.016 / 2);
    var net = gross - wh.total - accident - employ;
    var cost = dh.fuel + dh.other;
    var take = net - cost;
    setText('dh-gross', won(gross));
    setText('dh-wh-label', '원천징수 (' + (incomeRate === 0.02 ? '2.2%' : '3.3%') + ')');
    setText('dh-wh', '-' + won(wh.total));
    setText('dh-acc', '-' + won(accident));
    setText('dh-emp', '-' + won(employ));
    setText('dh-net', won(net));
    setText('dh-cost', '-' + won(cost));
    setText('dh-take', won(take));
    setText('dh-hourly', dh.hours > 0 ? won(take / dh.hours) + ' / 시간' : '-');
    setText('dh-gross-hourly', dh.hours > 0 ? won(gross / dh.hours) + ' / 시간' : '-');
    setText('dh-per', dh.count > 0 ? won(take / dh.count) + ' / 건' : '-');
  }
  var dhRate = document.getElementById('dh-rate');
  if (dhRate) {
    dh.rate = parseFloat(dhRate.value) || 0.03;
    dhRate.addEventListener('change', function () {
      dh.rate = parseFloat(dhRate.value) || 0.03;
      deliveryRender();
    });
  }
  bindInput('dh-count', function (v) { dh.count = v; deliveryRender(); });
  bindInput('dh-fee', function (v) { dh.fee = v; deliveryRender(); });
  bindDecimalInput('dh-hours', function (v) { dh.hours = v; deliveryRender(); });
  bindInput('dh-fuel', function (v) { dh.fuel = v; deliveryRender(); });
  bindInput('dh-other', function (v) { dh.other = v; deliveryRender(); });

  // 7) 2026년 3.3% vs 2027년 2.2% 비교 계산기 (tax-2027-compare.html) -------------------
  var TAX_BRACKETS = [
    { upTo: 14000000, rate: 0.06, cut: 0 },
    { upTo: 50000000, rate: 0.15, cut: 1260000 },
    { upTo: 88000000, rate: 0.24, cut: 5760000 },
    { upTo: 150000000, rate: 0.35, cut: 15440000 },
    { upTo: 300000000, rate: 0.38, cut: 19940000 },
    { upTo: 500000000, rate: 0.40, cut: 25940000 },
    { upTo: 1000000000, rate: 0.42, cut: 35940000 },
    { upTo: Infinity, rate: 0.45, cut: 65940000 }
  ];
  function incomeTaxOf(base) {
    if (base <= 0) return 0;
    for (var i = 0; i < TAX_BRACKETS.length; i++) {
      var b = TAX_BRACKETS[i];
      if (base <= b.upTo) return Math.floor(Math.max(0, base * b.rate - b.cut) / 10) * 10;
    }
    return 0;
  }
  function refundText(v) {
    if (v > 0) return '환급 ' + won(v);
    if (v < 0) return '추가 납부 ' + won(-v);
    return '0원 (환급·추가 납부 없음)';
  }
  var tx = { pay: 0, year: 0, expRate: 0.794, deduct: 0, credit: 0 };
  function taxRender() {
    // ① 1회 지급액 비교
    var a26 = withholding(tx.pay, 0.03);
    var a27 = withholding(tx.pay, 0.02);
    setText('tx26-inc', '-' + won(a26.income));
    setText('tx26-loc', '-' + won(a26.local));
    setText('tx26-net', won(tx.pay - a26.total));
    setText('tx27-inc', '-' + won(a27.income));
    setText('tx27-loc', '-' + won(a27.local));
    setText('tx27-net', won(tx.pay - a27.total));
    var payDiff = a26.total - a27.total;
    setText('tx-diff', payDiff > 0 ? '+' + won(payDiff) : '0원');

    // ② 연간 수입 기준 원천징수·5월 환급 비교
    var expense = Math.floor(tx.year * tx.expRate);
    var business = Math.max(0, tx.year - expense);
    var base = Math.max(0, business - tx.deduct);
    var tax = incomeTaxOf(base);
    var decided = Math.max(0, tax - tx.credit);
    var localTax = Math.floor(decided * 0.1 / 10) * 10;
    var totalTax = decided + localTax;
    var b26 = withholding(tx.year, 0.03);
    var b27 = withholding(tx.year, 0.02);
    var refund26 = b26.total - totalTax;
    var refund27 = b27.total - totalTax;
    var diff = b26.total - b27.total;
    setText('tx-expense', won(expense));
    setText('tx-business', won(business));
    setText('tx-base', won(base));
    setText('tx-tax', won(decided));
    setText('tx-localtax', won(localTax));
    setText('tx-totaltax', won(totalTax));
    setText('tx26-pre', '-' + won(b26.total));
    setText('tx27-pre', '-' + won(b27.total));
    setText('tx26-refund', refundText(refund26));
    setText('tx27-refund', refundText(refund27));
    setText('tx26-annualnet', won(tx.year - b26.total));
    setText('tx27-annualnet', won(tx.year - b27.total));
    if (diff > 0) {
      setText('tx-summary', '2027년 지급분은 미리 떼는 세금이 ' + won(diff) + ' 적어 연간 통장 입금이 그만큼 늘지만, 5월 환급은 그만큼 줄어듭니다(또는 추가 납부가 늘어납니다). 최종 세금은 두 해 모두 ' + won(totalTax) + '으로 같습니다.');
    } else {
      setText('tx-summary', '두 해 모두 원천징수가 0원입니다. 최종 세금은 ' + won(totalTax) + '입니다.');
    }
  }
  var txRate = document.getElementById('tx-rate');
  if (txRate) {
    tx.expRate = parseFloat(txRate.value) || 0.794;
    txRate.addEventListener('change', function () {
      tx.expRate = parseFloat(txRate.value) || 0.794;
      taxRender();
    });
  }
  bindInput('tx-pay', function (v) { tx.pay = v; taxRender(); });
  bindInput('tx-year', function (v) { tx.year = v; taxRender(); });
  bindInput('tx-deduct', function (v) { tx.deduct = v; taxRender(); });
  bindInput('tx-credit', function (v) { tx.credit = v; taxRender(); });
})();
