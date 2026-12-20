/* ==========================================================================
   DINPARBUDPORA — Interactive Mockup Controller
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.PORTAL_DATA;
  if (!DATA) return;

  const state = {
    lang: "id",
    appSectorFilter: "all",
    appAudienceFilter: "all",
    activeSectorTab: "pariwisata",
    selectedArchNodeId: "node-wisata",
    selectedYear: "2026",
    newsFilter: "all",
    selectedVenueId: "gor-garuda",
    bookedSlots: new Set(),
    ssoRole: "warga",
    ssoSignedInAs: null,
    fontStep: 0,
  };

  /* ---- Helpers ---- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3600);
  }

  function formatRupiah(num) {
    return "Rp " + Number(num).toLocaleString("id-ID");
  }

  function getSectorBadgeClass(sector) {
    const map = {
      pariwisata: "badge--wisata",
      kebudayaan: "badge--budaya",
      kepemudaan: "badge--pemuda",
      olahraga: "badge--olahraga",
      lintas: "badge--spbe",
    };
    return map[sector] || "badge--neutral";
  }

  function getSectorIconSvg(sector) {
    const icons = {
      pariwisata: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
      kebudayaan: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V10l7-6 7 6v11M9 21v-6h6v6"/></svg>`,
      kepemudaan: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>`,
      olahraga: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/><path d="M4 22h16M12 15v7"/></svg>`,
      lintas: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 17.5h7M17.5 14v7"/></svg>`,
    };
    return icons[sector] || icons.lintas;
  }

  /* ---- Modal Controller ---- */
  function openModal({ eyebrow, title, html }) {
    $("#modalEyebrow").textContent = eyebrow || "PORTAL DINPARBUDPORA";
    $("#modalTitle").textContent = title || "";
    $("#modalBody").innerHTML = html || "";
    $("#modalBackdrop").hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    $("#modalBackdrop").hidden = true;
    document.body.style.overflow = "";
  }

  /* ---- 1. Topbar: Accessibility & Language ---- */
  function initTopbar() {
    const toggleBtn = $("#toggleA11yBtn");
    const panel = $("#a11yPanel");
    if (toggleBtn && panel) {
      toggleBtn.addEventListener("click", () => {
        const nextHidden = !panel.hidden;
        panel.hidden = nextHidden;
        toggleBtn.setAttribute("aria-expanded", String(!nextHidden));
      });
    }

    $$("[data-a11y]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.a11y;
        const root = document.documentElement;
        if (mode === "font-plus") {
          state.fontStep = (state.fontStep + 1) % 3;
          root.classList.remove("a11y-large", "a11y-xlarge");
          if (state.fontStep === 1) root.classList.add("a11y-large");
          if (state.fontStep === 2) root.classList.add("a11y-xlarge");
          btn.classList.toggle("is-active", state.fontStep > 0);
        } else if (mode === "contrast") {
          const active = root.classList.toggle("a11y-contrast");
          btn.classList.toggle("is-active", active);
        } else if (mode === "grayscale") {
          const active = root.classList.toggle("a11y-grayscale");
          btn.classList.toggle("is-active", active);
        } else if (mode === "links") {
          const active = root.classList.toggle("a11y-links");
          btn.classList.toggle("is-active", active);
        } else if (mode === "reset") {
          state.fontStep = 0;
          root.classList.remove("a11y-large", "a11y-xlarge", "a11y-contrast", "a11y-grayscale", "a11y-links");
          $$("[data-a11y]").forEach((b) => b.classList.remove("is-active"));
          showToast("Pengaturan aksesibilitas dikembalikan ke default.");
        }
      });
    });

    $$("[data-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lang = btn.dataset.lang;
        state.lang = lang;
        $$("[data-lang]").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === lang));
        applyLanguage(lang);
      });
    });
  }

  function applyLanguage(lang) {
    const dict = DATA.i18n[lang];
    if (!dict) return;
    $$("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });
    $$("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });
    showToast(lang === "en" ? "Interface switched to English (Mockup Preview)." : "Bahasa antarmuka diubah ke Bahasa Indonesia.");
  }

  /* ---- 2. Navbar, Sticky Scroll & Mobile Drawer ---- */
  function initNavigation() {
    window.addEventListener("scroll", () => {
      $("#navbar")?.classList.toggle("is-scrolled", window.scrollY > 12);
    });

    const drawer = $("#mobileDrawer");
    $("#mobileMenuBtn")?.addEventListener("click", () => {
      if (drawer) drawer.hidden = false;
    });
    $("#closeMobileDrawerBtn")?.addEventListener("click", () => {
      if (drawer) drawer.hidden = true;
    });
    drawer?.addEventListener("click", (e) => {
      if (e.target === drawer || e.target.tagName === "A") {
        drawer.hidden = true;
      }
    });

    $("#navSearchBtn")?.addEventListener("click", () => {
      $("#heroSearchInput")?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        $("#heroSearchInput")?.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      if (e.key === "Escape") {
        closeModal();
        const res = $("#heroSearchResults");
        if (res) res.hidden = true;
      }
    });

    $$("[data-jump-sector]").forEach((card) => {
      card.addEventListener("click", () => {
        const sec = card.dataset.jumpSector;
        setSectorTab(sec);
        $("#bidang-urusan")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    $$("[data-footer-sector]").forEach((link) => {
      link.addEventListener("click", () => {
        setSectorTab(link.dataset.footerSector);
      });
    });
  }

  /* ---- 3. Hero Smart Search & Quick Chips ---- */
  function initSearch() {
    const input = $("#heroSearchInput");
    const box = $("#heroSearchResults");
    if (!input || !box) return;

    const searchIndex = [
      ...DATA.apps.map((a) => ({
        title: a.name,
        subtitle: `Aplikasi • ${a.sectorLabel} (${a.status})`,
        type: "app",
        id: a.id,
      })),
      ...["pariwisata", "kebudayaan", "kepemudaan", "olahraga"].flatMap((sec) =>
        DATA.sectors[sec].items.map((item) => ({
          title: item.title,
          subtitle: `Layanan ${DATA.sectors[sec].title}`,
          type: "sector",
          id: sec,
        }))
      ),
      ...DATA.documents.map((d) => ({
        title: d.title,
        subtitle: `Dokumen PPID • ${d.size}`,
        type: "doc",
        id: d.id,
      })),
    ];

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      if (!q) {
        box.hidden = true;
        return;
      }
      const matches = searchIndex
        .filter((x) => x.title.toLowerCase().includes(q) || x.subtitle.toLowerCase().includes(q))
        .slice(0, 6);

      if (matches.length === 0) {
        box.innerHTML = `<div style="padding:12px;font-size:13px;color:var(--text-muted);">Tidak ada hasil untuk "<strong>${escHtml(query)}</strong>". Coba kata kunci: <em>wisata, GOR, budaya, pemuda, API</em>.</div>`;
        box.hidden = false;
        return;
      }

      box.innerHTML = matches
        .map(
          (m) => `
          <button type="button" class="search-result-item" data-search-type="${m.type}" data-search-id="${m.id}">
            <div>
              <div style="font-weight:700;font-size:13px;">${escHtml(m.title)}</div>
              <div class="search-result-item__meta">${escHtml(m.subtitle)}</div>
            </div>
            <span class="badge badge--neutral">Buka →</span>
          </button>`
        )
        .join("");
      box.hidden = false;

      $$(".search-result-item", box).forEach((btn) => {
        btn.addEventListener("click", () => {
          box.hidden = true;
          const { searchType, searchId } = btn.dataset;
          if (searchType === "app") openAppLauncherModal(searchId);
          if (searchType === "sector") {
            setSectorTab(searchId);
            $("#bidang-urusan")?.scrollIntoView({ behavior: "smooth" });
          }
          if (searchType === "doc") openDocModal(searchId);
        });
      });
    }

    input.addEventListener("input", () => renderResults(input.value));
    $("#heroSearchActionBtn")?.addEventListener("click", () => renderResults(input.value || "SI-WISATA"));
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".hero-search")) box.hidden = true;
    });

    $$("[data-quick]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.dataset.quick;
        if (val.startsWith("app:")) openAppLauncherModal(val.split(":")[1]);
        else if (val.startsWith("sector:")) {
          setSectorTab(val.split(":")[1]);
          $("#bidang-urusan")?.scrollIntoView({ behavior: "smooth" });
        } else if (val === "arch") {
          $("#arsitektur-spbe")?.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  /* ---- 4. App Integration Hub ---- */
  function renderApps() {
    const grid = $("#appsGrid");
    if (!grid) return;

    const filtered = DATA.apps.filter((app) => {
      const matchSector = state.appSectorFilter === "all" || app.sector === state.appSectorFilter;
      const matchAud = state.appAudienceFilter === "all" || app.audience === state.appAudienceFilter;
      return matchSector && matchAud;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column:1/-1;padding:32px;text-align:center;background:#fff;border-radius:16px;border:1px solid var(--border-subtle);color:var(--text-muted);">Tidak ada aplikasi yang cocok dengan kombinasi filter ini.</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((app) => {
        const badgeClass = getSectorBadgeClass(app.sector);
        const iconStyle =
          app.sector === "pariwisata"
            ? "background:var(--wisata-100);color:var(--wisata-600);"
            : app.sector === "kebudayaan"
            ? "background:var(--budaya-100);color:var(--budaya-600);"
            : app.sector === "kepemudaan"
            ? "background:var(--pemuda-100);color:var(--pemuda-600);"
            : app.sector === "olahraga"
            ? "background:var(--olahraga-100);color:var(--olahraga-600);"
            : "background:var(--spbe-100);color:var(--spbe-600);";

        return `
        <article class="app-card">
          <div>
            <div class="app-card__top">
              <div class="app-card__icon" style="${iconStyle}" aria-hidden="true">${getSectorIconSvg(app.sector)}</div>
              <span class="badge badge--online">● ${escHtml(app.status)}</span>
            </div>
            <div style="margin-top:14px;">
              <div class="app-card__code">${escHtml(app.code)}</div>
              <h3 class="app-card__title">${escHtml(app.name)}</h3>
              <p class="app-card__desc">${escHtml(app.description)}</p>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <div class="app-card__integrations">
              ${app.connectedSystems.map((sys) => `<span class="interop-tag">${escHtml(sys)}</span>`).join("")}
            </div>
            <div class="app-card__meta">
              <span class="badge ${badgeClass}">${escHtml(app.audienceLabel)}</span>
              <span style="font-family:var(--font-mono);">${escHtml(app.latency)} • ${escHtml(app.uptime)}</span>
            </div>
            <div class="app-card__actions">
              <button type="button" class="btn btn--primary btn--sm" data-launch-app="${app.id}">Buka Aplikasi (SSO)</button>
              <button type="button" class="btn btn--outline btn--sm" data-inspect-app="${app.id}" title="Detail API & Interoperabilitas">API</button>
            </div>
          </div>
        </article>`;
      })
      .join("");

    $$("[data-launch-app]", grid).forEach((btn) => {
      btn.addEventListener("click", () => openAppLauncherModal(btn.dataset.launchApp));
    });
    $$("[data-inspect-app]", grid).forEach((btn) => {
      btn.addEventListener("click", () => openApiInspectorModal(btn.dataset.inspectApp));
    });
  }

  function initAppFilters() {
    $$("[data-app-sector]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.appSectorFilter = btn.dataset.appSector;
        $$("[data-app-sector]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderApps();
      });
    });

    $("#audienceFilter")?.addEventListener("change", (e) => {
      state.appAudienceFilter = e.target.value;
      renderApps();
    });
  }

  /* ---- 5. SSO Gateway & Live App Launcher Modal ---- */
  function openSsoGatewayModal(targetAppId = null) {
    const roles = [
      { id: "warga", title: "Warga / Wisatawan", desc: "NIK / Email • Tiket & Booking" },
      { id: "mitra", title: "Pelaku Usaha / Sanggar", desc: "NIB / Nomor Induk • Perizinan" },
      { id: "asn", title: "Pegawai ASN", desc: "NIP Digital • Kokpit SPBE" },
    ];

    const appTarget = targetAppId ? DATA.apps.find((a) => a.id === targetAppId) : null;

    openModal({
      eyebrow: "GERBANG IDENTITAS TUNGGAL • OAUTH 2.0 / SAML",
      title: appTarget ? `Masuk SSO untuk ${appTarget.name}` : "Single Sign-On Dinparbudpora",
      html: `
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">
          Pilih peran akun simulasi untuk menguji alur masuk tunggal (Single Sign-On) lintas aplikasi di ekosistem Dinparbudpora:
        </p>
        <div class="sso-role-grid">
          ${roles
            .map(
              (r) => `
            <button type="button" class="sso-role-btn ${state.ssoRole === r.id ? "is-selected" : ""}" data-select-role="${r.id}">
              <div style="font-weight:800;font-size:13px;">${r.title}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${r.desc}</div>
            </button>`
            )
            .join("")}
        </div>
        <div class="form-grid">
          <div class="field">
            <label for="ssoUserId">Identitas Pengguna (NIK / NIB / NIP Simulasi)</label>
            <input id="ssoUserId" type="text" value="${
              state.ssoRole === "asn" ? "198804122015031002 (ASN Dinparbudpora)" : state.ssoRole === "mitra" ? "NIB-022010998412 (Sanggar & Ekraf)" : "3273011508990004 (Warga Nusantara)"
            }" />
          </div>
          <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px;">
            <button type="button" class="btn btn--outline" id="cancelSsoBtn">Batal</button>
            <button type="button" class="btn btn--primary" id="confirmSsoBtn">Otentikasi &amp; Lanjutkan →</button>
          </div>
        </div>
      `,
    });

    $$("[data-select-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.ssoRole = btn.dataset.selectRole;
        openSsoGatewayModal(targetAppId);
      });
    });

    $("#cancelSsoBtn")?.addEventListener("click", closeModal);
    $("#confirmSsoBtn")?.addEventListener("click", () => {
      const val = $("#ssoUserId")?.value || "Pengguna Terverifikasi";
      state.ssoSignedInAs = val;
      $("#topSsoBtn").innerHTML = `<span class="gov-badge-dot"></span><span>SSO Aktif</span>`;
      $("#navLaunchSsoBtn").textContent = "Sesi SSO Aktif";
      showToast(`Login SSO berhasil sebagai ${val}`);
      if (targetAppId) openAppLauncherModal(targetAppId);
      else closeModal();
    });
  }

  function openAppLauncherModal(appId) {
    const app = DATA.apps.find((a) => a.id === appId);
    if (!app) return;

    if (!state.ssoSignedInAs && app.audience === "asn") {
      openSsoGatewayModal(appId);
      return;
    }

    const sessionLabel = state.ssoSignedInAs ? `Sesi Terautentikasi: ${escHtml(state.ssoSignedInAs)}` : "Mode Akses Cepat Publik (Guest SSO)";

    let interactiveBody = "";
    if (app.previewType === "ticketing") {
      interactiveBody = `
        <div style="background:var(--wisata-100);padding:16px;border-radius:12px;margin-top:14px;">
          <h4 style="margin-bottom:10px;">Simulasi Layanan: Pemesanan E-Tiket Destinasi</h4>
          <div class="form-grid" style="grid-template-columns:1fr 120px;align-items:end;">
            <div class="field">
              <label for="simDest">Pilih Destinasi</label>
              <select id="simDest">
                <option value="15000">Pesisir Karang Nusantara (Rp 15.000)</option>
                <option value="20000">Desa Wisata Tenun Svarna (Rp 20.000)</option>
                <option value="25000">Lembah Hijau Kayangan (Rp 25.000)</option>
              </select>
            </div>
            <div class="field">
              <label for="simQty">Jumlah Tiket</label>
              <input id="simQty" type="number" min="1" max="20" value="2" />
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap;gap:10px;">
            <div style="font-weight:800;">Total Retribusi QRIS: <span id="simTicketTotal" style="color:var(--wisata-600);">Rp 30.000</span></div>
            <button type="button" class="btn btn--primary btn--sm" id="issueTicketBtn">Terbitkan Kode QR Tiket</button>
          </div>
          <div id="simTicketResult" style="margin-top:10px;font-size:12px;font-family:var(--font-mono);color:var(--civic-800);"></div>
        </div>
      `;
    } else if (app.previewType === "sports") {
      interactiveBody = `
        <div style="background:var(--olahraga-100);padding:16px;border-radius:12px;margin-top:14px;">
          <h4 style="margin-bottom:6px;">Simulasi Cepat E-SPORTA</h4>
          <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;">
            Lihat ketersediaan lapangan Stadion Utama, GOR Garuda, dan Kolam Renang secara langsung atau lanjut ke tab reservasi lapangan.
          </p>
          <button type="button" class="btn btn--primary btn--sm" id="jumpBookingBtn">Buka Jadwal &amp; Booking GOR →</button>
        </div>
      `;
    } else {
      interactiveBody = `
        <div style="background:var(--bg-subtle);padding:16px;border-radius:12px;margin-top:14px;">
          <h4 style="margin-bottom:8px;">Ringkasan Data Live (${escHtml(app.name)})</h4>
          <pre class="arch-code" style="margin:0;">${escHtml(JSON.stringify(app.samplePayload, null, 2))}</pre>
        </div>
      `;
    }

    openModal({
      eyebrow: `${app.code} • ${app.authMode}`,
      title: app.name,
      html: `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <span class="badge badge--online">● ${escHtml(app.status)} (${escHtml(app.latency)})</span>
          <span style="font-size:11px;font-family:var(--font-mono);color:var(--text-muted);">${sessionLabel}</span>
        </div>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;">${escHtml(app.description)}</p>
        <div style="font-size:12px;margin-bottom:10px;">
          <strong>Terintegrasi ke:</strong> ${app.connectedSystems.map((s) => `<span class="interop-tag">${escHtml(s)}</span>`).join(" ")}
        </div>
        ${interactiveBody}
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-top:14px;border-top:1px solid var(--border-subtle);flex-wrap:wrap;gap:10px;">
          <button type="button" class="btn btn--outline btn--sm" id="switchSsoFromModalBtn">Ganti Akun SSO</button>
          <button type="button" class="btn btn--gold btn--sm" id="inspectFromLauncherBtn">Lihat Spesifikasi API →</button>
        </div>
      `,
    });

    $("#simDest")?.addEventListener("change", updateTicketCalc);
    $("#simQty")?.addEventListener("input", updateTicketCalc);
    $("#issueTicketBtn")?.addEventListener("click", () => {
      const total = $("#simTicketTotal")?.textContent;
      const code = "TKT-" + Math.floor(100000 + Math.random() * 900000);
      $("#simTicketResult").textContent = `✓ Tiket Simulasi Terbit [${code}] • Status: SIAP QRIS (${total}) • Tersinkron ke SISPARNAS`;
      showToast(`E-Tiket simulasi ${code} berhasil dibuat.`);
    });
    $("#jumpBookingBtn")?.addEventListener("click", () => {
      closeModal();
      setSectorTab("olahraga");
      $("#bidang-urusan")?.scrollIntoView({ behavior: "smooth" });
    });
    $("#switchSsoFromModalBtn")?.addEventListener("click", () => openSsoGatewayModal(app.id));
    $("#inspectFromLauncherBtn")?.addEventListener("click", () => openApiInspectorModal(app.id));
  }

  function updateTicketCalc() {
    const price = Number($("#simDest")?.value || 15000);
    const qty = Math.max(1, Number($("#simQty")?.value || 1));
    const el = $("#simTicketTotal");
    if (el) el.textContent = formatRupiah(price * qty);
  }

  function openApiInspectorModal(appId) {
    const app = DATA.apps.find((a) => a.id === appId);
    if (!app) return;
    openModal({
      eyebrow: "SPESIFIKASI INTEROPERABILITAS SPBE",
      title: `Detail API: ${app.name}`,
      html: `
        <div class="form-grid" style="font-size:13px;">
          <div><strong>Endpoint Layanan:</strong><br /><code style="font-family:var(--font-mono);font-size:12px;color:var(--civic-700);">${escHtml(app.endpoint)}</code></div>
          <div><strong>Standar Autentikasi:</strong> ${escHtml(app.authMode)}</div>
          <div><strong>Ketersediaan / Sinkronisasi:</strong> ${escHtml(app.uptime)} • ${escHtml(app.lastSync)}</div>
          <div>
            <strong>Contoh Respons JSON (Gateway):</strong>
            <pre class="arch-code" style="margin-top:6px;">${escHtml(JSON.stringify(app.samplePayload, null, 2))}</pre>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="btn btn--primary btn--sm" id="launchFromApiBtn">Uji Buka Aplikasi</button>
          </div>
        </div>
      `,
    });
    $("#launchFromApiBtn")?.addEventListener("click", () => openAppLauncherModal(app.id));
  }

  /* ---- 6. SPBE Architecture Interactive Topology ---- */
  function renderArchitecture() {
    const upCol = $("#archUpstreamCol");
    const downCol = $("#archDownstreamCol");
    if (!upCol || !downCol) return;

    const upHeading = `<div class="arch-col__heading">1. Aplikasi Sektoral (Produsen Data)</div>`;
    const downHeading = `<div class="arch-col__heading">3. Sistem Nasional &amp; Lintas OPD</div>`;

    const selectedUp = DATA.architecture.upstream.find((n) => n.id === state.selectedArchNodeId);
    const selectedDown = DATA.architecture.downstream.find((n) => n.id === state.selectedArchNodeId);

    upCol.innerHTML =
      upHeading +
      DATA.architecture.upstream
        .map((node) => {
          const isSelected = state.selectedArchNodeId === node.id;
          const isConnected = selectedDown && selectedDown.connectedFrom.includes(node.id);
          return `
          <button type="button" class="arch-node ${isSelected ? "is-selected" : ""} ${isConnected ? "is-connected" : ""}" data-arch-node="${node.id}">
            <div>
              <span class="arch-node__title">${escHtml(node.title)}</span>
              <span class="arch-node__sub">${escHtml(node.sub)}</span>
            </div>
            <span aria-hidden="true">→</span>
          </button>`;
        })
        .join("");

    downCol.innerHTML =
      downHeading +
      DATA.architecture.downstream
        .map((node) => {
          const isSelected = state.selectedArchNodeId === node.id;
          const isConnected = selectedUp && selectedUp.connectsTo.includes(node.id);
          return `
          <button type="button" class="arch-node ${isSelected ? "is-selected" : ""} ${isConnected ? "is-connected" : ""}" data-arch-node="${node.id}">
            <div>
              <span class="arch-node__title">${escHtml(node.title)}</span>
              <span class="arch-node__sub">${escHtml(node.sub)}</span>
            </div>
            <span aria-hidden="true">⇄</span>
          </button>`;
        })
        .join("");

    $$("[data-arch-node]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedArchNodeId = btn.dataset.archNode;
        renderArchitecture();
      });
    });

    updateArchInspector(selectedUp, selectedDown);
  }

  function updateArchInspector(selectedUp, selectedDown) {
    if (selectedUp) {
      $("#inspectorTitle").textContent = selectedUp.title;
      $("#inspectorDesc").textContent = `Protokol: ${selectedUp.protocol} • Frekuensi: ${selectedUp.frequency}`;
      const targets = DATA.architecture.downstream.filter((d) => selectedUp.connectsTo.includes(d.id));
      $("#inspectorTargets").innerHTML = targets
        .map((t) => `<span class="badge badge--online">${escHtml(t.title)}</span>`)
        .join("");
      $("#inspectorCode").textContent = selectedUp.payload;
    } else if (selectedDown) {
      $("#inspectorTitle").textContent = selectedDown.title;
      $("#inspectorDesc").textContent = `Sistem Eksternal / Nasional (${selectedDown.sub}) menerima agregasi terstandar dari API Gateway Dinparbudpora.`;
      const sources = DATA.architecture.upstream.filter((u) => selectedDown.connectedFrom.includes(u.id));
      $("#inspectorTargets").innerHTML = sources
        .map((s) => `<span class="badge badge--spbe">${escHtml(s.title)}</span>`)
        .join("");
      $("#inspectorCode").textContent = JSON.stringify(
        {
          targetPortal: selectedDown.title,
          protocol: selectedDown.sub,
          upstreamSources: sources.map((s) => s.title),
          gatewayStatus: "CONNECTED_VERIFIED",
        },
        null,
        2
      );
    }
  }

  function initArchPingTest() {
    $("#runPingTestBtn")?.addEventListener("click", () => {
      const pill = $("#pingStatusPill");
      if (!pill) return;
      pill.innerHTML = `<span class="live-pill__dot"></span> MENGUJI 6 ENDPOINT NASIONAL...`;
      setTimeout(() => {
        const ms = Math.floor(29 + Math.random() * 16);
        pill.innerHTML = `<span class="live-pill__dot"></span> SEMUA JALUR OK • LATENSI ${ms}ms`;
        showToast(`Uji handshake API SPBE selesai: 6/6 simpul merespons (${ms}ms).`);
      }, 650);
    });
  }

  /* ---- 7. 4 Bidang Urusan Showcase & Sports Slot Booking ---- */
  function setSectorTab(sector) {
    if (!DATA.sectors[sector]) return;
    state.activeSectorTab = sector;
    $$("[data-sector-tab]").forEach((b) => b.classList.toggle("is-active", b.dataset.sectorTab === sector));
    renderSectorShowcase();
  }

  function renderSectorShowcase() {
    const container = $("#sectorShowcase");
    if (!container) return;
    const sec = DATA.sectors[state.activeSectorTab];
    if (!sec) return;

    let bookingHtml = "";
    if (state.activeSectorTab === "olahraga" && sec.venues) {
      const activeVenue = sec.venues.find((v) => v.id === state.selectedVenueId) || sec.venues[0];
      bookingHtml = `
        <div class="booking-panel" id="sportsBookingPanel">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
            <div>
              <span class="badge badge--olahraga" style="margin-bottom:6px;">Simulasi Live E-SPORTA</span>
              <h3 style="font-size:17px;">Cek Ketersediaan &amp; Booking Jadwal Sarana Olahraga Hari Ini</h3>
              <p style="font-size:12px;color:var(--text-secondary);">Tarif Transparan: <strong>${escHtml(activeVenue.rate)}</strong> • Pembayaran Cashless QRIS Pemda</p>
            </div>
            <select id="venueSelect" class="select-input" aria-label="Pilih Fasilitas Olahraga">
              ${sec.venues.map((v) => `<option value="${v.id}" ${v.id === activeVenue.id ? "selected" : ""}>${escHtml(v.name)}</option>`).join("")}
            </select>
          </div>
          <div class="booking-slots">
            ${activeVenue.slots
              .map((slot) => {
                const slotKey = `${activeVenue.id}|${slot.time}`;
                const isBookedByUser = state.bookedSlots.has(slotKey);
                const disabled = slot.status === "booked" || isBookedByUser;
                const statusText = isBookedByUser ? "Dipesan oleh Anda ✓" : slot.label;
                return `
                <button type="button" class="slot-btn" data-book-slot="${escHtml(slotKey)}" ${disabled ? "disabled" : ""}>
                  <div style="font-family:var(--font-mono);font-size:12px;font-weight:700;color:var(--civic-900);">${escHtml(slot.time)}</div>
                  <div style="font-size:11px;margin-top:4px;font-weight:700;color:${disabled ? "var(--text-muted)" : "var(--olahraga-600)"};">${escHtml(statusText)}</div>
                </button>`;
              })
              .join("")}
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="sector-banner">
        <div class="sector-banner__info">
          <span class="badge ${getSectorBadgeClass(state.activeSectorTab)}">${escHtml(sec.appSource)}</span>
          <h3 style="font-size:22px;">${escHtml(sec.title)}</h3>
          <p style="font-size:14px;color:var(--text-secondary);line-height:1.6;">${escHtml(sec.summary)}</p>
        </div>
        <div class="sector-banner__media">
          <img src="${escHtml(sec.image)}" alt="${escHtml(sec.title)}" loading="lazy" />
        </div>
      </div>

      <div class="sector-cards-grid">
        ${sec.items
          .map(
            (item) => `
          <div class="sector-item-card">
            <div>
              <div class="sector-item-card__head">
                <h4 class="sector-item-card__title">${escHtml(item.title)}</h4>
              </div>
              <span class="badge ${getSectorBadgeClass(state.activeSectorTab)}" style="margin:8px 0 10px;">${escHtml(item.badge)}</span>
              <div class="sector-item-card__meta">
                ${item.meta.map((m) => `<span>• ${escHtml(m)}</span>`).join("")}
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" class="btn btn--outline btn--sm" data-sector-action="${item.actionType}" data-app-id="${item.appId || ""}" data-item-title="${escHtml(item.title)}" data-price="${item.price || 0}">
                ${escHtml(item.actionLabel)} →
              </button>
            </div>
          </div>`
          )
          .join("")}
      </div>
      ${bookingHtml}
    `;

    $$("[data-sector-action]", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.sectorAction;
        if (type === "app" && btn.dataset.appId) {
          openAppLauncherModal(btn.dataset.appId);
        } else if (type === "ticket") {
          openAppLauncherModal("si-wisata");
        } else if (type === "agenda") {
          $("#berita-agenda")?.scrollIntoView({ behavior: "smooth" });
        } else if (type === "scrollBooking") {
          $("#sportsBookingPanel")?.scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    $("#venueSelect")?.addEventListener("change", (e) => {
      state.selectedVenueId = e.target.value;
      renderSectorShowcase();
    });

    $$("[data-book-slot]", container).forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.bookSlot;
        state.bookedSlots.add(key);
        const [, time] = key.split("|");
        renderSectorShowcase();
        showToast(`Slot ${time} berhasil dibooking (simulasi E-SPORTA). Kode QRIS siap diterbitkan.`);
      });
    });
  }

  function initSectorTabs() {
    $$("[data-sector-tab]").forEach((tab) => {
      tab.addEventListener("click", () => setSectorTab(tab.dataset.sectorTab));
    });
  }

  /* ---- 8. Satu Data Analytics & SVG Donut ---- */
  function renderAnalytics() {
    const dataset = DATA.analytics[state.selectedYear];
    if (!dataset) return;

    $("#kpiStrip").innerHTML = dataset.kpis
      .map(
        (k) => `
      <div class="kpi-card">
        <div class="kpi-card__label">${escHtml(k.label)}</div>
        <div class="kpi-card__val">${escHtml(k.value)}</div>
        <div class="kpi-card__trend">${escHtml(k.trend)}</div>
      </div>`
      )
      .join("");

    const maxVal = Math.max(...dataset.monthlyVisits.map((m) => m.val));
    $("#visitsBarChart").innerHTML = dataset.monthlyVisits
      .map((m) => {
        const hPct = Math.round((m.val / maxVal) * 145);
        return `
        <div class="bar-col">
          <span class="bar-col__value">${escHtml(m.label)}</span>
          <div class="bar-col__fill" style="height:${hPct}px;" title="${escHtml(m.month)}: ${escHtml(m.label)} wisatawan"></div>
          <span class="bar-col__label">${escHtml(m.month)}</span>
        </div>`;
      })
      .join("");

    // Render SVG Donut
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    const circles = dataset.integrationShare
      .map((seg) => {
        const dash = (seg.pct / 100) * circumference;
        const circle = `<circle cx="72" cy="72" r="${radius}" fill="none" stroke="${seg.color}" stroke-width="20" stroke-dasharray="${dash} ${circumference}" stroke-dashoffset="${-offset}" transform="rotate(-90 72 72)" />`;
        offset += dash;
        return circle;
      })
      .join("");

    $("#integrationDonut").innerHTML = `
      <svg width="144" height="144" viewBox="0 0 144 144" aria-label="Grafik proporsi transaksi API per bidang">
        ${circles}
        <text x="72" y="69" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="800" fill="#072630">100%</text>
        <text x="72" y="86" text-anchor="middle" font-size="10" fill="#64748b">Trafik API</text>
      </svg>
      <div class="donut-legend">
        ${dataset.integrationShare
          .map(
            (seg) => `
          <div class="legend-row">
            <span><span class="legend-dot" style="background:${seg.color};"></span>${escHtml(seg.label)}</span>
            <strong>${seg.pct}%</strong>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  function initAnalyticsFilter() {
    $$("[data-year]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.selectedYear = btn.dataset.year;
        $$("[data-year]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderAnalytics();
      });
    });
  }

  /* ---- 9. News & Agenda ---- */
  function renderNewsAndAgenda() {
    const newsGrid = $("#newsGrid");
    const agendaList = $("#agendaList");
    if (!newsGrid || !agendaList) return;

    const filtered = DATA.news.filter((n) => state.newsFilter === "all" || n.sector === state.newsFilter);

    newsGrid.innerHTML = filtered
      .map(
        (n) => `
      <article class="news-card">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <span class="badge ${getSectorBadgeClass(n.sector)}">${escHtml(n.sectorLabel)}</span>
            <span style="font-size:11px;color:var(--text-muted);">${escHtml(n.date)}</span>
          </div>
          <h3 class="news-card__title">${escHtml(n.title)}</h3>
          <p style="font-size:12px;color:var(--text-secondary);margin-top:8px;line-height:1.55;">${escHtml(n.excerpt)}</p>
        </div>
        <div>
          <button type="button" class="btn btn--outline btn--sm" data-read-news="${n.id}">Baca Selengkapnya →</button>
        </div>
      </article>`
      )
      .join("");

    $$("[data-read-news]", newsGrid).forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = DATA.news.find((x) => x.id === btn.dataset.readNews);
        if (!item) return;
        openModal({
          eyebrow: `SIARAN PERS • ${item.sectorLabel.toUpperCase()} • ${item.date}`,
          title: item.title,
          html: `<p style="font-size:14px;line-height:1.75;color:var(--text-secondary);">${escHtml(item.body)}</p>`,
        });
      });
    });

    agendaList.innerHTML = DATA.agenda
      .map(
        (a) => `
      <div class="agenda-item">
        <div class="agenda-date">
          <span class="agenda-date__day">${escHtml(a.day)}</span>
          <span class="agenda-date__mon">${escHtml(a.mon)}</span>
        </div>
        <div style="min-width:0;">
          <div style="font-size:13px;font-weight:800;line-height:1.35;">${escHtml(a.title)}</div>
          <div style="font-size:11px;color:var(--civic-700);font-weight:700;margin-top:3px;">${escHtml(a.sector)}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${escHtml(a.location)} • ${escHtml(a.time)}</div>
        </div>
      </div>`
      )
      .join("");
  }

  function initNewsFilters() {
    $$("[data-news-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.newsFilter = btn.dataset.newsFilter;
        $$("[data-news-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
        renderNewsAndAgenda();
      });
    });
  }

  /* ---- 10. PPID Documents & Partner Integration / Aspirasi Form ---- */
  function renderDocuments() {
    const list = $("#docList");
    if (!list) return;
    list.innerHTML = DATA.documents
      .map(
        (doc) => `
      <div class="doc-row">
        <div>
          <div style="font-size:13px;font-weight:800;">${escHtml(doc.title)}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${escHtml(doc.category)} • ${escHtml(doc.size)}</div>
        </div>
        <button type="button" class="btn btn--outline btn--sm" data-open-doc="${doc.id}">Pratinjau</button>
      </div>`
      )
      .join("");

    $$("[data-open-doc]", list).forEach((btn) => {
      btn.addEventListener("click", () => openDocModal(btn.dataset.openDoc));
    });
  }

  function openDocModal(docId) {
    const doc = DATA.documents.find((d) => d.id === docId);
    if (!doc) return;
    openModal({
      eyebrow: `PPID • ${doc.category}`,
      title: doc.title,
      html: `
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.65;margin-bottom:16px;">${escHtml(doc.summary)}</p>
        <div style="background:var(--bg-subtle);padding:14px;border-radius:10px;font-size:12px;font-family:var(--font-mono);margin-bottom:16px;">
          Berkas: ${escHtml(doc.id)}.pdf • Ukuran: ${escHtml(doc.size)} • Tahun Terbit: ${escHtml(doc.year)} • Status: Informasi Terbuka Publik
        </div>
        <button type="button" class="btn btn--primary btn--sm" id="mockDownloadDocBtn">Unduh Dokumen (Simulasi)</button>
      `,
    });
    $("#mockDownloadDocBtn")?.addEventListener("click", () => {
      showToast(`Simulasi unduhan dokumen "${doc.title}" dimulai.`);
      closeModal();
    });
  }

  function openAspirasiOrPartnerModal() {
    openModal({
      eyebrow: "LAYANAN TERPADU • INTEGRASI API & SP4N-LAPOR!",
      title: "Pengajuan Integrasi Aplikasi Mitra / Aspirasi Publik",
      html: `
        <form id="partnerForm" class="form-grid">
          <div class="field">
            <label for="reqType">Jenis Pengajuan</label>
            <select id="reqType">
              <option value="api">Pengajuan Sandbox API / Integrasi SSO Mitra (Destinasi / EO / OPD)</option>
              <option value="aspirasi">Pengaduan &amp; Aspirasi Layanan Publik (Terhubung SP4N-LAPOR!)</option>
              <option value="ppid">Permohonan Informasi Publik (PPID)</option>
            </select>
          </div>
          <div class="field">
            <label for="reqOrg">Nama Instansi / Komunitas / Pemohon</label>
            <input id="reqOrg" type="text" required placeholder="Contoh: Pengelola Desa Wisata Svarna / Warga" />
          </div>
          <div class="field">
            <label for="reqEmail">Email / Nomor WhatsApp Aktif</label>
            <input id="reqEmail" type="email" required placeholder="nama@instansi.go.id" />
          </div>
          <div class="field">
            <label for="reqNotes">Rincian Kebutuhan Integrasi atau Aspirasi</label>
            <textarea id="reqNotes" rows="3" required placeholder="Jelaskan endpoint yang dibutuhkan atau kendala layanan yang ingin dilaporkan..."></textarea>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="btn btn--outline" id="cancelPartnerForm">Batal</button>
            <button type="submit" class="btn btn--primary">Kirim Pengajuan →</button>
          </div>
        </form>
      `,
    });

    $("#cancelPartnerForm")?.addEventListener("click", closeModal);
    $("#partnerForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const ticket = "REG-" + Math.floor(10000 + Math.random() * 90000);
      closeModal();
      showToast(`Pengajuan terkirim dengan nomor tiket #${ticket}. Tim SPBE/PPID akan memproses dalam 1x24 jam.`);
    });
  }

  function openMaklumatModal() {
    openModal({
      eyebrow: "STANDAR PELAYANAN PUBLIK",
      title: "Maklumat Pelayanan Dinparbudpora",
      html: `
        <div style="border-left:4px solid var(--gold-500);padding-left:16px;font-size:14px;line-height:1.7;color:var(--text-secondary);">
          "Dengan ini kami menyatakan sanggup menyelenggarakan pelayanan informasi publik dan layanan digital terintegrasi pada bidang Pariwisata, Kebudayaan, Kepemudaan dan Olahraga sesuai standar pelayanan yang telah ditetapkan, secara transparan, akuntabel, bebas pungutan liar, serta siap menerima sanksi sesuai peraturan perundang-undangan apabila tidak menepati janji."
        </div>
        <div style="margin-top:16px;font-size:12px;color:var(--text-muted);">
          Indeks Kepuasan Masyarakat (IKM) Tahun 2026: <strong>91.40 (Sangat Baik)</strong>
        </div>
      `,
    });
  }

  /* ---- Global Modal & Button Wiring ---- */
  function initGlobalButtons() {
    $("#modalCloseBtn")?.addEventListener("click", closeModal);
    $("#modalBackdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "modalBackdrop") closeModal();
    });

    $("#topSsoBtn")?.addEventListener("click", () => openSsoGatewayModal());
    $("#navLaunchSsoBtn")?.addEventListener("click", () => openSsoGatewayModal());
    $("#mobileSsoBtn")?.addEventListener("click", () => {
      $("#mobileDrawer").hidden = true;
      openSsoGatewayModal();
    });

    $("#openAspirasiBtn")?.addEventListener("click", openAspirasiOrPartnerModal);
    $("#openPartnerIntegrateBtn")?.addEventListener("click", openAspirasiOrPartnerModal);
    $("#ctaIntegrateBtn")?.addEventListener("click", openAspirasiOrPartnerModal);
    $("#ctaMaklumatBtn")?.addEventListener("click", openMaklumatModal);
  }

  /* ---- Boot ---- */
  document.addEventListener("DOMContentLoaded", () => {
    initTopbar();
    initNavigation();
    initSearch();
    initAppFilters();
    renderApps();
    renderArchitecture();
    initArchPingTest();
    initSectorTabs();
    renderSectorShowcase();
    initAnalyticsFilter();
    renderAnalytics();
    initNewsFilters();
    renderNewsAndAgenda();
    renderDocuments();
    initGlobalButtons();
  });
})();
