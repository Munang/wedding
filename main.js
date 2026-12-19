(function () {
  const W = window.WEDDING;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const d = new Date(W.date);
  const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const hour = d.getHours(), min = d.getMinutes();
  const timeKo = `${hour < 12 ? "오전" : "오후"} ${hour % 12 || 12}시${min ? ` ${min}분` : ""}`;
  const dateKo = `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일 ${timeKo}`;

  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 1800);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    toast(msg || "복사되었습니다");
  }

  // cover
  document.title = `${W.groom.name} ♥ ${W.bride.name} 결혼합니다`;
  $("coverEn").textContent = `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  $("mainPhoto").src = W.mainPhoto;
  $("mainPhoto").onerror = function () { this.style.display = "none"; };
  $("coverNames").innerHTML = `${esc(W.groom.name)}<span class="amp">&amp;</span>${esc(W.bride.name)}`;
  $("coverDate").textContent = dateKo;
  $("coverVenue").textContent = `${W.venue.name} ${W.venue.hall}`;

  // greeting & family
  $("greeting").innerHTML = W.greeting.map((l) => (l ? esc(l) : "&nbsp;")).join("<br>");
  const famRow = (p) => `<div class="row"><span class="parents">${esc(p.father)} · ${esc(p.mother)}</span><span class="rel">의 ${esc(p.relation)}</span><span class="me">${esc(p.first)}</span></div>`;
  $("family").innerHTML = famRow(W.groom) + famRow(W.bride);

  // contact modal
  const tel = (n) => n.replace(/[^0-9+]/g, "");
  $("contactList").innerHTML = [["신랑", W.groom], ["신부", W.bride]]
    .filter(([, p]) => p.phone)
    .map(([r, p]) => `<div class="contact-row"><span>${r} ${esc(p.name)}</span><span class="acts"><a href="tel:${tel(p.phone)}">전화</a><a href="sms:${tel(p.phone)}">문자</a></span></div>`).join("");
  $("btnContact").onclick = () => ($("contactModal").hidden = false);
  $("contactModal").onclick = (e) => { if (e.target.id === "contactModal" || e.target.hasAttribute("data-close")) $("contactModal").hidden = true; };

  // calendar
  $("whenDate").textContent = dateKo;
  const y = d.getFullYear(), m = d.getMonth();
  const first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
  let html = `<p style="margin-bottom:14px;font-size:15px">${m + 1}월</p><table><tr>${DAYS.map((x, i) => `<th class="${i === 0 ? "sun" : i === 6 ? "sat" : ""}">${x}</th>`).join("")}</tr><tr>`;
  for (let i = 0; i < first; i++) html += "<td></td>";
  for (let day = 1; day <= last; day++) {
    const wd = (first + day - 1) % 7;
    const cls = [wd === 0 ? "sun" : wd === 6 ? "sat" : "", day === d.getDate() ? "day" : ""].join(" ");
    html += `<td class="${cls}">${day === d.getDate() ? `<span>${day}</span>` : day}</td>`;
    if (wd === 6 && day !== last) html += "</tr><tr>";
  }
  $("calendar").innerHTML = html + "</tr></table>";

  function tick() {
    const diff = d - new Date();
    const abs = Math.abs(diff);
    const parts = [Math.floor(abs / 864e5), Math.floor(abs / 36e5) % 24, Math.floor(abs / 6e4) % 60, Math.floor(abs / 1e3) % 60];
    $("countdown").innerHTML = ["DAYS", "HOUR", "MIN", "SEC"].map((l, i) => `<div><b>${parts[i]}</b><small>${l}</small></div>`).join("");
    const days = Math.ceil(diff / 864e5);
    $("dday").innerHTML = diff > 0
      ? `${esc(W.groom.first)} ♥ ${esc(W.bride.first)}의 결혼식이 <em>${days}일</em> 남았습니다.`
      : `${esc(W.groom.first)} ♥ ${esc(W.bride.first)}의 결혼식이 <em>${Math.abs(days)}일</em> 지났습니다.`;
  }
  tick(); setInterval(tick, 1000);

  // gallery
  const SHOW = 9;
  const photos = W.gallery.map((f) => `images/gallery/${f}`);
  const thumbs = W.gallery.map((f) => `images/gallery/thumb/${f}`);
  $("gallery").innerHTML = thumbs.map((src, i) => `<button data-i="${i}" class="${i >= SHOW ? "hide" : ""}"><img src="${esc(src)}" loading="lazy" alt="" onerror="this.style.visibility='hidden'"></button>`).join("");
  if (photos.length <= SHOW) $("btnMore").style.display = "none";
  $("btnMore").onclick = () => { document.querySelectorAll("#gallery .hide").forEach((b) => b.classList.remove("hide")); $("btnMore").style.display = "none"; };
  let cur = 0;
  const showLb = (i) => { cur = (i + photos.length) % photos.length; $("lbImg").src = photos[cur]; $("lbCount").textContent = `${cur + 1} / ${photos.length}`; $("lightbox").hidden = false; };
  $("gallery").onclick = (e) => { const b = e.target.closest("button"); if (b) showLb(+b.dataset.i); };
  $("lbClose").onclick = () => ($("lightbox").hidden = true);
  $("lbPrev").onclick = () => showLb(cur - 1);
  $("lbNext").onclick = () => showLb(cur + 1);
  let sx = 0;
  $("lightbox").addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
  $("lightbox").addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) showLb(cur + (dx < 0 ? 1 : -1)); });

  // location
  const V = W.venue;
  $("venueName").textContent = `${V.name} ${V.hall}`;
  $("venueAddr").innerHTML = `${esc(V.address)}<br><a href="tel:${tel(V.tel)}">${esc(V.tel)}</a>`;
  $("mapFrame").src = `https://maps.google.com/maps?q=${V.lat},${V.lng}&z=16&hl=ko&output=embed`;
  const q = encodeURIComponent(V.name);
  $("navNaver").href = `https://map.naver.com/p/search/${encodeURIComponent(V.address)}`;
  $("navKakao").href = `https://map.kakao.com/link/to/${q},${V.lat},${V.lng}`;
  $("navTmap").href = `tmap://route?goalname=${q}&goalx=${V.lng}&goaly=${V.lat}`;
  $("navTmap").onclick = () => setTimeout(() => { if (!document.hidden) toast("티맵 앱이 설치되어 있어야 합니다"); }, 1500);
  $("transport").innerHTML = W.transport.map((t) => `<div class="item"><h4>${esc(t.title)}</h4>${t.lines.map((l) => `<p>${esc(l)}</p>`).join("")}</div>`).join("");

  // accounts
  const accGroup = (el, title, list) => {
    el.innerHTML = `<button class="acc-head">${title}</button><div class="acc-body">${list.map((a) =>
      `<div class="acc-item"><div><small>${esc(a.role)}</small>${esc(a.bank)} ${esc(a.number)}<br>${esc(a.name)}</div><button data-copy="${esc(a.bank + " " + a.number + " " + a.name)}">복사</button></div>`).join("")}</div>`;
    el.querySelector(".acc-head").onclick = () => el.classList.toggle("open");
    el.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = () => copy(b.dataset.copy, "계좌번호가 복사되었습니다")));
  };
  accGroup($("accGroom"), "신랑측 계좌번호", W.accounts.groom);
  accGroup($("accBride"), "신부측 계좌번호", W.accounts.bride);
  $("notice").textContent = W.notice || "";

  if (W.rsvpUrl) { $("rsvpSec").hidden = false; $("rsvpBtn").href = W.rsvpUrl; }

  // share
  const url = location.href.split("#")[0];
  $("btnCopyLink").onclick = () => copy(url, "링크가 복사되었습니다");
  $("btnShare").onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: document.title, text: `${dateKo}\n${V.name}`, url }); } catch {} }
    else copy(url, "링크가 복사되었습니다");
  };

  // bgm
  if (W.bgm) {
    const a = $("bgm"), b = $("bgmBtn");
    a.src = W.bgm; b.hidden = false;
    const set = (on) => { on ? a.play().catch(() => {}) : a.pause(); b.classList.toggle("on", on); };
    b.onclick = () => set(a.paused);
    a.onerror = () => (b.hidden = true);
  }

  // fade-in on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll(".fade").forEach((el) => io.observe(el));
})();
