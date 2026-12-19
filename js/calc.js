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
})();
