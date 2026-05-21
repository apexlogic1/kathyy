// Barangay Management System (BMS Portal)
// Provides sidebar navigation + add/save forms.

(function () {
  const LS_KEYS = {
    officials: 'bms_officials_v1',
    residents: 'bms_residents_v1',
    blotter: 'bms_blotter_v1',
    settings: 'bms_settings_v1',
    reports: 'bms_reports_v1'
  };

  function $(id) {
    return document.getElementById(id);
  }

  function safeParse(json, fallback) {
    try {
      const v = JSON.parse(json);
      return v ?? fallback;
    } catch {
      return fallback;
    }
  }

  function load(key, fallback) {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return safeParse(raw, fallback);
  }

  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const state = {
    officials: load(LS_KEYS.officials, []),
    residents: load(LS_KEYS.residents, []),
    blotter: load(LS_KEYS.blotter, []),
    settings: load(LS_KEYS.settings, { barangay: '', adminName: '' }),
    reports: load(LS_KEYS.reports, { lastSavedAt: null, summary: '' })
  };

  function updateDateTime() {
    const now = new Date();

    const dateOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    const formattedDate = now.toLocaleDateString('en-US', dateOptions);

    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
    const formattedTime = now.toLocaleTimeString('en-US', timeOptions);

    const dateEl = $('current-date');
    const timeEl = $('current-time');
    if (dateEl) dateEl.textContent = formattedDate;
    if (timeEl) timeEl.textContent = formattedTime;
  }

  function setActiveNav(viewKey) {
    document.querySelectorAll('.nav-item').forEach((li) => {
      li.classList.remove('active');
    });

    document.querySelectorAll('.nav-item[data-view]').forEach((li) => {
      if (li.getAttribute('data-view') === viewKey) li.classList.add('active');
    });
  }

  function showView(viewKey) {
    const viewMap = {
      dashboard: 'view-dashboard',
      newResident: 'view-newResident',
      officials: 'view-officials',
      blotter: 'view-blotter',
      residentList: 'view-residentList',
      reports: 'view-reports',
      settings: 'view-settings'
    };

    Object.values(viewMap).forEach((id) => {
      const el = $(id);
      if (el) el.style.display = 'none';
    });

    const targetId = viewMap[viewKey];
    const target = $(targetId);
    if (target) target.style.display = '';

    setActiveNav(viewKey);
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '<')
      .replaceAll('>', '>')
      .replaceAll('"', '"')
      .replaceAll("'", '&#039;');
  }

  function renderOfficialsTable() {
    const tbody = document.querySelector('#view-dashboard table.data-table tbody');
    if (!tbody) return;

    const rows = state.officials.slice(0, 6);
    tbody.innerHTML = '';

    if (rows.length === 0) {
      for (let i = 0; i < 6; i++) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td></td><td></td><td></td>';
        tbody.appendChild(tr);
      }
      return;
    }

    for (const o of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(o.fullName || '')}</td>
        <td>${escapeHtml(o.committee || '')}</td>
        <td>${escapeHtml(o.position || '')}</td>
      `;
      tbody.appendChild(tr);
    }

    // pad to 6 rows to keep layout stable
    while (tbody.children.length < 6) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td></td><td></td><td></td>';
      tbody.appendChild(tr);
    }
  }

  function renderResidentsTables() {
    // view-officials (Resident Records)
    const tbodyRecords = $('tbody-residents-records');
    if (tbodyRecords) {
      if (state.residents.length === 0) {
        tbodyRecords.innerHTML = '<tr><td colspan="3" class="muted">No residents yet.</td></tr>';
      } else {
        tbodyRecords.innerHTML = '';
        for (const r of state.residents) {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${escapeHtml(r.fullName || '')}</td>
            <td>${escapeHtml(r.address || '')}</td>
            <td>${escapeHtml(r.gender || '')}</td>
          `;
          tbodyRecords.appendChild(tr);
        }
      }
    }

    // view-residentList (Residents List)
    const tbodyList = $('tbody-residents-list');
    if (tbodyList) {
      if (state.residents.length === 0) {
        tbodyList.innerHTML = '<tr><td colspan="3" class="muted">No residents yet.</td></tr>';
      } else {
        tbodyList.innerHTML = '';
        for (const r of state.residents) {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${escapeHtml(r.fullName || '')}</td>
            <td>${escapeHtml(r.address || '')}</td>
            <td>${escapeHtml(r.gender || '')}</td>
          `;
          tbodyList.appendChild(tr);
        }
      }
    }

    // Update stats on dashboard
    const totalEl = document.querySelector('#view-dashboard #view-dashboard .stat-card:nth-child(1) h2');
    // (The above selector is fragile; use known headings)
    const dashSection = $('view-dashboard');
    if (dashSection) {
      const statCards = dashSection.querySelectorAll('.stat-card');
      if (statCards && statCards.length >= 4) {
        const male = state.residents.filter((r) => (r.gender || '').toLowerCase() === 'male').length;
        const female = state.residents.filter((r) => (r.gender || '').toLowerCase() === 'female').length;
        const total = state.residents.length;
        const voters = total; // demo mapping

        const values = [total, male, female, voters];
        statCards.forEach((card, idx) => {
          const h2 = card.querySelector('h2');
          if (h2) h2.textContent = values[idx] != null ? String(values[idx]) : '';
        });
      }
    }
  }

  function renderBlotterTables() {
    const tbody = $('tbody-blotter-records');
    if (!tbody) return;

    if (state.blotter.length === 0) {
      tbody.innerHTML = '<tr><td colspan="2" class="muted">No blotter records yet.</td></tr>';
    } else {
      tbody.innerHTML = '';
      for (const b of state.blotter) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${escapeHtml(b.title || '')}</td>
          <td>${escapeHtml(b.status || '')}</td>
        `;
        tbody.appendChild(tr);
      }
    }

    // Update dashboard blotter counts (demo based on status)
    const dash = $('view-dashboard');
    if (dash) {
      const cards = dash.querySelectorAll('.blotter-card');
      // settled,sched,unsched,unsettled order matches existing HTML
      const settled = state.blotter.filter((b) => b.status === 'Settled').length;
      const scheduled = state.blotter.filter((b) => b.status === 'Scheduled').length;
      const unscheduled = state.blotter.filter((b) => b.status === 'Unscheduled').length;
      const unsettled = state.blotter.filter((b) => b.status === 'Unsettled').length;

      const nums = [settled, scheduled, unscheduled, unsettled];
      cards.forEach((c, idx) => {
        const h3 = c.querySelector('h3');
        if (h3) h3.textContent = String(nums[idx] ?? '');
      });
    }
  }

  function renderSettings() {
    const barangay = $('settings-barangay');
    const adminName = $('settings-admin');
    if (barangay) barangay.value = state.settings.barangay || '';
    if (adminName) adminName.value = state.settings.adminName || '';
  }

  function bindEvents() {
    // Sidebar navigation
    document.querySelectorAll('[data-nav]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const viewKey = a.getAttribute('data-nav');
        if (!viewKey || viewKey === 'logout') {
          // Demo logout: clear views only (do not clear data)
          showView('dashboard');
          return;
        }
        showView(viewKey);
      });
    });

    // Add official
    const btnAddOfficial = $('btn-add-official');
    if (btnAddOfficial) {
      btnAddOfficial.addEventListener('click', () => {
        const fullName = $('official-fullName')?.value?.trim();
        const committee = $('official-committee')?.value?.trim();
        const position = $('official-position')?.value?.trim();

        if (!fullName || !committee || !position) {
          alert('Please fill Official Full Name, Committee, and Barangay Position.');
          return;
        }

        state.officials.push({
          id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
          fullName,
          committee,
          position
        });

        save(LS_KEYS.officials, state.officials);
        renderOfficialsTable();

        $('official-fullName').value = '';
        $('official-committee').value = '';
        $('official-position').value = '';

        // Also update dashboard immediately
        showView('dashboard');
      });
    }

    // Add resident
    const btnAddResident = $('btn-add-resident');
    if (btnAddResident) {
      btnAddResident.addEventListener('click', () => {
        const fullName = $('resident-fullName')?.value?.trim();
        const address = $('resident-address')?.value?.trim();
        const gender = $('resident-gender')?.value?.trim();

        if (!fullName || !address || !gender) {
          alert('Please fill Resident Full Name, Address, and Gender.');
          return;
        }

        state.residents.push({
          id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
          fullName,
          address,
          gender
        });

        save(LS_KEYS.residents, state.residents);
        renderResidentsTables();

        $('resident-fullName').value = '';
        $('resident-address').value = '';
        $('resident-gender').value = '';

        showView('residentList');
      });
    }

    // Add blotter
    const btnAddBlotter = $('btn-add-blotter');
    if (btnAddBlotter) {
      btnAddBlotter.addEventListener('click', () => {
        const title = $('blotter-title')?.value?.trim();
        const status = $('blotter-status')?.value?.trim();

        if (!title || !status) {
          alert('Please fill Blotter Case Title and Status.');
          return;
        }

        state.blotter.push({
          id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
          title,
          status
        });

        save(LS_KEYS.blotter, state.blotter);
        renderBlotterTables();

        $('blotter-title').value = '';
        $('blotter-status').value = 'Settled';

        showView('blotter');
      });
    }

    // Save blotter records
    const btnSaveBlotter = $('btn-save-blotter');
    if (btnSaveBlotter) {
      btnSaveBlotter.addEventListener('click', () => {
        save(LS_KEYS.blotter, state.blotter);
        alert('Blotter Records saved!');
      });
    }

    // Save resident list
    const btnSaveResidentList = $('btn-save-residentList');
    if (btnSaveResidentList) {
      btnSaveResidentList.addEventListener('click', () => {
        save(LS_KEYS.residents, state.residents);
        alert('Resident List saved!');
      });
    }

    // Save reports
    const btnSaveReports = $('btn-save-reports');
    if (btnSaveReports) {
      btnSaveReports.addEventListener('click', () => {
        const total = state.residents.length;
        const male = state.residents.filter((r) => (r.gender || '').toLowerCase() === 'male').length;
        const female = state.residents.filter((r) => (r.gender || '').toLowerCase() === 'female').length;
        const settled = state.blotter.filter((b) => b.status === 'Settled').length;
        const scheduled = state.blotter.filter((b) => b.status === 'Scheduled').length;
        const unscheduled = state.blotter.filter((b) => b.status === 'Unscheduled').length;
        const unsettled = state.blotter.filter((b) => b.status === 'Unsettled').length;

        const summary = [
          `Residents: ${total} (Male: ${male}, Female: ${female})`,
          `Blotter: Settled ${settled}, Scheduled ${scheduled}, Unscheduled ${unscheduled}, Unsettled ${unsettled}`
        ].join('\n');

        state.reports = {
          lastSavedAt: new Date().toISOString(),
          summary
        };

        save(LS_KEYS.reports, state.reports);

        const out = $('reports-output');
        if (out) out.textContent = summary;

        alert('Reports saved!');
      });
    }

    // Save settings
    const btnSaveSettings = $('btn-save-settings');
    if (btnSaveSettings) {
      btnSaveSettings.addEventListener('click', () => {
        const barangay = $('settings-barangay')?.value?.trim() || '';
        const adminName = $('settings-admin')?.value?.trim() || '';

        state.settings = { barangay, adminName };
        save(LS_KEYS.settings, state.settings);

        alert('Settings saved!');
      });
    }
  }

  // Init
  document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    renderOfficialsTable();
    renderResidentsTables();
    renderBlotterTables();
    renderSettings();
    bindEvents();

    // default view
    showView('dashboard');

    // tick date/time
    setInterval(updateDateTime, 1000);
  });
})();

