// Mirror of inline script in index.html (axe-landing-page pattern).
(function () {
  var getCoupon = document.getElementById('getCoupon');
  var save = document.getElementById('save');
  var visit = document.getElementById('visit');
  var download = document.getElementById('download');
  var closeBtn = document.getElementById('close');
  var coupon = document.getElementById('coupon');
  var notice = document.getElementById('notice');
  if (!getCoupon && !save) return;

  var DEFAULT_LEDGER_API = 'https://test1945.ipauseads.com';
  var saved = false;
  var timer = null;
  try {
    saved = localStorage.getItem('oreo-saved-coupon') === 'true';
  } catch (e) { /* ignore */ }

  function resolveApiBase(params) {
    var fromQuery = (params.get('ipause_api') || '').replace(/\/$/, '');
    if (fromQuery) return fromQuery;
    if (typeof window.IPAUSE_API_BASE === 'string' && window.IPAUSE_API_BASE) {
      return String(window.IPAUSE_API_BASE).replace(/\/$/, '');
    }
    if (/netlify\.app$/i.test(location.hostname)) return location.origin + '/api';
    return DEFAULT_LEDGER_API;
  }

  function notify(message) {
    if (!notice) return;
    notice.textContent = message;
    notice.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(function () {
      notice.hidden = true;
    }, 2400);
  }

  function renderSaved() {
    if (!save) return;
    save.setAttribute('aria-pressed', String(saved));
    var span = save.querySelector('span');
    if (span) span.textContent = saved ? 'Saved' : 'Save for Later';
  }

  function postEngagement(engagementType) {
    var params = new URLSearchParams(window.location.search);
    var scanId = params.get('ipause_scan');
    var qrId = params.get('ipause_qr') || 'Oreo 002';
    var apiBase = resolveApiBase(params);
    var url = String(apiBase).replace(/\/$/, '') + '/qr/conversion';
    var payload = {
      scanId: scanId || undefined,
      qrId: qrId,
      conversionAction: 'Button Click',
      destinationId: 'MEID-OREO-002',
      engagementType: engagementType
    };
    var body = JSON.stringify(payload);

    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body,
      keepalive: true,
      mode: 'cors',
      credentials: 'omit'
    })
      .then(function (res) {
        return res.json().catch(function () { return null; }).then(function (data) {
          if (!res.ok) {
            console.warn('Ledger engagement HTTP', res.status, data);
            notify('Could not sync engagement to ledger');
          } else {
            console.log('Ledger engagement', engagementType, data);
          }
          return data;
        });
      })
      .catch(function (err) {
        console.warn('Ledger engagement failed', err);
        try {
          if (navigator.sendBeacon) {
            navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
          }
        } catch (e) { /* ignore */ }
        notify('Could not sync engagement to ledger');
        return null;
      });
  }

  renderSaved();

  if (getCoupon) {
    getCoupon.addEventListener('click', function () {
      postEngagement('Buy 1 Get 1 Free');
      if (coupon && coupon.showModal) coupon.showModal();
    });
  }
  if (closeBtn && coupon) {
    closeBtn.addEventListener('click', function () {
      coupon.close();
    });
  }
  if (save) {
    save.addEventListener('click', function () {
      saved = !saved;
      try {
        localStorage.setItem('oreo-saved-coupon', String(saved));
      } catch (e) { /* ignore */ }
      renderSaved();
      if (saved) postEngagement('Saved For Later');
      notify(saved ? 'Coupon saved on this device' : 'Coupon removed');
    });
  }
  if (visit) {
    visit.addEventListener('click', function () {
      postEngagement('Visited Brand Website');
    });
  }
  if (download) {
    download.addEventListener('click', function () {
      postEngagement('Buy 1 Get 1 Free');
      var blob = new Blob(
        ['OREO — BUY 1 GET 1 FREE\nDemo only — not redeemable.'],
        { type: 'text/plain' }
      );
      var urlObj = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = urlObj;
      a.download = 'oreo-demo-coupon.txt';
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(urlObj);
      }, 1000);
      if (coupon) coupon.close();
      notify('Demo coupon downloaded');
    });
  }
})();
