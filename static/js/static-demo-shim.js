(() => {
  const SITE_DEMO = {"demo_label": "Trade credit ledger", "demo_preset_only": false, "demo_types": [{"id": "limits", "label": "Credit Limits"}, {"id": "terms", "label": "Net Terms"}, {"id": "exposure", "label": "AR Exposure"}], "demo_items": [{"name": "Meridian Industrial Supply · Revolving Line", "provider": "Underwriting Desk · Tier A Prime", "detail": "Approved B2B trade line backed by 36 months of zero-delinquency trade history.", "price": "$450,000 limit", "meta": "Facility CR-410 · 28% utilized", "badge": "Tier A Prime", "types": ["limits"]}, {"name": "Juniper Wholesale Foods · Seasonal Line", "provider": "Underwriting Desk · Tier B Growth", "detail": "Flexible wholesale purchasing limit with automated Q4 seasonal uplift.", "price": "$185,000 limit", "meta": "Facility CR-418 · 44% utilized", "badge": "Approved", "types": ["limits"]}, {"name": "Alder & Co. Packaging · Trade Credit", "provider": "Underwriting Desk · Tier A Prime", "detail": "Dedicated corrugated and fulfillment supply line with instant PO clearance.", "price": "$320,000 limit", "meta": "Facility CR-425 · 19% utilized", "badge": "Prime Line", "types": ["limits"]}, {"name": "Meridian Industrial · 2/10 Net 60 Schedule", "provider": "Terms Desk · Institutional", "detail": "60-day trade window with optional 2% discount for wire settlement within 10 days.", "price": "Net 60", "meta": "Schedule TR-204 · Active", "badge": "Early-Pay Eligible", "types": ["terms"]}, {"name": "Juniper Wholesale · Standard Net 30", "provider": "Terms Desk · Commercial", "detail": "Standard 30-day invoice cycle synced to automated ACH collection on maturity.", "price": "Net 30", "meta": "Schedule TR-211 · Active", "badge": "Auto-ACH", "types": ["terms"]}, {"name": "Northport Fabrication · Extended Net 90", "provider": "Terms Desk · Enterprise", "detail": "Extended 90-day capital equipment terms with staged milestone verification.", "price": "Net 90", "meta": "Schedule TR-219 · Active", "badge": "Milestone", "types": ["terms"]}, {"name": "Meridian Industrial · Open Receivables", "provider": "Risk & Exposure · Ledger", "detail": "Four current invoices with $324,000 immediate headroom remaining on facility.", "price": "$126,000 open", "meta": "Exposure EX-801 · Current", "badge": "Within Policy", "types": ["exposure"]}, {"name": "Juniper Wholesale · Aging Snapshot", "provider": "Risk & Exposure · Ledger", "detail": "Balanced 0–30 day receivables bucket flagged for routine quarterly limit increase.", "price": "$81,400 open", "meta": "Exposure EX-809 · Review", "badge": "Growth Review", "types": ["exposure"]}, {"name": "Northport Fabrication · Reserve Headroom", "provider": "Risk & Exposure · Ledger", "detail": "Conservative utilization ratio preserving cash liquidity for upcoming raw steel orders.", "price": "$218,500 free", "meta": "Exposure EX-814 · Healthy", "badge": "Low Risk", "types": ["exposure"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
