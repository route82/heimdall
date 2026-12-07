/* 판테온 v2 윗부분 — React 없는 정적 페이지용(GitHub Pages 등). PantheonTop.tsx 와 같은 화면을 그린다.
   쓰는 법:
     <html data-sys="heimdall">
     <link rel="stylesheet" href="pantheon-tokens-v2.css">
     <div class="pt-app pt-v2">
       <div id="pantheon-top"
            data-desc="회의를 녹음하고 회의록과 할 일을 만들어 각 시스템에 넘겨요."
            data-nums='[[2,"오늘 남은 미팅"],[1,"확정 기다림"],[2,"내 액션"]]'
            data-initials="현우"
            data-logos="./pantheon/logos/"></div>
       <aside class="pt-sidebar">…</aside>
       <main class="pt-canvas">…</main>
     </div>
     <script src="pantheon-top.js"></script>
     <script>PantheonTop.onLogout = async () => { await supabase.auth.signOut(); location.replace("./login.html"); };</script>
   숫자는 나중에 PantheonTop.setNums([[3,"…"],…]) 로 바꿀 수 있다. 시스템 표(SYSTEMS)는 PantheonTop.tsx 와 똑같이 유지한다. */
(function () {
  var HOME = "https://huginn-web-three.vercel.app";
  var GO = function (k) { return HOME + "/go/" + k; };
  var SYSTEMS = [
    ["huginn", "후긴", HOME], ["heimdall", "헤임달", GO("heimdall")], ["norn", "노른", GO("norn")],
    ["gefjon", "게피온", GO("gefjon")], ["frigg", "프리그", "https://almighty-hr.vercel.app"],
    ["gungnir", "궁니르", GO("gungnir")], ["yggdrasil", "이그드라실", GO("yggdrasil")],
    ["bragi", "브라기", GO("bragi"), true], ["sindri", "신드리", GO("sindri")],
    ["kvasir", "크바시르", GO("kvasir")], ["ratatoskr", "라타토스크", GO("ratatoskr")], ["mimir", "미미르", GO("mimir")]
  ];
  var root = document.getElementById("pantheon-top");
  if (!root) return;
  var sys = document.documentElement.getAttribute("data-sys") || "";
  var logos = root.getAttribute("data-logos") || "/pantheon/logos/";
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var me = SYSTEMS.filter(function (s) { return s[0] === sys; })[0];
  var name = me ? me[1] : "";
  var sw = '<nav class="pt-switch" aria-label="시스템 바꾸기">' + SYSTEMS.filter(function (s) { return !s[3] || s[0] === sys; }).map(function (s) {
    return '<a href="' + s[2] + '" title="' + s[1] + '"' + (s[0] === sys ? ' aria-current="page"' : "") + '><img src="' + logos + s[0] + '.webp" alt="' + s[1] + '"></a>';
  }).join("") + "</nav>";
  var ini = root.getAttribute("data-initials") || "";
  var acct = ini ? '<div class="pt-acct"><button type="button" class="pt-avatar" aria-haspopup="menu" aria-expanded="false">' + esc(ini) + '</button><div class="pt-acct-menu" role="menu" hidden><button type="button" role="menuitem">로그아웃</button></div></div>' : "";
  var nums = [];
  try { nums = JSON.parse(root.getAttribute("data-nums") || "[]"); } catch (e) { nums = []; }
  var numsHtml = function (n) { return n.length ? '<div class="pt-nums">' + n.slice(0, 3).map(function (x) { return "<div><strong>" + esc(x[0]) + "</strong>" + esc(x[1]) + "</div>"; }).join("") + "</div>" : ""; };

  var html =
    '<header class="pt-topbar"><a class="pt-home-brand" href="' + HOME + '/home"><img src="' + logos + 'pantheon.webp" alt="">판테온</a>' + sw + '<div class="pt-top-right">' + acct + "</div></header>" +
    '<div class="pt-mini" aria-hidden="true"><div class="pt-mini-in"><a class="pt-home-link" href="' + HOME + '/home" tabindex="-1">‹ 판테온</a><img class="pt-mini-logo" src="' + logos + sys + '.webp" alt=""><b class="pt-mini-name">' + esc(name) + "</b>" + sw + '<div class="pt-top-right" style="margin-left:auto">' + acct + "</div></div></div>" +
    '<section class="pt-head"><div><h1>' + esc(name) + (root.hasAttribute("data-secure") ? '<span class="pt-lock">보안</span>' : "") + "</h1><p>" + esc(root.getAttribute("data-desc") || "") + '</p></div><div class="pt-nums-wrap"><img class="pt-head-logo" src="' + logos + sys + '.webp" alt="">' + numsHtml(nums) + "</div></section>";
  // 자리표시 div 를 윗줄·스크롤 줄·색 머리 세 덩어리로 바꾼다(.pt-v2 격자의 직속 자식이어야 한다)
  var tmp = document.createElement("div");
  tmp.innerHTML = html;
  var parent = root.parentNode;
  while (tmp.firstChild) parent.insertBefore(tmp.firstChild, root);
  parent.removeChild(root);

  var api = window.PantheonTop = {
    onLogout: null,
    setNums: function (n) { var w = document.querySelector(".pt-head .pt-nums-wrap"); if (!w) return; var old = w.querySelector(".pt-nums"); if (old) old.remove(); w.insertAdjacentHTML("beforeend", numsHtml(n || [])); }
  };

  // 이름 동그라미 → 로그아웃 메뉴
  document.querySelectorAll(".pt-acct").forEach(function (box) {
    var btn = box.querySelector(".pt-avatar"), menu = box.querySelector(".pt-acct-menu"), out = menu.querySelector("button");
    var close = function () { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
    btn.addEventListener("click", function () { var o = menu.hidden; menu.hidden = !o; btn.setAttribute("aria-expanded", String(o)); });
    document.addEventListener("mousedown", function (e) { if (!box.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    out.addEventListener("click", function () {
      out.disabled = true; out.textContent = "로그아웃 중…";
      // onLogout 을 안 붙였으면 아무 데도 보내지 않는다(로그인이 그대로 남은 채 화면만 바뀌는 일을 막음)
      if (!api.onLogout) { console.error("PantheonTop.onLogout 을 설정해 주세요(예: supabase.auth.signOut 후 로그인 화면으로)."); out.disabled = false; out.textContent = "로그아웃"; return; }
      // 실패하면 버튼을 되살려 다시 누를 수 있게 한다
      Promise.resolve().then(api.onLogout).catch(function (err) { console.error("로그아웃 실패", err); out.disabled = false; out.textContent = "로그아웃"; });
    });
  });

  // 스크롤 줄: 색 머리가 화면 밖으로 나가면 내려온다
  var head = document.querySelector(".pt-head"), mini = document.querySelector(".pt-mini");
  if (mini) mini.querySelectorAll("a,button").forEach(function (a) { a.tabIndex = -1; }); // 숨은 줄은 Tab으로 못 가게
  if (head && mini && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      var shown = !e[0].isIntersecting;
      mini.classList.toggle("is-shown", shown);
      mini.setAttribute("aria-hidden", String(!shown));
      if (!shown) mini.querySelectorAll(".pt-acct-menu").forEach(function (m) { m.hidden = true; m.previousElementSibling.setAttribute("aria-expanded", "false"); });
      mini.querySelectorAll("a,button").forEach(function (a) { a.tabIndex = shown ? 0 : -1; });
    }, { rootMargin: "-40px 0px 0px 0px" }).observe(head);
  }
})();
