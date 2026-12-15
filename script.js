/* ============================================================
   script.js - "오늘 뭐 시키지?" 공통 기능 + 페이지별 초기화
   데이터(MENUS 등)는 menus.js 에 있고, 이 파일보다 먼저 로드된다.
   구성: 1) 유틸  2) localStorage  3) 카드 렌더링  4) 공통 이벤트
         5) 홈  6) 추천  7) 메뉴·룰렛
   ============================================================ */

/* ---------- 1) 유틸 ---------- */
const $ = (sel) => document.querySelector(sel);
const won = (n) => n.toLocaleString("ko-KR") + "원";
const findMenu = (id) => MENUS.find((m) => m.id === id);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 배열을 무작위로 섞은 새 배열 반환 (Fisher-Yates)
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 잠깐 떴다 사라지는 안내 메시지
let toastTimer;
function toast(msg) {
  let el = $(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.append(el); }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2200);
}

// 칩(체크박스/라디오) HTML 생성
function chipsHTML(name, items, type) {
  return items.map(([v, l], i) =>
    `<label class="chip"><input type="${type}" name="${name}" value="${v}"${type === "radio" && i === 0 ? " checked" : ""}><span>${l}</span></label>`).join("");
}

/* ---------- 2) localStorage (서버 없이 브라우저에 저장) ---------- */
// 저장소를 쓸 수 없는 환경(시크릿 모드 등)에서도 페이지가 깨지지 않도록 try/catch 처리
const KEY = { history: "baedal.history", favs: "baedal.favorites", exclude: "baedal.excludeRecent", favSort: "baedal.favSort" };
function load(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 저장 실패는 무시 */ }
}
const getHistory = () => load(KEY.history, []);          // [{id, at}]
const getFavs = () => load(KEY.favs, []);                // [id, ...]
const recentIds = (n = 5) => getHistory().slice(-n).map((h) => h.id);
const changed = () => document.dispatchEvent(new Event("state-changed")); // 화면 갱신 신호

function toggleFav(id) {
  const favs = getFavs();
  const next = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
  save(KEY.favs, next);
  changed();
}
function pickMenu(id) {
  const h = [...getHistory(), { id, at: Date.now() }].slice(-30); // 최근 30개만 보관
  save(KEY.history, h);
  toast(`${findMenu(id).name} 기록했어요! 맛있게 드세요`);
  changed();
}


/* ---------- 2-1) 배달 시간 실시간 추정 ----------
   배달앱은 실시간 배달 시간 데이터를 공개하지 않으므로 '추정 모델'을 쓴다.
   표시 시간 = 평소 기준 시간(menus.js) × 시간대 혼잡 계수 × 날씨 계수
   - 시간대 계수: 점심(12:30)·저녁(19:00)·야식(22:30) 피크를 정규분포 모양으로 가정한 값
   - 날씨 계수  : Open-Meteo 무료 API(서울)의 현재 강수·날씨 코드를 반영
   ※ 계수 크기(+25%, +35% 등)는 실측이 아니라 가정값이다. */
const LIVE = { timeF: 1, weatherF: 1, factor: 1, weatherText: "날씨 확인 중…", updated: new Date() };
const gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
function timeFactor(d) {
  const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
  return 1 + 0.25 * gauss(h, 12.4, 0.9) + 0.35 * gauss(h, 19.0, 1.3) + 0.12 * gauss(h, 22.5, 1.0);
}
function weatherFrom(code, precip) {
  const snow = [71, 73, 75, 77, 85, 86].includes(code);
  const rain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code) || precip > 0;
  if (snow) return { f: 1.3, text: "눈이 오고 있어요" };
  if (rain && precip >= 2.5) return { f: 1.3, text: "비가 많이 와요" };
  if (rain) return { f: 1.15, text: "비가 오고 있어요" };
  return { f: 1, text: "날씨는 배달에 영향 없음" };
}
async function fetchWeather() {
  try {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.978&current=precipitation,weather_code";
    const res = await fetch(url);
    const cur = (await res.json()).current;
    const w = weatherFrom(cur.weather_code, cur.precipitation);
    LIVE.weatherF = w.f; LIVE.weatherText = w.text;
  } catch { LIVE.weatherF = 1; LIVE.weatherText = "날씨를 불러오지 못해 시간대만 반영했어요"; }
  updateLive();
}
const liveMin = (m) => Math.round(m.minutes * LIVE.factor);
function peakLabel(d) {
  if (LIVE.timeF < 1.08) return "한가한 시간대";
  const h = d.getHours();
  return h < 16 ? "점심 피크 시간대" : h < 21 ? "저녁 피크 시간대" : "야식 피크 시간대";
}
const pad = (n) => String(n).padStart(2, "0");
// 하루 혼잡도 곡선(SVG)과 '지금' 표시
function liveChart(now) {
  const W = 320, H = 90, pts = [];
  for (let q = 0; q <= 96; q++) { const d = new Date(2000, 0, 1, 0, q * 15); pts.push([q / 96 * W, H - 12 - (timeFactor(d) - 1) / 0.45 * (H - 28)]); }
  const nx = (now.getHours() + now.getMinutes() / 60) / 24 * W, ny = H - 12 - (timeFactor(now) - 1) / 0.45 * (H - 28);
  const labels = [0, 6, 12, 18, 24].map((h) => `<text x="${h / 24 * W}" y="${H}" font-size="9" text-anchor="${h === 0 ? "start" : h === 24 ? "end" : "middle"}" fill="#6b7278">${h}시</text>`).join("");
  return `<svg viewBox="0 0 ${W} ${H + 2}" role="img" aria-label="하루 시간대별 배달 혼잡도 곡선"><path d="${pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ")}" fill="none" stroke="#2ac1bc" stroke-width="3"/><line x1="${nx}" y1="6" x2="${nx}" y2="${H - 12}" stroke="#1b1d1f" stroke-dasharray="3 3"/><circle cx="${nx}" cy="${ny}" r="5" fill="#ffd24c" stroke="#1b1d1f" stroke-width="2"/>${labels}</svg>`;
}
function updateLive() {
  const now = new Date();
  LIVE.timeF = timeFactor(now); LIVE.factor = LIVE.timeF * LIVE.weatherF; LIVE.updated = now;
  const pct = Math.round((LIVE.factor - 1) * 100);
  const summary = pct <= 2 ? "지금은 평소와 비슷한 속도로 배달돼요" : `지금은 평소보다 약 ${pct}% 더 걸려요`;
  document.querySelectorAll("[data-live-min]").forEach((el) => { el.textContent = liveMin(findMenu(Number(el.dataset.liveMin))); });
  document.querySelectorAll("[data-live-summary]").forEach((el) => { el.textContent = `${summary} · ${peakLabel(now)} · ${LIVE.weatherText}`; });
  if ($("#live-pct")) {
    $("#live-pct").textContent = pct <= 2 ? "평소 수준" : `+${pct}%`;
    $("#live-desc").textContent = `${peakLabel(now)} · ${LIVE.weatherText}`;
    $("#live-time").textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} 기준 · 10초마다 계산, 날씨는 10분마다 갱신`;
    $("#live-chart").innerHTML = liveChart(now);
  }
}

/* ---------- 3) 메뉴 카드 렌더링 ---------- */
function cardHTML(m, top = false) {
  const isFav = getFavs().includes(m.id);
  const tags = [...m.tastes.map((t) => TASTE_LABEL[t]), ...m.moods.slice(0, 2).map((x) => MOOD_LABEL[x])];
  return `<article class="menu-card${top ? " top" : ""}">
    <button class="fav" type="button" data-fav="${m.id}" aria-pressed="${isFav}" aria-label="${m.name} 즐겨찾기">★</button>
    <div class="emoji" aria-hidden="true">${m.emoji}</div>
    <h3>${m.name}</h3>
    <div class="meta">${m.category} · 1인 ${won(m.price)} <span class="badge ${m.priceSource}" title="${m.priceNote}">${m.priceSource === "official" ? "통계" : "예시"}</span> · 약 <b data-live-min="${m.id}">${liveMin(m)}</b>분</div>
    <div class="kcal" title="1인분 기준 대략적인 추정값이에요">🔥 약 <b>${m.kcal.toLocaleString("ko-KR")}</b> kcal <span class="muted">(1인분 추정)</span></div>
    <p class="desc">${m.desc}</p>
    <div class="tags">${tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
    <div class="card-actions">
      <button class="btn small" type="button" data-pick="${m.id}">이걸로 결정</button>
      <a class="btn small ghost" href="https://www.baemin.com/" target="_blank" rel="noopener" data-copy="${m.name}">배민</a>
      <a class="btn small ghost" href="https://www.coupangeats.com/" target="_blank" rel="noopener" data-copy="${m.name}">쿠팡이츠</a>
    </div></article>`;
}

/* ---------- 4) 공통 이벤트 (이벤트 위임: 동적으로 생긴 버튼도 처리) ---------- */
document.addEventListener("click", (e) => {
  const fav = e.target.closest("[data-fav]");
  if (fav) return toggleFav(Number(fav.dataset.fav));
  const pick = e.target.closest("[data-pick]");
  if (pick) return pickMenu(Number(pick.dataset.pick));
  const copy = e.target.closest("[data-copy]");
  if (copy && navigator.clipboard) { // 배달앱 검색창에 붙여넣기 편하도록 메뉴 이름 복사
    navigator.clipboard.writeText(copy.dataset.copy).then(() => toast(`'${copy.dataset.copy}' 복사됨! 앱에서 검색해 보세요`)).catch(() => {});
  }
});

/* ---------- 5) 홈: 한 끼 뽑기 ---------- */
function initHome() {
  const bowl = $("#quick-bowl"), btn = $("#quick-btn");
  btn.addEventListener("click", () => {
    if (bowl.classList.contains("spinning")) return;
    bowl.classList.add("spinning");
    btn.disabled = true;
    let count = 0, m;
    const timer = setInterval(() => {              // 메뉴가 빠르게 바뀌는 연출
      m = MENUS[Math.floor(Math.random() * MENUS.length)];
      $("#quick-emoji").textContent = m.emoji;
      $("#quick-name").textContent = m.name;
      if (++count >= 12) {
        clearInterval(timer);
        bowl.classList.remove("spinning");
        btn.disabled = false;
        btn.textContent = "다시 뽑기";
        $("#quick-desc").textContent = `${m.desc} (1인 약 ${won(m.price)})`;
      }
    }, reduceMotion ? 20 : 90);
  });
}

/* ---------- 6) 추천 페이지 ---------- */
// 조건에 맞는 메뉴를 점수순으로 정렬해 반환
function rankMenus(f, excludeRecent) {
  const recent = excludeRecent ? recentIds(5) : [];
  return MENUS
    .filter((m) =>
      m.serves.includes(f.people) &&                                       // 인원
      m.price <= f.budget &&                                               // 예산
      (!f.tastes.length || m.tastes.some((t) => f.tastes.includes(t))) &&  // 맛 (선택 시 하나라도 일치)
      (!f.cats.length || f.cats.includes(m.category)) &&                   // 음식 종류
      (!f.fast || m.minutes <= 30) &&                                       // 배달 시간: 평소 기준 30분 이내 (카드에는 지금 예상 시간 표시)
      !recent.includes(m.id))                                              // 최근 먹은 메뉴 제외
    .map((m) => ({ m, score: m.moods.filter((x) => f.moods.includes(x)).length * 2 + Math.random() * 1.5 })) // 기분 일치 가산점 + 무작위
    .sort((a, b) => b.score - a.score)
    .map((x) => x.m);
}

function initRecommend() {
  const form = $("#rec-form");
  $("#cat-chips").innerHTML = chipsHTML("cats", CATEGORIES.map((c) => [c, c]), "checkbox");
  const excl = $("#exclude-recent");
  excl.checked = load(KEY.exclude, true);
  excl.addEventListener("change", () => save(KEY.exclude, excl.checked));

  let filters, ranked = [], offset = 0, current = [];

  const readForm = () => {
    const fd = new FormData(form);
    return { people: Number(fd.get("people")), budget: Number(fd.get("budget")), tastes: fd.getAll("tastes"),
             cats: fd.getAll("cats"), moods: fd.getAll("moods"), fast: fd.get("fast") === "1" };
  };
  const renderResults = (msg = "") => {
    $("#result-area").hidden = false;
    $("#result-grid").innerHTML = current.map((m, i) => cardHTML(m, i === 0)).join("");
    const box = $("#result-msg");
    box.hidden = !msg; box.textContent = msg;
    $("#reroll").disabled = ranked.length === 0;
  };
  const run = (isReroll) => {
    ranked = rankMenus(filters, excl.checked);
    offset = 0;
    current = ranked.slice(0, 3);
    if (!ranked.length) return renderResults("조건에 맞는 메뉴가 없어요. 예산을 올리거나 맛·종류 선택을 풀어 보세요.");
    const note = ranked.length <= 3 ? `조건에 맞는 메뉴가 ${ranked.length}개뿐이에요. 조건을 조금 풀면 더 다양하게 볼 수 있어요.` : isReroll ? "한 바퀴 다 봤어요. 순서를 새로 섞었어요." : "";
    renderResults(note);
  };

  form.addEventListener("submit", (e) => { e.preventDefault(); filters = readForm(); run(false); $("#result-area").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); });
  $("#reroll").addEventListener("click", () => {
    offset += 3;
    if (offset >= ranked.length) return run(true);     // 후보를 다 보여줬으면 다시 섞기
    current = ranked.slice(offset, offset + 3);
    renderResults();
  });

  const renderHistory = () => {
    const list = getHistory().slice(-8).reverse();
    $("#history-list").innerHTML = list.length
      ? list.map((h) => { const m = findMenu(h.id), d = new Date(h.at); return `<li><span>${m.emoji} ${m.name}</span><time>${d.getMonth() + 1}/${d.getDate()}</time></li>`; }).join("")
      : `<li class="muted">아직 기록이 없어요. 결과 카드에서 '이걸로 결정'을 눌러 보세요.</li>`;
  };
  $("#clear-history").addEventListener("click", () => { save(KEY.history, []); toast("기록을 지웠어요"); changed(); });
  document.addEventListener("state-changed", () => { renderHistory(); if (current.length) renderResults($("#result-msg").textContent); });
  renderHistory();
}

/* ---------- 7) 메뉴·룰렛 페이지 ---------- */
function initMenu() {
  /* 탭 전환 (주소의 #roulette 같은 해시와 연동) */
  const tabs = ["list", "roulette", "favorites"];
  const showTab = (name) => {
    if (!tabs.includes(name)) name = "list";
    tabs.forEach((t) => {
      $("#tab-" + t).setAttribute("aria-selected", t === name);
      $("#panel-" + t).hidden = t !== name;
    });
    history.replaceState(null, "", "#" + name);
  };
  document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => showTab(b.dataset.tab)));
  window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));

  /* 전체 메뉴: 종류 필터 + 검색 */
  const catItems = [["", "전체"], ...CATEGORIES.map((c) => [c, c])];
  $("#list-cats").innerHTML = chipsHTML("listcat", catItems, "radio");
  const renderList = () => {
    const cat = document.querySelector('input[name="listcat"]:checked').value;
    const q = $("#menu-search").value.trim();
    const rows = MENUS.filter((m) => (!cat || m.category === cat) && m.name.includes(q));
    $("#list-count").textContent = `${rows.length}개 메뉴`;
    $("#menu-grid").innerHTML = rows.map((m) => cardHTML(m)).join("") || `<p class="notice">검색 결과가 없어요.</p>`;
  };
  const catParam = new URLSearchParams(location.search).get("cat");      // 홈의 카테고리 아이콘에서 넘어온 값
  const catRadio = catParam && document.querySelector(`input[name="listcat"][value="${CSS.escape(catParam)}"]`);
  if (catRadio) catRadio.checked = true;
  $("#list-cats").addEventListener("change", renderList);
  $("#menu-search").addEventListener("input", renderList);

  /* 즐겨찾기: 최근순(나중에 추가한 것이 먼저) / 이름순(가나다) 정렬. 선택한 정렬은 저장해서 다음 방문에도 유지 */
  const sortRadio = document.querySelector(`input[name="favsort"][value="${load(KEY.favSort, "recent")}"]`);
  if (sortRadio) sortRadio.checked = true;
  const renderFavs = () => {
    let rows = getFavs().map(findMenu).filter(Boolean);            // 저장 배열은 추가한 순서대로 쌓여 있음
    const mode = document.querySelector('input[name="favsort"]:checked').value;
    rows = mode === "name" ? [...rows].sort((a, b) => a.name.localeCompare(b.name, "ko")) : [...rows].reverse();
    $("#fav-grid").innerHTML = rows.map((m) => cardHTML(m)).join("");
    $("#fav-empty").hidden = rows.length > 0;
    $("#fav-sort").hidden = rows.length === 0;                     // 저장한 메뉴가 없으면 정렬 버튼도 숨김
  };
  $("#fav-sort").addEventListener("change", () => {
    save(KEY.favSort, document.querySelector('input[name="favsort"]:checked').value);
    renderFavs();
  });

  /* 룰렛 */
  $("#wheel-cats").innerHTML = chipsHTML("wheelcat", CATEGORIES.map((c) => [c, c]), "checkbox");
  const canvas = $("#wheel"), ctx = canvas.getContext("2d");
  const COLORS = ["#2ac1bc", "#e5f8f7", "#7fdad6", "#ffffff"];
  let items = [], rotation = 0, spinning = false, winner = null;

  const drawWheel = () => {
    const r = canvas.width / 2, n = items.length, seg = (Math.PI * 2) / n;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.translate(r, r); ctx.rotate(rotation);
    items.forEach((m, i) => {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 8, i * seg, (i + 1) * seg); ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length]; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = "#1b1d1f"; ctx.stroke();
      ctx.save(); ctx.rotate(i * seg + seg / 2);                 // 조각 가운데 방향으로 회전해서 글자 쓰기
      ctx.textAlign = "right"; ctx.fillStyle = "#1b1d1f"; ctx.font = 'bold 34px "Noto Sans KR", sans-serif';
      ctx.fillText(`${m.name} ${m.emoji}`, r - 34, 12); ctx.restore();
    });
    ctx.restore();
    ctx.beginPath(); ctx.arc(r, r, 36, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#1b1d1f"; ctx.stroke();
  };
  const showWinner = () => {
    $("#wheel-result").innerHTML = winner ? `<h2>오늘은 ${winner.name}!</h2>${cardHTML(winner, true)}` : `<p class="muted">버튼을 누르면 룰렛이 돌아가요.</p>`;
  };
  const buildWheel = () => {
    const cats = [...document.querySelectorAll('input[name="wheelcat"]:checked')].map((i) => i.value);
    const pool = MENUS.filter((m) => !cats.length || cats.includes(m.category));
    items = shuffle(pool).slice(0, 8); rotation = 0; winner = null;
    $("#spin").disabled = items.length < 2;
    if (items.length < 2) { $("#wheel-result").innerHTML = `<p class="notice">후보가 2개 이상 필요해요. 종류를 더 골라 주세요.</p>`; ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    drawWheel(); showWinner();
  };
  const finishSpin = () => {
    spinning = false;
    // 위쪽 포인터(-90°)가 가리키는 조각 계산: 휠 기준 각도 = -90° - 회전각
    const seg = (Math.PI * 2) / items.length;
    const a = (((-Math.PI / 2 - rotation) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    winner = items[Math.floor(a / seg)];
    showWinner();
  };
  const spin = () => {
    if (spinning || items.length < 2) return;
    spinning = true; winner = null; showWinner();
    const start = rotation, total = (5 + Math.random() * 3) * Math.PI * 2, dur = 4200, t0 = performance.now();
    if (reduceMotion) { rotation = start + total; drawWheel(); return finishSpin(); }
    const frame = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      rotation = start + total * (1 - Math.pow(1 - p, 3));      // 점점 느려지는 easeOut
      drawWheel();
      p < 1 ? requestAnimationFrame(frame) : finishSpin();
    };
    requestAnimationFrame(frame);
  };
  $("#spin").addEventListener("click", spin);
  $("#shuffle").addEventListener("click", () => { if (!spinning) buildWheel(); });
  $("#wheel-cats").addEventListener("change", () => { if (!spinning) buildWheel(); });

  document.addEventListener("state-changed", () => { renderList(); renderFavs(); if (winner) showWinner(); });
  renderList(); renderFavs(); buildWheel();
  showTab(location.hash.slice(1));
}

/* ---------- 시작: body의 data-page 값으로 해당 페이지 초기화 ---------- */
const initializers = { home: initHome, recommend: initRecommend, menu: initMenu };
const page = document.body.dataset.page;
if (initializers[page]) initializers[page]();
updateLive();                         // 처음 한 번 계산하고
setInterval(updateLive, 10000);       // 10초마다 다시 계산 (시간대 계수가 계속 변함)
fetchWeather();                       // 날씨는 처음과
setInterval(fetchWeather, 600000);    // 10분마다 가져온다
