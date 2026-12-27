/* VhalxWalled Demo / Simulasi — Local-only interactive state */
(function () {
  'use strict';

  const STORAGE_KEY = 'vhalxwalled_demo_state_v1';
  const THEME_KEY = 'vhalxwalled_demo_theme_v1';
  const WALLET_ID = 'VW-DEMO-0827-9410';
  const INITIAL_BALANCE = 7263742;

  const DEFAULT_STATE = () => ({
    balance: INITIAL_BALANCE,
    hideBalance: false,
    pockets: [
      { id: 'pk-1', name: 'Liburan Akhir Tahun', emoji: '✈️', saved: 1250000, target: 3000000 },
      { id: 'pk-2', name: 'Dana Darurat Demo', emoji: '🛡️', saved: 2400000, target: 5000000 },
      { id: 'pk-3', name: 'Wishlist Gadget', emoji: '🎧', saved: 650000, target: 1500000 }
    ],
    transactions: [
      {
        id: 'VW-TX-9012',
        title: 'Pendapatan Proyek UI (Demo)',
        counterparty: 'Studio Kreatif Fiktif',
        category: 'Pemasukan',
        type: 'in',
        amount: 4500000,
        date: '2026-12-26T14:20:00',
        note: 'Pembayaran simulasi proyek desain'
      },
      {
        id: 'VW-TX-9011',
        title: 'Top Up Saldo Simulasi',
        counterparty: 'Sumber Demo Lokal',
        category: 'Top Up',
        type: 'in',
        amount: 3500000,
        date: '2026-12-25T10:05:00',
        note: 'Isi saldo awal demo VhalxWalled'
      },
      {
        id: 'VW-TX-9010',
        title: 'Kedai Kopi Senja (Fiktif)',
        counterparty: 'Merchant Demo #104',
        category: 'Makanan & Minuman',
        type: 'out',
        amount: 84000,
        date: '2026-12-25T16:40:00',
        note: '2 Es kopi susu demo'
      },
      {
        id: 'VW-TX-9009',
        title: 'Transfer ke Raka Pratama',
        counterparty: 'VW-DEMO-1142-3081',
        category: 'Transfer',
        type: 'out',
        amount: 350000,
        date: '2026-12-24T19:15:00',
        note: 'Patungan makan malam fiktif'
      },
      {
        id: 'VW-TX-9008',
        title: 'Tagihan Internet Rumah Demo',
        counterparty: 'Provider Fiktif Net',
        category: 'Tagihan',
        type: 'out',
        amount: 215000,
        date: '2026-12-23T09:30:00',
        note: 'Periode Desember 2026 (simulasi)'
      },
      {
        id: 'VW-TX-9007',
        title: 'Belanja Minimarket Demo',
        counterparty: 'Toko Serba Ada Fiktif',
        category: 'Belanja',
        type: 'out',
        amount: 87258,
        date: '2026-12-22T18:10:00',
        note: 'Kebutuhan harian (data simulasi)'
      }
    ],
    notifications: [
      {
        id: 'n-1',
        title: 'Selamat datang di VhalxWalled Demo',
        text: 'Saldo awal simulasi sebesar Rp 7.263.742 siap dicoba. Semua transaksi bersifat fiktif.',
        time: 'Baru saja'
      },
      {
        id: 'n-2',
        title: 'Tips Eksplorasi',
        text: 'Coba fitur Top Up, Transfer, Bayar, atau Kantong Target. Data tersimpan di browser kamu.',
        time: 'Info Demo'
      }
    ]
  });

  const CATEGORY_COLORS = {
    'Makanan & Minuman': '#18a572',
    Transfer: '#0f4c45',
    Tagihan: '#d97706',
    Belanja: '#2563eb',
    Kantong: '#0d9488',
    Lainnya: '#64748b'
  };

  let state = loadState();
  let activeFilter = 'all';
  let searchQuery = '';
  let toastTimer = null;

  // DOM refs
  const balanceEl = document.getElementById('balance-display');
  const incomeEl = document.getElementById('stat-income');
  const expenseEl = document.getElementById('stat-expense');
  const eyeOpenIcon = document.getElementById('icon-eye-open');
  const eyeOffIcon = document.getElementById('icon-eye-off');
  const txListEl = document.getElementById('tx-list');
  const txCountEl = document.getElementById('tx-count');
  const pocketsListEl = document.getElementById('pockets-list');
  const breakdownEl = document.getElementById('category-breakdown');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const toastEl = document.getElementById('toast');
  const notifDot = document.getElementById('notif-dot');

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE();
      const parsed = JSON.parse(raw);
      if (typeof parsed.balance !== 'number' || !Array.isArray(parsed.transactions)) {
        return DEFAULT_STATE();
      }
      return parsed;
    } catch {
      return DEFAULT_STATE();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }

  function formatRupiah(amount) {
    return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return iso;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function genTxId() {
    return 'VW-TX-' + Math.floor(100000 + Math.random() * 900000);
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 2800);
  }

  function openModal(title, htmlContent) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modalBackdrop.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalBackdrop.classList.add('hidden');
    modalBody.innerHTML = '';
    document.body.style.overflow = '';
  }

  function render() {
    // Balance & mask
    balanceEl.textContent = state.hideBalance ? 'Rp ••••••••' : formatRupiah(state.balance);
    eyeOpenIcon.classList.toggle('hidden', state.hideBalance);
    eyeOffIcon.classList.toggle('hidden', !state.hideBalance);

    // Totals
    const totalIncome = state.transactions
      .filter((t) => t.type === 'in')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = state.transactions
      .filter((t) => t.type === 'out')
      .reduce((sum, t) => sum + t.amount, 0);

    incomeEl.textContent = state.hideBalance ? 'Rp ••••••' : formatRupiah(totalIncome);
    expenseEl.textContent = state.hideBalance ? 'Rp ••••••' : formatRupiah(totalExpense);

    renderPockets();
    renderBreakdown(totalExpense);
    renderTransactions();
  }

  function renderPockets() {
    if (!state.pockets.length) {
      pocketsListEl.innerHTML = '<div class="empty-state">Belum ada kantong target demo.</div>';
      return;
    }

    pocketsListEl.innerHTML = state.pockets
      .map((pk) => {
        const pct = Math.min(100, Math.round((pk.saved / Math.max(1, pk.target)) * 100));
        return `
          <div class="pocket-item">
            <div class="pocket-top">
              <div class="pocket-name-wrap">
                <span class="pocket-emoji" aria-hidden="true">${escapeHtml(pk.emoji)}</span>
                <div>
                  <div class="pocket-name">${escapeHtml(pk.name)}</div>
                  <div class="pocket-meta">
                    ${state.hideBalance ? 'Rp ••••••' : formatRupiah(pk.saved)} / ${formatRupiah(pk.target)} (${pct}%)
                  </div>
                </div>
              </div>
              <button class="pocket-add-btn" type="button" data-pocket-id="${escapeHtml(pk.id)}">
                + Isi
              </button>
            </div>
            <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join('');

    pocketsListEl.querySelectorAll('[data-pocket-id]').forEach((btn) => {
      btn.addEventListener('click', () => openFundPocketModal(btn.dataset.pocketId));
    });
  }

  function renderBreakdown(totalExpense) {
    const map = {};
    state.transactions
      .filter((t) => t.type === 'out')
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });

    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    if (!entries.length || totalExpense === 0) {
      breakdownEl.innerHTML = '<div class="empty-state">Belum ada transaksi keluar demo.</div>';
      return;
    }

    breakdownEl.innerHTML = entries
      .map(([cat, amount]) => {
        const pct = Math.round((amount / totalExpense) * 100);
        const color = CATEGORY_COLORS[cat] || CATEGORY_COLORS.Lainnya;
        return `
          <div class="breakdown-item">
            <div class="breakdown-row">
              <span class="breakdown-cat">${escapeHtml(cat)}</span>
              <span class="breakdown-val">${state.hideBalance ? '••••' : formatRupiah(amount)} &bull; ${pct}%</span>
            </div>
            <div class="breakdown-bar">
              <div class="breakdown-fill" style="width:${pct}%; background:${color}"></div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderTransactions() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = state.transactions.filter((tx) => {
      if (activeFilter !== 'all' && tx.type !== activeFilter) return false;
      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.counterparty.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.id.toLowerCase().includes(q)
      );
    });

    txCountEl.textContent = `${filtered.length} transaksi`;

    if (!filtered.length) {
      txListEl.innerHTML = '<div class="empty-state">Tidak ada transaksi simulasi yang cocok.</div>';
      return;
    }

    txListEl.innerHTML = filtered
      .map((tx) => {
        const sign = tx.type === 'in' ? '+' : '-';
        const arrow = tx.type === 'in' ? '↓' : '↑';
        return `
          <button class="tx-row" type="button" data-tx-id="${escapeHtml(tx.id)}">
            <span class="tx-icon ${tx.type}" aria-hidden="true">${arrow}</span>
            <span style="min-width:0">
              <span class="tx-title" style="display:block">${escapeHtml(tx.title)}</span>
              <span class="tx-meta" style="display:block">${escapeHtml(tx.category)} &bull; ${formatDate(tx.date)}</span>
            </span>
            <span class="tx-amount ${tx.type}">${sign}${formatRupiah(tx.amount)}</span>
          </button>
        `;
      })
      .join('');

    txListEl.querySelectorAll('[data-tx-id]').forEach((row) => {
      row.addEventListener('click', () => {
        const tx = state.transactions.find((item) => item.id === row.dataset.txId);
        if (tx) openReceiptModal(tx);
      });
    });
  }

  function openReceiptModal(tx) {
    const sign = tx.type === 'in' ? '+' : '-';
    const statusLabel = tx.type === 'in' ? 'Dana Masuk (Simulasi)' : 'Berhasil (Simulasi)';
    openModal(
      'Detail Transaksi Demo',
      `
        <div class="receipt-box">
          <div class="receipt-stamp">BUKTI SIMULASI &bull; TIDAK SAH SEBAGAI BUKTI BAYAR</div>
          <div class="receipt-amount">${sign}${formatRupiah(tx.amount)}</div>
          <div class="receipt-row"><span>Status</span><strong>${statusLabel}</strong></div>
          <div class="receipt-row"><span>ID Referensi</span><strong>${escapeHtml(tx.id)}</strong></div>
          <div class="receipt-row"><span>Transaksi</span><strong>${escapeHtml(tx.title)}</strong></div>
          <div class="receipt-row"><span>Pihak Terkait</span><strong>${escapeHtml(tx.counterparty)}</strong></div>
          <div class="receipt-row"><span>Kategori</span><strong>${escapeHtml(tx.category)}</strong></div>
          <div class="receipt-row"><span>Waktu</span><strong>${formatDate(tx.date)}</strong></div>
          <div class="receipt-row"><span>Catatan</span><strong>${escapeHtml(tx.note || '-')}</strong></div>
        </div>
      `
    );
  }

  function openTopUpModal() {
    const presets = [50000, 100000, 250000, 500000, 1000000, 2000000];
    openModal(
      'Top Up Saldo Simulasi',
      `
        <form id="form-topup" class="form-stack">
          <div class="field">
            <label>Pilih nominal cepat (fiktif)</label>
            <div class="preset-grid">
              ${presets
                .map(
                  (v) =>
                    `<button type="button" class="preset-btn" data-preset="${v}">${formatRupiah(v)}</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="field">
            <label for="topup-amount">Atau masukkan nominal (Rp)</label>
            <input id="topup-amount" type="number" min="1000" step="1000" value="250000" required />
          </div>
          <div class="field">
            <label for="topup-source">Sumber Simulasi</label>
            <select id="topup-source">
              <option value="Generator Saldo Demo">Generator Saldo Demo</option>
              <option value="Transfer Virtual Fiktif">Transfer Virtual Fiktif</option>
              <option value="Voucher Demo">Voucher Demo</option>
            </select>
          </div>
          <p id="topup-err" class="form-error hidden"></p>
          <button type="submit" class="btn-primary">Tambah Saldo Demo</button>
        </form>
      `
    );

    const amountInput = document.getElementById('topup-amount');
    modalBody.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        amountInput.value = btn.dataset.preset;
        modalBody.querySelectorAll('.preset-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    document.getElementById('form-topup').addEventListener('submit', (e) => {
      e.preventDefault();
      const amt = Math.floor(Number(amountInput.value));
      const errEl = document.getElementById('topup-err');
      if (!amt || amt < 1000) {
        errEl.textContent = 'Nominal minimal simulasi adalah Rp 1.000.';
        errEl.classList.remove('hidden');
        return;
      }
      if (amt > 1000000000) {
        errEl.textContent = 'Batas maksimal per top up simulasi adalah Rp 1.000.000.000.';
        errEl.classList.remove('hidden');
        return;
      }

      const source = document.getElementById('topup-source').value;
      const tx = {
        id: genTxId(),
        title: 'Top Up Saldo Simulasi',
        counterparty: source,
        category: 'Top Up',
        type: 'in',
        amount: amt,
        date: new Date().toISOString(),
        note: 'Top up fiktif melalui mode demo'
      };
      state.balance += amt;
      state.transactions.unshift(tx);
      saveState();
      render();
      openReceiptModal(tx);
      showToast(`Top up simulasi +${formatRupiah(amt)} berhasil`);
    });
  }

  function openTransferModal() {
    openModal(
      'Transfer Simulasi',
      `
        <form id="form-transfer" class="form-stack">
          <div class="field">
            <label for="tf-name">Nama Penerima (Fiktif)</label>
            <input id="tf-name" type="text" placeholder="Contoh: Raka Pratama" maxlength="40" required />
          </div>
          <div class="field">
            <label for="tf-amount">Nominal Transfer (Saldo: ${formatRupiah(state.balance)})</label>
            <input id="tf-amount" type="number" min="1000" step="1000" placeholder="100000" required />
          </div>
          <div class="field">
            <label for="tf-note">Catatan (Opsional)</label>
            <input id="tf-note" type="text" placeholder="Contoh: Patungan kopi demo" maxlength="60" />
          </div>
          <p id="tf-err" class="form-error hidden"></p>
          <button type="submit" class="btn-primary">Kirim Transfer Demo</button>
        </form>
      `
    );

    document.getElementById('form-transfer').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('tf-name').value.trim();
      const amt = Math.floor(Number(document.getElementById('tf-amount').value));
      const note = document.getElementById('tf-note').value.trim();
      const errEl = document.getElementById('tf-err');

      if (!name) {
        errEl.textContent = 'Masukkan nama penerima fiktif.';
        errEl.classList.remove('hidden');
        return;
      }
      if (!amt || amt < 1000) {
        errEl.textContent = 'Nominal minimal Rp 1.000.';
        errEl.classList.remove('hidden');
        return;
      }
      if (amt > state.balance) {
        errEl.textContent = 'Saldo simulasi tidak mencukupi.';
        errEl.classList.remove('hidden');
        return;
      }

      const tx = {
        id: genTxId(),
        title: `Transfer ke ${name}`,
        counterparty: 'Akun Demo Tujuan',
        category: 'Transfer',
        type: 'out',
        amount: amt,
        date: new Date().toISOString(),
        note: note || 'Transfer antar akun demo'
      };
      state.balance -= amt;
      state.transactions.unshift(tx);
      saveState();
      render();
      openReceiptModal(tx);
      showToast(`Transfer simulasi ${formatRupiah(amt)} selesai`);
    });
  }

  function openPayModal() {
    openModal(
      'Bayar Tagihan Demo',
      `
        <form id="form-pay" class="form-stack">
          <div class="field">
            <label for="pay-cat">Kategori Tagihan Fiktif</label>
            <select id="pay-cat">
              <option value="Tagihan|Listrik Demo">Listrik Rumah Demo</option>
              <option value="Tagihan|Internet Demo">Internet Fiber Demo</option>
              <option value="Makanan & Minuman|Kafe Demo">Pesan Makanan Demo</option>
              <option value="Belanja|Toko Online Demo">Belanja Online Demo</option>
            </select>
          </div>
          <div class="field">
            <label for="pay-amount">Nominal Tagihan (Saldo: ${formatRupiah(state.balance)})</label>
            <input id="pay-amount" type="number" min="1000" step="1000" value="75000" required />
          </div>
          <div class="field">
            <label for="pay-note">Catatan</label>
            <input id="pay-note" type="text" placeholder="Pembayaran simulasi" maxlength="60" />
          </div>
          <p id="pay-err" class="form-error hidden"></p>
          <button type="submit" class="btn-primary">Bayar Sekarang (Simulasi)</button>
        </form>
      `
    );

    document.getElementById('form-pay').addEventListener('submit', (e) => {
      e.preventDefault();
      const [category, label] = document.getElementById('pay-cat').value.split('|');
      const amt = Math.floor(Number(document.getElementById('pay-amount').value));
      const note = document.getElementById('pay-note').value.trim();
      const errEl = document.getElementById('pay-err');

      if (!amt || amt < 1000) {
        errEl.textContent = 'Nominal minimal Rp 1.000.';
        errEl.classList.remove('hidden');
        return;
      }
      if (amt > state.balance) {
        errEl.textContent = 'Saldo simulasi tidak mencukupi.';
        errEl.classList.remove('hidden');
        return;
      }

      const tx = {
        id: genTxId(),
        title: `Pembayaran ${label}`,
        counterparty: 'Merchant Simulasi',
        category,
        type: 'out',
        amount: amt,
        date: new Date().toISOString(),
        note: note || 'Transaksi tagihan fiktif'
      };
      state.balance -= amt;
      state.transactions.unshift(tx);
      saveState();
      render();
      openReceiptModal(tx);
      showToast(`Pembayaran demo ${formatRupiah(amt)} tercatat`);
    });
  }

  function openReceiveModal() {
    openModal(
      'Terima Dana (ID Demo)',
      `
        <div class="receive-card">
          <div class="demo-qr-placeholder" aria-label="Bukan kode QR asli">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9"/>
              <path d="M12 8v4m0 4h.01" stroke-linecap="round"/>
            </svg>
            <span>NON-AKTIF<br/>Bukan Kode QRIS / Pembayaran Asli</span>
          </div>
          <div>
            <div class="panel-subtitle">ID Akun Demo VhalxWalled</div>
            <div class="receive-id">${WALLET_ID}</div>
          </div>
          <button id="modal-copy-id" type="button" class="btn-primary">Salin ID Demo</button>
        </div>
      `
    );

    document.getElementById('modal-copy-id').addEventListener('click', copyWalletId);
  }

  function openAddPocketModal() {
    openModal(
      'Buat Kantong Target Demo',
      `
        <form id="form-pocket" class="form-stack">
          <div class="field">
            <label for="pk-name">Nama Kantong</label>
            <input id="pk-name" type="text" placeholder="Contoh: Jalan-jalan Demo" maxlength="30" required />
          </div>
          <div class="field">
            <label for="pk-emoji">Ikon</label>
            <select id="pk-emoji">
              <option value="🎯">🎯 Target</option>
              <option value="✈️">✈️ Liburan</option>
              <option value="💻">💻 Laptop</option>
              <option value="☕">☕ Nongkrong</option>
              <option value="🎁">🎁 Hadiah</option>
            </select>
          </div>
          <div class="field">
            <label for="pk-target">Target Nominal (Rp)</label>
            <input id="pk-target" type="number" min="50000" step="10000" value="1000000" required />
          </div>
          <button type="submit" class="btn-primary">Simpan Kantong Demo</button>
        </form>
      `
    );

    document.getElementById('form-pocket').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('pk-name').value.trim();
      const emoji = document.getElementById('pk-emoji').value;
      const target = Math.max(50000, Math.floor(Number(document.getElementById('pk-target').value)));
      if (!name) return;

      state.pockets.push({
        id: 'pk-' + Date.now(),
        name,
        emoji,
        saved: 0,
        target
      });
      saveState();
      render();
      closeModal();
      showToast(`Kantong "${name}" dibuat`);
    });
  }

  function openFundPocketModal(pocketId) {
    const pk = state.pockets.find((p) => p.id === pocketId);
    if (!pk) return;

    openModal(
      `Isi ${pk.name}`,
      `
        <form id="form-fund-pk" class="form-stack">
          <div class="field">
            <label for="fund-amount">Nominal dari Saldo Simulasi (${formatRupiah(state.balance)})</label>
            <input id="fund-amount" type="number" min="10000" step="10000" value="100000" required />
          </div>
          <p id="fund-err" class="form-error hidden"></p>
          <button type="submit" class="btn-primary">Pindahkan ke Kantong Demo</button>
        </form>
      `
    );

    document.getElementById('form-fund-pk').addEventListener('submit', (e) => {
      e.preventDefault();
      const amt = Math.floor(Number(document.getElementById('fund-amount').value));
      const errEl = document.getElementById('fund-err');
      if (!amt || amt < 10000) {
        errEl.textContent = 'Minimal pemindahan Rp 10.000.';
        errEl.classList.remove('hidden');
        return;
      }
      if (amt > state.balance) {
        errEl.textContent = 'Saldo simulasi tidak mencukupi.';
        errEl.classList.remove('hidden');
        return;
      }

      state.balance -= amt;
      pk.saved += amt;
      state.transactions.unshift({
        id: genTxId(),
        title: `Setor ke ${pk.name}`,
        counterparty: 'Kantong Target Demo',
        category: 'Kantong',
        type: 'out',
        amount: amt,
        date: new Date().toISOString(),
        note: 'Alokasi dana simulasi internal'
      });
      saveState();
      render();
      closeModal();
      showToast(`Berhasil menambah ${formatRupiah(amt)} ke ${pk.name}`);
    });
  }

  function openNotificationsModal() {
    notifDot.classList.add('hidden');
    openModal(
      'Notifikasi Demo',
      `<div class="form-stack">
        ${state.notifications
          .map(
            (n) => `
              <div class="pocket-item">
                <div class="pocket-top">
                  <strong class="pocket-name">${escapeHtml(n.title)}</strong>
                  <span class="pocket-meta">${escapeHtml(n.time)}</span>
                </div>
                <p class="panel-subtitle" style="margin:0">${escapeHtml(n.text)}</p>
              </div>
            `
          )
          .join('')}
      </div>`
    );
  }

  function copyWalletId() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(WALLET_ID)
        .then(() => showToast('ID Demo disalin: ' + WALLET_ID))
        .catch(() => showToast('ID Demo: ' + WALLET_ID));
    } else {
      showToast('ID Demo: ' + WALLET_ID);
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    document.getElementById('icon-moon').classList.toggle('hidden', isDark);
    document.getElementById('icon-sun').classList.toggle('hidden', !isDark);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }

  // Event bindings
  document.getElementById('btn-toggle-balance').addEventListener('click', () => {
    state.hideBalance = !state.hideBalance;
    saveState();
    render();
  });

  document.getElementById('btn-copy-id').addEventListener('click', copyWalletId);
  document.getElementById('btn-notif').addEventListener('click', openNotificationsModal);
  document.getElementById('btn-add-pocket').addEventListener('click', openAddPocketModal);

  document.getElementById('btn-theme').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    state = DEFAULT_STATE();
    saveState();
    render();
    showToast('Data simulasi direset ke Rp 7.263.742');
  });

  document.getElementById('action-topup').addEventListener('click', openTopUpModal);
  document.getElementById('action-transfer').addEventListener('click', openTransferModal);
  document.getElementById('action-pay').addEventListener('click', openPayModal);
  document.getElementById('action-receive').addEventListener('click', openReceiveModal);

  document.getElementById('tx-search').addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderTransactions();
  });

  document.querySelectorAll('.pill[data-filter]').forEach((pill) => {
    pill.addEventListener('click', () => {
      activeFilter = pill.dataset.filter;
      document.querySelectorAll('.pill[data-filter]').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      renderTransactions();
    });
  });

  document.getElementById('modal-close').addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalBackdrop.classList.contains('hidden')) closeModal();
  });

  // Init theme & render
  let savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    savedTheme = 'light';
  }
  applyTheme(savedTheme);
  render();
})();
