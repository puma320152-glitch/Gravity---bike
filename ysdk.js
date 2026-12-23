// Yandex Games SDK v2 wrapper. On GitHub Pages this stays a no-op and never loads the SDK.
(function (global) {
  'use strict';
  var PROGRESS = 'progress';
  var AD_GAP = 60000;
  var sdk = null;
  var player = null;
  var initP = null;
  var readySent = false;
  var playing = false;
  var adOpen = false;
  var lastAd = 0;
  var lastCloud = '';

  function hostEnds(host, suffix) {
    host = String(host || '').toLowerCase();
    return host === suffix || host.slice(-(suffix.length + 1)) === '.' + suffix;
  }
  function onYandex() {
    var host = '';
    try { host = location.hostname; } catch (e) {}
    if (hostEnds(host, 'yandex.ru') || hostEnds(host, 'yandex.net') || hostEnds(host, 'playhop.com')) return true;
    try {
      if (new URLSearchParams(location.search).get('yandex') === '1') return true;
    } catch (e) {}
    try {
      if (global.parent && global.parent !== global) {
        var ref = document.referrer || '';
        if (/yandex\.(ru|net)|playhop\.com/i.test(ref)) return true;
        var origins = location.ancestorOrigins;
        if (origins) {
          for (var i = 0; i < origins.length; i++) {
            if (/yandex\.(ru|net)|playhop\.com/i.test(origins[i])) return true;
          }
        }
      }
    } catch (e) {}
    return false;
  }
  var live = onYandex();

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { s.remove(); reject(new Error(src)); };
      document.head.appendChild(s);
    });
  }
  function attach(api) {
    sdk = api || null;
    if (!api || typeof api.getPlayer !== 'function') return Promise.resolve(api || null);
    return api.getPlayer({ scopes: false }).then(function (p) {
      player = p || null;
      return api;
    }).catch(function () { player = null; return api; });
  }
  function boot() {
    if (!live) return Promise.resolve(null);
    var start;
    if (global.YaGames && typeof global.YaGames.init === 'function') start = Promise.resolve(global.YaGames.init());
    else start = loadScript('/sdk.js').catch(function () {
      return loadScript('https://yandex.ru/games/sdk/v2');
    }).then(function () {
      if (!global.YaGames || typeof global.YaGames.init !== 'function') throw new Error('YaGames');
      return global.YaGames.init();
    });
    return start.then(attach).catch(function (e) {
      console.warn('Yandex SDK', e);
      return null;
    });
  }
  function init() {
    if (!live) return Promise.resolve(null);
    if (!initP) {
      initP = boot().then(function (api) {
        sdk = api || sdk;
        return mergeCloud();
      }).then(function () { return sdk; });
    }
    return initP;
  }
  function ready() {
    if (readySent) return;
    readySent = true;
    if (!live) return;
    init().then(function (api) {
      try { api && api.features && api.features.LoadingAPI && api.features.LoadingAPI.ready(); } catch (e) {}
    }).catch(function () {});
  }
  function gameplayStart() {
    if (playing) return;
    playing = true;
    if (!live) return;
    init().then(function (api) {
      try { api && api.features && api.features.GameplayAPI && api.features.GameplayAPI.start(); } catch (e) {}
    }).catch(function () {});
  }
  function gameplayStop() {
    if (!playing) return;
    playing = false;
    if (!live) return;
    init().then(function (api) {
      try { api && api.features && api.features.GameplayAPI && api.features.GameplayAPI.stop(); } catch (e) {}
    }).catch(function () {});
  }
  function riding() {
    try { return typeof global.tcRideLive === 'function' && global.tcRideLive(); } catch (e) { return false; }
  }
  function hold() { try { if (typeof global.tcHoldForAd === 'function') global.tcHoldForAd(); } catch (e) {} }
  function release() { try { if (typeof global.tcReleaseAd === 'function') global.tcReleaseAd(); } catch (e) {} }
  function showFullscreenAd() {
    if (!live || playing || adOpen || riding()) return Promise.resolve(false);
    if (Date.now() - lastAd < AD_GAP) return Promise.resolve(false);
    return init().then(function (api) {
      return new Promise(function (resolve) {
        if (!api || !api.adv || typeof api.adv.showFullscreenAdv !== 'function') { resolve(false); return; }
        var settled = false;
        function done(shown) { if (settled) return; settled = true; adOpen = false; resolve(!!shown); }
        try {
          adOpen = true;
          api.adv.showFullscreenAdv({ callbacks: {
            onOpen: function () { lastAd = Date.now(); hold(); },
            onClose: function (wasShown) { release(); done(wasShown); },
            onError: function () { release(); done(false); }
          } });
        } catch (e) { adOpen = false; resolve(false); }
      });
    }).catch(function () { adOpen = false; return false; });
  }
  function showRewardedAd(onReward) {
    if (!live || riding()) return Promise.resolve(false);
    return init().then(function (api) {
      return new Promise(function (resolve) {
        if (!api || !api.adv || typeof api.adv.showRewardedVideo !== 'function') { resolve(false); return; }
        var rewarded = false;
        var settled = false;
        function done(ok) { if (settled) return; settled = true; resolve(!!ok); }
        try {
          api.adv.showRewardedVideo({ callbacks: {
            onOpen: function () { hold(); },
            onRewarded: function () {
              rewarded = true;
              try { if (typeof onReward === 'function') onReward(); } catch (e) {}
            },
            onClose: function () { release(); done(rewarded); },
            onError: function () { release(); done(false); }
          } });
        } catch (e) { resolve(false); }
      });
    }).catch(function () { return false; });
  }
  function progressKey(k) {
    return /^(gdq:coins|gdq:streak|gdq:day:|gdv6:|gdv7:|gdv8:|gdf:stars:|gdf:tricks:|gdf:class|gravity-(top|dist|set)|tc:career|tc:parts:|tilt:setup|tc:gear:|tc:suit:|tc:left:|tc:help:|tc:calm:|gravity-sound-)/.test(k)
      && k !== 'gdv6:unlockAll' && k !== 'tc:purchase:126';
  }
  function snapshot() {
    var data = {};
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && progressKey(k)) data[k] = localStorage.getItem(k);
      }
    } catch (e) {}
    return data;
  }
  function num(raw) {
    try { var parsed = JSON.parse(raw); if (typeof parsed === 'number') return parsed; } catch (e) {}
    return Number(raw);
  }
  function asObject(raw) {
    try { var v = JSON.parse(raw); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch (e) { return null; }
  }
  function unionObjects(a, b) {
    var out = {};
    var key;
    for (key in a) out[key] = a[key];
    for (key in b) {
      if (out[key] == null || out[key] === false || out[key] === 0) out[key] = b[key];
      else if (typeof out[key] === 'number' && typeof b[key] === 'number') out[key] = Math.max(out[key], b[key]);
      else if (out[key] && b[key] && typeof out[key] === 'object' && typeof b[key] === 'object') out[key] = unionObjects(out[key], b[key]);
    }
    return out;
  }
  function better(key, local, cloud) {
    if (local == null) return cloud;
    if (cloud == null) return local;
    if (key === 'gdq:coins' || key.indexOf('gravity-dist') === 0 || key.indexOf('gdf:stars:') === 0 || key.indexOf('gdf:tricks:') === 0) {
      var na = num(local), nb = num(cloud);
      if (Number.isFinite(na) && Number.isFinite(nb)) return JSON.stringify(Math.max(na, nb));
    }
    if (key.indexOf('gravity-top') === 0) {
      var ta = Number(local), tb = Number(cloud);
      if (ta > 0 && tb > 0) return String(Math.min(ta, tb));
      return ta > 0 ? local : cloud;
    }
    var oa = asObject(local), ob = asObject(cloud);
    if (oa && ob) return JSON.stringify(unionObjects(oa, ob));
    return local;
  }
  function merge(local, cloud) {
    var out = {};
    var keys = {};
    var k;
    for (k in local) keys[k] = 1;
    for (k in cloud) if (progressKey(k)) keys[k] = 1;
    for (k in keys) out[k] = better(k, local[k], cloud[k]);
    return out;
  }
  function applyMerged(merged, local) {
    var changed = false;
    var k;
    for (k in merged) {
      if (local[k] !== merged[k] && merged[k] != null) {
        try { localStorage.setItem(k, merged[k]); changed = true; } catch (e) {}
      }
    }
    return changed;
  }
  function mergeCloud() {
    if (!live || !player || typeof player.getData !== 'function') return Promise.resolve(false);
    return player.getData([PROGRESS]).then(function (data) {
      var cloud = data && data[PROGRESS];
      if (!cloud || typeof cloud !== 'object') return false;
      var local = snapshot();
      var merged = merge(local, cloud);
      var changed = applyMerged(merged, local);
      var flag = 'tc-cloud-applied';
      try {
        if (changed && !sessionStorage.getItem(flag)) {
          sessionStorage.setItem(flag, '1');
          if (typeof global.tcRideLive !== 'function' || !global.tcRideLive()) location.reload();
        }
      } catch (e) {}
      return changed;
    }).catch(function () { return false; });
  }
  function saveData(data) {
    if (!live) return Promise.resolve(false);
    var payload = data && typeof data === 'object' ? data : snapshot();
    var packed = '';
    try { packed = JSON.stringify(payload); } catch (e) { return Promise.resolve(false); }
    if (packed === lastCloud) return Promise.resolve(true);
    return init().then(function () {
      if (!player || typeof player.setData !== 'function') return false;
      var body = {};
      body[PROGRESS] = payload;
      return player.setData(body, true).then(function () { lastCloud = packed; return true; });
    }).catch(function () { return false; });
  }
  function loadData() {
    if (!live) return Promise.resolve(null);
    return init().then(function () {
      if (!player || typeof player.getData !== 'function') return null;
      return player.getData([PROGRESS]).then(function (data) { return data && data[PROGRESS] || null; });
    }).catch(function () { return null; });
  }
  function setLeaderboardScore(score) {
    if (!live || !Number.isFinite(+score)) return Promise.resolve(false);
    var value = Math.max(0, Math.floor(+score));
    return init().then(function (api) {
      if (!api) return false;
      if (api.leaderboards && typeof api.leaderboards.setScore === 'function') {
        return api.leaderboards.setScore('tiltcrest', value).then(function () { return true; });
      }
      if (typeof api.getLeaderboards === 'function') {
        return api.getLeaderboards().then(function (lb) {
          if (!lb || typeof lb.setLeaderboardScore !== 'function') return false;
          return lb.setLeaderboardScore('tiltcrest', value).then(function () { return true; });
        });
      }
      return false;
    }).catch(function () { return false; });
  }
  function flush() { return saveData(snapshot()); }

  global.tcYandex = {
    live: live,
    init: init,
    ready: ready,
    gameplayStart: gameplayStart,
    gameplayStop: gameplayStop,
    showFullscreenAd: showFullscreenAd,
    showRewardedAd: showRewardedAd,
    saveData: saveData,
    loadData: loadData,
    setLeaderboardScore: setLeaderboardScore,
    snapshot: snapshot,
    flush: flush,
    state: function () { return { live: live, readySent: readySent, playing: playing, adOpen: adOpen }; }
  };
  if (live) init();
})(window);
