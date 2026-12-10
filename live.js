/* 라이브 업데이트(스토어 앱 전용, 웹에선 아무 일도 안 함) — 12/10
 * 앱이 켜질 때 manifest(MANIFEST)를 보고, 더 새 웹 묶음이 있으면 받아 두었다가
 * 앱을 다음에 열거나 백그라운드에서 돌아올 때 바꿔 끼운다(@capgo/capacitor-updater, 자체 호스팅·수동 모드).
 * 새 묶음이 10초 안에 notifyAppReady 를 못 부르면(=깨진 업데이트) 플러그인이 알아서 이전 것으로 되돌린다.
 * 이 파일은 앱이 처음 여는 모든 페이지에 넣을 것(band.html·at.html·index.html·pdf.html·kshare.html).
 */
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var U = C.Plugins && C.Plugins.CapacitorUpdater;
  if (!U) return;
  var APP = 'weband';
  var MANIFEST = 'https://today119.github.io/app-live/' + APP + '/' + C.getPlatform() + '.json';
  function vnum(v) { return String(v || '0').split('.').map(function (x) { return ('00000' + (parseInt(x, 10) || 0)).slice(-5); }).join('.'); }
  U.notifyAppReady().catch(function () {});
  if (window.__liveChecked) return; window.__liveChecked = 1;
  (async function () {
    try {
      var mine = await fetch('live-ver.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return { v: '0' }; });
      var m = await fetch(MANIFEST + '?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; });
      if (!m || !m.v || !(m.v > mine.v)) return;                 // 버전은 YYYYMMDDHHmm 문자열이라 문자열 비교로 충분
      var nat = await U.getBuiltinVersion().catch(function () { return {}; });
      if (m.native_min && nat.version && vnum(nat.version) < vnum(m.native_min)) return; // 새 네이티브 기능이 필요한 묶음 → 스토어 업데이트 대기
      var list = await U.list().catch(function () { return { bundles: [] }; });
      var b = (list.bundles || []).find(function (x) { return x.version === m.v && x.status !== 'error'; });
      if (!b) b = await U.download({ url: m.url, version: m.v, checksum: m.sha256 || undefined });
      await U.next({ id: b.id });                                 // 지금 화면은 그대로, 다음에 열 때 새 묶음
    } catch (e) { console.log('[live]', e && e.message); }
  })();
})();
