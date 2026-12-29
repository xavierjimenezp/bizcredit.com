(() => {
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 3200);
  }

  // Mobile navigation
  const menuToggle = document.querySelector('.bc-menu-toggle');
  const nav = document.getElementById('bc-nav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Interactive B2B Credit-Limit & Net-Terms Calculator
  const calcRoot = document.getElementById('credit-calculator');
  if (calcRoot) {
    const revSlider = document.getElementById('calc-revenue');
    const spendSlider = document.getElementById('calc-spend');
    const revDisplay = document.getElementById('revenue-display');
    const spendDisplay = document.getElementById('spend-display');
    const tierButtons = Array.from(calcRoot.querySelectorAll('[data-tier]'));
    const termButtons = Array.from(calcRoot.querySelectorAll('[data-terms]'));
    const earlyToggle = document.getElementById('early-pay-toggle');

    const outLimit = document.getElementById('out-credit-limit');
    const outLimitRatio = document.getElementById('out-limit-ratio');
    const outWC = document.getElementById('out-working-capital');
    const outWCNote = document.getElementById('out-wc-note');
    const outFeeBox = document.getElementById('out-fee-box');
    const outFeeLabel = document.getElementById('out-fee-label');
    const outFeeValue = document.getElementById('out-fee-value');
    const outFeeNote = document.getElementById('out-fee-note');
    const outUtilPct = document.getElementById('out-util-pct');
    const outUtilBar = document.getElementById('out-util-bar');
    const outUtilStatus = document.getElementById('out-util-status');
    const outHeadroom = document.getElementById('out-headroom');
    const outScheduleTag = document.getElementById('out-schedule-tag');
    const outMilestones = document.getElementById('out-milestones');

    // Hero live card elements
    const heroTierPill = document.getElementById('hero-tier-pill');
    const heroArcPath = document.getElementById('hero-arc-path');
    const heroLimitVal = document.getElementById('hero-limit-value');
    const heroUtilCaption = document.getElementById('hero-util-caption');
    const heroWCVal = document.getElementById('hero-wc-value');
    const heroTermsVal = document.getElementById('hero-terms-value');

    const TIERS = {
      A: { label: 'Tier A Prime', revRatio: 0.135, baseRate30: 0.009, maxCap: 3500000 },
      B: { label: 'Tier B Growth', revRatio: 0.10, baseRate30: 0.0155, maxCap: 2250000 },
      C: { label: 'Tier C Emerging', revRatio: 0.072, baseRate30: 0.0235, maxCap: 1200000 },
    };

    const state = {
      revenue: Number(revSlider.value),
      spend: Number(spendSlider.value),
      tier: 'A',
      terms: 60,
      earlyPay: false,
    };

    const fmtCurrency = (value) =>
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(value);

    const fmtCompact = (value) => {
      if (value >= 1000000) {
        const m = value / 1000000;
        return `$${Number.isInteger(m) ? m : m.toFixed(2).replace(/0$/, '')}M`;
      }
      return fmtCurrency(value);
    };

    function renderCalculator() {
      const tierCfg = TIERS[state.tier];
      const rawLimit = Math.min(tierCfg.maxCap, Math.round((state.revenue * tierCfg.revRatio) / 5000) * 5000);
      const recommendedLimit = Math.max(25000, rawLimit);

      const effectiveDays = state.earlyPay ? 10 : state.terms;
      const workingCapital = Math.round(state.spend * (state.terms / 30));
      const activeExposure = state.earlyPay
        ? Math.round(state.spend * 0.55)
        : Math.round(state.spend * (state.terms / 30));
      const utilizationPct = Math.min(100, Math.round((activeExposure / recommendedLimit) * 100));
      const headroom = Math.max(0, recommendedLimit - activeExposure);

      const cycleFactor = state.terms / 30;
      const effectiveRate = tierCfg.baseRate30 * cycleFactor;
      const estimatedFee = Math.round(workingCapital * effectiveRate);
      const earlyDiscountSavings = Math.round(state.spend * 0.02);

      // Update slider readouts
      revDisplay.textContent = fmtCurrency(state.revenue);
      spendDisplay.textContent = `${fmtCurrency(state.spend)} / mo`;

      // Update primary KPIs
      outLimit.textContent = fmtCurrency(recommendedLimit);
      outLimitRatio.textContent = `${(tierCfg.revRatio * 100).toFixed(1)}% of annual revenue · ${tierCfg.label}`;
      outWC.textContent = fmtCurrency(workingCapital);
      outWCNote.textContent = `Float retained across Net-${state.terms} cycle`;

      if (state.earlyPay) {
        outFeeBox.classList.add('is-savings');
        outFeeLabel.textContent = '2/10 Early-Pay Savings';
        outFeeValue.textContent = `+${fmtCurrency(earlyDiscountSavings)}/mo`;
        outFeeNote.textContent = `2.00% invoice rebate · ${fmtCurrency(earlyDiscountSavings * 12)} annualized`;
      } else {
        outFeeBox.classList.remove('is-savings');
        outFeeLabel.textContent = 'Estimated Cycle Fee';
        outFeeValue.textContent = fmtCurrency(estimatedFee);
        outFeeNote.textContent = `${(effectiveRate * 100).toFixed(2)}% effective rate for Net-${state.terms}`;
      }

      // Utilization bar
      outUtilPct.textContent = `${utilizationPct}%`;
      outUtilBar.style.width = `${utilizationPct}%`;
      outUtilBar.classList.toggle('is-warn', utilizationPct >= 70 && utilizationPct < 90);
      outUtilBar.classList.toggle('is-high', utilizationPct >= 90);

      if (utilizationPct >= 90) {
        outUtilStatus.textContent = 'Near ceiling — consider tiered limit expansion';
      } else if (utilizationPct >= 70) {
        outUtilStatus.textContent = 'Active utilization — monitor seasonal spikes';
      } else {
        outUtilStatus.textContent = 'Healthy liquidity buffer';
      }
      outHeadroom.textContent = `${fmtCurrency(headroom)} available headroom`;

      // Sync Hero preview card
      if (heroTierPill) heroTierPill.textContent = tierCfg.label;
      if (heroLimitVal) heroLimitVal.textContent = fmtCompact(recommendedLimit);
      if (heroUtilCaption) heroUtilCaption.textContent = `${utilizationPct}% projected utilization`;
      if (heroWCVal) heroWCVal.textContent = fmtCompact(workingCapital);
      if (heroTermsVal) heroTermsVal.textContent = state.earlyPay ? '2/10 Net-30' : `Net-${state.terms}`;
      if (heroArcPath) {
        const arcLength = 276.46;
        const offset = arcLength * (1 - Math.max(0.06, utilizationPct / 100));
        heroArcPath.style.strokeDashoffset = offset.toFixed(1);
        heroArcPath.style.stroke = utilizationPct >= 90 ? '#ef6c5b' : utilizationPct >= 70 ? '#e8b34a' : '#e0a749';
      }

      // Update 3-milestone payment schedule
      const midDay = Math.round(state.terms / 2);
      const netTotal = state.earlyPay
        ? state.spend - earlyDiscountSavings
        : state.spend + Math.round(state.spend * effectiveRate);

      outScheduleTag.textContent = state.earlyPay
        ? '2/10 Net-30 Early Settlement'
        : `Net-${state.terms} Standard Draw`;

      const milestones = state.earlyPay
        ? [
            {
              step: 'Milestone 01 · Day 0',
              title: 'PO Approval & Instant Disbursement',
              desc: `Supplier funded ${fmtCurrency(state.spend)} immediately upon verified invoice upload.`,
              amount: '$0 due today',
            },
            {
              step: 'Milestone 02 · Day 10',
              title: '2% Early-Pay Discount Window',
              desc: `Settle via ACH within ${effectiveDays} days to capture ${fmtCurrency(earlyDiscountSavings)} rebate.`,
              amount: `${fmtCurrency(netTotal)} net due`,
            },
            {
              step: 'Milestone 03 · Day 30',
              title: 'Fallback Standard Maturity',
              desc: 'If early window is skipped, standard invoice balance clears automatically on Day 30.',
              amount: `${fmtCurrency(state.spend)} fallback`,
            },
          ]
        : [
            {
              step: 'Milestone 01 · Day 0',
              title: 'Invoice Issuance & PO Clearance',
              desc: `Draw ${fmtCurrency(state.spend)} against ${fmtCompact(recommendedLimit)} approved facility.`,
              amount: '$0 due today',
            },
            {
              step: `Milestone 02 · Day ${midDay}`,
              title: 'Mid-Cycle Exposure Checkpoint',
              desc: `Working capital float of ${fmtCurrency(workingCapital)} active across trade ledger.`,
              amount: `${fmtCurrency(state.spend)} carried`,
            },
            {
              step: `Milestone 03 · Day ${state.terms}`,
              title: 'Maturity ACH Settlement',
              desc: 'Automated debit clears principal plus cycle fee and restores full headroom.',
              amount: `${fmtCurrency(netTotal)} settled`,
            },
          ];

      outMilestones.innerHTML = '';
      milestones.forEach((m) => {
        const card = document.createElement('article');
        card.className = 'bc-milestone';

        const stepEl = document.createElement('span');
        stepEl.className = 'bc-ms-step';
        stepEl.textContent = m.step;

        const titleEl = document.createElement('strong');
        titleEl.textContent = m.title;

        const descEl = document.createElement('p');
        descEl.textContent = m.desc;

        const amtEl = document.createElement('em');
        amtEl.textContent = m.amount;

        card.append(stepEl, titleEl, descEl, amtEl);
        outMilestones.appendChild(card);
      });
    }

    revSlider.addEventListener('input', () => {
      state.revenue = Number(revSlider.value);
      renderCalculator();
    });

    spendSlider.addEventListener('input', () => {
      state.spend = Number(spendSlider.value);
      renderCalculator();
    });

    tierButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tier = btn.dataset.tier;
        tierButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle('active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        renderCalculator();
      });
    });

    termButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.terms = Number(btn.dataset.terms);
        termButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle('active', active);
          other.setAttribute('aria-pressed', String(active));
        });
        renderCalculator();
      });
    });

    earlyToggle.addEventListener('click', () => {
      state.earlyPay = !state.earlyPay;
      earlyToggle.setAttribute('aria-pressed', String(state.earlyPay));
      renderCalculator();
      showToast(state.earlyPay ? '2/10 Net 30 early-pay savings modeled' : `Switched to standard Net-${state.terms} schedule`);
    });

    renderCalculator();
  }

  // Simulated Ledger Lookup (/api/demo)
  const form = document.getElementById('demo-search');
  const typeInput = document.getElementById('search-type');
  const queryInput = document.getElementById('search-query');
  const resultsEl = document.getElementById('search-results');
  const ledgerTabs = Array.from(document.querySelectorAll('.bc-ledger-tab'));

  function renderLedgerResults(payload) {
    if (!resultsEl) return;
    resultsEl.hidden = false;
    resultsEl.innerHTML = '';

    const bar = document.createElement('div');
    bar.className = 'bc-results-bar';
    const left = document.createElement('div');
    const eyebrow = document.createElement('span');
    eyebrow.className = 'bc-results-eyebrow';
    eyebrow.textContent = 'SIMULATED SEARCH';
    const heading = document.createElement('h4');
    heading.textContent = `${payload.label} · ${payload.type}${payload.query ? ` — “${payload.query}”` : ''}`;
    left.append(eyebrow, heading);

    const count = document.createElement('span');
    count.className = 'bc-results-count';
    count.textContent = `${payload.results.length} records`;
    bar.append(left, count);

    const grid = document.createElement('div');
    grid.className = 'bc-results-grid';

    payload.results.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'bc-result-card';

      const top = document.createElement('div');
      top.className = 'bc-result-top';
      const badge = document.createElement('span');
      badge.className = 'bc-result-badge';
      badge.textContent = item.badge;
      const price = document.createElement('strong');
      price.className = 'bc-result-price';
      price.textContent = item.price;
      top.append(badge, price);

      const name = document.createElement('h5');
      name.textContent = item.name;
      const provider = document.createElement('p');
      provider.className = 'bc-result-provider';
      provider.textContent = item.provider;
      const detail = document.createElement('p');
      detail.className = 'bc-result-detail';
      detail.textContent = item.detail;

      const foot = document.createElement('div');
      foot.className = 'bc-result-foot';
      const meta = document.createElement('span');
      meta.textContent = item.meta;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bc-select-btn';
      btn.textContent = 'Review ↗';
      btn.addEventListener('click', () => showToast(`Simulated record selected: ${item.name}`));
      foot.append(meta, btn);

      card.append(top, name, provider, detail, foot);
      grid.appendChild(card);
    });

    resultsEl.append(bar, grid);
  }

  async function runLedgerQuery() {
    if (!form || !typeInput) return;
    const params = new URLSearchParams({
      type: typeInput.value,
      query: queryInput ? queryInput.value.trim() : '',
    });
    try {
      const response = await fetch(`${form.dataset.apiUrl}?${params.toString()}`);
      if (!response.ok) return;
      const payload = await response.json();
      renderLedgerResults(payload);
    } catch (_err) {
      showToast('Unable to refresh local demo ledger.');
    }
  }

  ledgerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      if (typeInput) typeInput.value = tab.dataset.searchType;
      ledgerTabs.forEach((other) => {
        const active = other === tab;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      runLedgerQuery();
    });
  });

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      runLedgerQuery();
    });
  }

  document.querySelectorAll('.bc-select-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Simulated record selected: ${btn.dataset.resultName || 'Account'}`);
    });
  });
})();
