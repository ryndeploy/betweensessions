/* ==========================================================
   auth-views.js : 로그인, 회원가입, 프로필 화면
   - 게임 안에서만 쓰는 가상 계정이다.
   - 닉네임은 영문만 받고, 상담사가 부를 한국어 발음은 translit.js 가 자동으로 만든다. (가입 화면에는 보이지 않고 프로필에서 확인)
   - 가입 직후 상담 신청서(상담을 받고자 하는 이유) 화면이 한 번 뜬다.
   ========================================================== */
(function () {
  "use strict";

  // 상담 신청서 선택지. 증상 이름만 쓰며 진단처럼 보이지 않게 한다.
  const REASONS = ["lowMood", "fatigue", "anxiety", "panic", "paranoia", "sleep", "focus", "memory", "relations", "anger", "other"];
  const NICK_RE = /^(?=.{2,16}$)[A-Za-z]+( [A-Za-z]+)?$/;
  const NICK_KO_RE = /^(?=.{1,8}$)[가-힣]+( [가-힣]+)?$/;   // 한글 이름: 1~8자 (한 글자 이름도 허용)
  const MIN_AGE = 18;
  // 주인공의 출생 연도는 고정이다. (Elliot 보다 한 살 아래. 사건은 2015년 10월 27일, 게임은 그 1년 뒤. 연도만 고정되고 월/일은 고른다)
  const BIRTH_YEAR = 1994;

  const $ = (sel) => document.querySelector(sel);

  function esc(v) {
    return String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // 해외식 날짜 표기: MM/DD/YYYY
  function fmtBirth(b) {
    return `${String(b.m).padStart(2, "0")}/${String(b.d).padStart(2, "0")}/${b.y}`;
  }

  function authShell(inner) {
    return `
      <div class="auth-wrap">
        <div class="auth-card">
          <div class="auth-brand">${t("auth.brand")}</div>
          <p class="auth-tagline">${t("auth.tagline")}</p>
          ${inner}
        </div>
      </div>`;
  }

  function options(from, to, placeholder, step) {
    const out = [`<option value="">${placeholder}</option>`];
    const inc = step || 1;
    if (from <= to) for (let i = from; i <= to; i += inc) out.push(`<option value="${i}">${i}</option>`);
    else for (let i = from; i >= to; i -= inc) out.push(`<option value="${i}">${i}</option>`);
    return out.join("");
  }

  function field(id, label, hint, input) {
    return `
      <div class="field">
        <label for="${id}">${label}</label>
        ${input}
        ${hint ? `<div class="hint">${hint}</div>` : ""}
        <p class="field-error" data-error-for="${id}" hidden></p>
      </div>`;
  }

  // 비밀번호 칸: 오른쪽 눈 버튼으로 가린 글자를 보였다 숨겼다 한다.
  const EYE = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="eye-slash" d="M4 4l16 16"/></svg>`;
  function pwInput(id, autocomplete) {
    return `<div class="pw-wrap"><input id="${id}" type="password" autocomplete="${autocomplete}"><button class="pw-eye" type="button" data-pw-eye="${id}" aria-pressed="false" aria-label="${t("auth.showPw")}">${EYE}</button></div>`;
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-pw-eye]");
    if (!b) return;
    ev.preventDefault();
    const inp = document.getElementById(b.dataset.pwEye);
    if (!inp) return;
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    b.setAttribute("aria-pressed", String(show));
    b.setAttribute("aria-label", t(show ? "auth.hidePw" : "auth.showPw"));
    inp.focus();
  });

  // ---------- 화면 ----------
  VIEWS.login = function () {
    return authShell(`
      <h2 class="auth-title">${t("login.heading")}</h2>
      <form class="form" id="login-form" novalidate>
        ${field("login-id", t("login.id"), "", `<input id="login-id" type="text" autocomplete="username">`)}
        ${field("login-pw", t("login.password"), "", pwInput("login-pw", "current-password"))}
        <p class="form-error" id="login-error" role="alert" hidden></p>
        <button class="btn primary" type="submit">${t("login.submit")}</button>
      </form>
      <p class="auth-switch">${t("login.noAccount")} <a href="#/signup">${t("login.toSignup")}</a></p>
      <p class="auth-switch tight"><a href="#/save">${t("login.loadGame")}</a></p>
      <p class="auth-note">${t("auth.virtualNote")}</p>`);
  };

  VIEWS.signup = function () {
    if (State.hasAccount()) {
      return authShell(`
        <h2 class="auth-title">${t("signup.heading")}</h2>
        <p class="form-error">${t("signup.existing")}</p>
        <p class="auth-switch"><a href="#/login">${t("signup.toLogin")}</a></p>`);
    }
    const thisYear = new Date().getFullYear();
    return authShell(`
      <h2 class="auth-title">${t("signup.heading")}</h2>
      <p class="muted auth-lead">${t("signup.lead")}</p>
      <form class="form" id="signup-form" novalidate>
        <div class="su-grid">
        ${field("su-id", t("signup.id"), t("signup.idHint"), `<input id="su-id" type="text" autocomplete="username">`)}
        ${field("su-pw", t("signup.password"), t("signup.passwordHint"), pwInput("su-pw", "new-password"))}
        ${field("su-nick", t("signup.nickname"), t("signup.nicknameHint"), `<input id="su-nick" type="text" autocomplete="nickname" maxlength="16">`)}
        ${field("su-birth-m", t("signup.birth"), "", `
          <div class="birth-row">
            <input id="su-birth-y" class="birth-num birth-year" type="text" value="${BIRTH_YEAR}" readonly aria-label="${t("signup.birthYear")}" title="${t("signup.birthYearFixed")}"><span class="birth-unit">${t("signup.birthYear")}</span>
            <input id="su-birth-m" class="birth-num" type="text" inputmode="numeric" maxlength="2" placeholder="MM" autocomplete="bday-month" aria-label="${t("signup.birthMonth")}"><span class="birth-unit">${t("signup.birthMonth")}</span>
            <input id="su-birth-d" class="birth-num" type="text" inputmode="numeric" maxlength="2" placeholder="DD" autocomplete="bday-day" aria-label="${t("signup.birthDay")}"><span class="birth-unit">${t("signup.birthDay")}</span>
          </div>`)}
        </div>
        <label class="check">
          <input type="checkbox" id="su-terms">
          <span>${t("signup.terms")}</span>
        </label>
        <p class="field-error" data-error-for="su-terms" hidden></p>
        <button class="btn primary" type="submit">${t("signup.submit")}</button>
      </form>
      <p class="auth-switch">${t("signup.haveAccount")} <a href="#/login">${t("signup.toLogin")}</a></p>
      <p class="auth-note">${t("auth.virtualNote")}</p>`);
  };

  VIEWS.intake = function () {
    const a = State.state.account;
    if (!a) return "";
    const editing = a.reasons && a.reasons.length > 0;
    const chosen = new Set(a.reasons || []);
    const items = REASONS.map(r => `
      <label class="check reason-item">
        <input type="checkbox" name="reason" value="${r}" ${chosen.has(r) ? "checked" : ""}>
        <span><strong>${t("signup.reason." + r)}</strong><small class="reason-desc">${t("intake.desc." + r)}</small></span>
      </label>`).join("");
    return authShell(`
      <h2 class="auth-title">${t("intake.heading")}</h2>
      <p class="muted auth-lead">${t("intake.lead")}</p>
      ${!editing && window.Meta && Meta.seenAny() ? `<p class="replay-note">${t("intake.replay")}</p>` : ""}
      <form class="form" id="intake-form" novalidate>
        <fieldset class="reasons">
          <legend>${t("signup.reasons")}</legend>
          ${items}
        </fieldset>
        <p class="hint">${t("intake.note")}</p>
        <p class="field-error" id="intake-error" role="alert" hidden></p>
        <button class="btn primary" type="submit">${t("intake.submit")}</button>
        ${editing ? `<a class="btn" href="#/profile">${t("intake.cancel")}</a>` : ""}
      </form>`);
  };

  VIEW_BIND.intake = function () {
    const form = $("#intake-form");
    if (!form) return;
    form.addEventListener("change", () => { const e = $("#intake-error"); e.hidden = true; });
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const picked = Array.from(form.querySelectorAll('input[name="reason"]:checked')).map(i => i.value);
      if (!picked.length) {
        const e = $("#intake-error");
        e.textContent = t("intake.errNone");
        e.hidden = false;
        return;
      }
      const editing = State.state.account.reasons && State.state.account.reasons.length > 0;
      State.setReasons(picked);
      if (editing) { location.hash = "#/profile"; return; }
      State.setFlash(t("intake.done"));
      location.hash = "#/home";
    });
  };

  VIEWS.profile = function () {
    const a = State.state.account;
    if (!a) return "";
    const reasons = a.reasons.length
      ? a.reasons.map(r => `<span class="tag">${t("signup.reason." + r)}</span>`).join(" ")
      : "—";
    return `
      <section class="panel profile-card">
        <div class="profile-head">
          <div class="avatar big" aria-hidden="true">${esc(a.nickname.charAt(0).toUpperCase())}</div>
          <div>
            <div class="profile-name">${esc(a.nickname)}</div>
            <div class="muted">${t("profile.reading")}: ${esc(a.nicknameReading)}</div>
          </div>
        </div>
        <dl class="profile-list">
          <dt>${t("profile.id")}</dt><dd>${esc(a.id)}</dd>
          <dt>${t("profile.birth")}</dt><dd>${fmtBirth(a.birth)}</dd>
          <dt>${t("profile.joined")}</dt><dd>${t("time.dayLabel", { day: a.createdDay })}</dd>
          <dt>${t("profile.reasons")}</dt><dd>${reasons}</dd>
        </dl>
        <p><a class="btn" href="#/intake">${t("profile.editReasons")}</a></p>
        <button class="btn" type="button" id="logout-btn">${t("profile.logout")}</button>
      </section>`;
  };

  // ---------- 검증 ----------
  function showErrors(errors, form) {
    form.querySelectorAll("[data-error-for]").forEach(p => {
      const msg = errors[p.dataset.errorFor];
      p.textContent = msg || "";
      p.hidden = !msg;
    });
    const first = Object.keys(errors)[0];
    if (first) { const el = document.getElementById(first); if (el) el.focus(); }
  }

  function validateSignup(v) {
    const e = {};
    if (!/^[A-Za-z0-9_]{4,20}$/.test(v.id)) e["su-id"] = t("signup.errId");
    if (v.password.length < 8) e["su-pw"] = t("signup.errPassword");
    if (!NICK_RE.test(v.nickname) && !NICK_KO_RE.test(v.nickname)) e["su-nick"] = t("signup.errNickname");

    if (!v.m || !v.d || !v.y) e["su-birth-m"] = t("signup.errBirth");
    else {
      const dt = new Date(v.y, v.m - 1, v.d);
      const valid = dt.getFullYear() === v.y && dt.getMonth() === v.m - 1 && dt.getDate() === v.d;
      if (!valid) e["su-birth-m"] = t("signup.errBirthInvalid");
      else {
        const now = new Date();
        let age = now.getFullYear() - v.y;
        if (now.getMonth() < v.m - 1 || (now.getMonth() === v.m - 1 && now.getDate() < v.d)) age -= 1;
        if (age < MIN_AGE && v.y !== BIRTH_YEAR) e["su-birth-m"] = t("signup.errAge");
      }
    }
    if (!v.terms) e["su-terms"] = t("signup.errTerms");
    return e;
  }

  // ---------- 이벤트 ----------
  VIEW_BIND.login = function () {
    const form = $("#login-form");
    if (!form) return;
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const err = $("#login-error");
      const id = $("#login-id").value.trim();
      const pw = $("#login-pw").value;
      const show = (msg) => { err.textContent = msg; err.hidden = false; };
      if (!id || !pw) return show(t("login.errEmpty"));
      const res = State.login(id, pw);
      if (!res.ok) return show(res.reason === "none" ? t("login.errNone") : t("login.errInvalid"));
      if (res.slot) {
        if (window.Chat) { Chat.lastEnded = null; Chat.resume(); }
        State.setFlash(t("login.loadedSlot", { n: res.slot }));
      }
      location.hash = "#/home";
    });
  };

  VIEW_BIND.signup = function () {
    const form = $("#signup-form");
    if (!form) return;
    // 값을 고치면 해당 항목의 오류 문구를 지운다.
    const clearError = (ev) => {
      const box = ev.target.closest(".field");
      const msg = box ? box.querySelector(".field-error") : form.querySelector('[data-error-for="su-terms"]');
      if (msg && (box || ev.target.id === "su-terms")) { msg.textContent = ""; msg.hidden = true; }
    };
    form.addEventListener("input", clearError);
    form.addEventListener("change", clearError);
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const v = {
        id: $("#su-id").value.trim(),
        password: $("#su-pw").value,
        nickname: $("#su-nick").value.trim(),
        m: Number($("#su-birth-m").value.replace(/\D/g, "")),
        d: Number($("#su-birth-d").value.replace(/\D/g, "")),
        y: Number($("#su-birth-y").value),
        terms: $("#su-terms").checked
      };
      const errors = validateSignup(v);
      showErrors(errors, form);
      if (Object.keys(errors).length) return;

      State.register({
        id: v.id,
        password: v.password,
        // 한글로 넣으면 영문 표기를 자동으로 만들고, 상담사는 한글 이름 그대로 부른다.
        // 영문으로 넣으면 예전처럼 한글 발음을 자동으로 만든다.
        nickname: Translit.isHangul(v.nickname) ? Translit.toRoman(v.nickname) : v.nickname,
        nicknameReading: Translit.isHangul(v.nickname) ? v.nickname.trim() : Translit.toHangul(v.nickname),
        birth: { m: v.m, d: v.d, y: v.y },
        reasons: []                                          // 가입 직후 신청서 화면에서 선택한다
      });
      location.hash = "#/intake";
    });
  };

  VIEW_BIND.profile = function () {
    const btn = $("#logout-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      State.logout();
      location.hash = "#/login";
    });
  };
})();
