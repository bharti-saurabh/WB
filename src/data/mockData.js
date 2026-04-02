// ─── Warner Bros Ad Ops – Mock Data ──────────────────────────────────────────

export const KPI_SUMMARY = {
  totalAlerts: 47,
  critical: 8,
  warning: 21,
  info: 18,
  revenueAtRisk: 2340000,   // USD
  falloutRate: 12.4,        // %
  affectedOrders: 134,
  avgResolutionMin: 38,
};

// ─── Alert Categories ─────────────────────────────────────────────────────────
export const CATEGORIES = {
  INVENTORY: "Inventory Mapping",
  TARGETING: "Audience Targeting",
  DELIVERY: "Ad Delivery",
  ORDER: "Order Placement",
  CREATIVE: "Creative / Format",
};

// ─── Severity ─────────────────────────────────────────────────────────────────
export const SEVERITY = { CRITICAL: "critical", WARNING: "warning", INFO: "info" };

// ─── Alerts ───────────────────────────────────────────────────────────────────
export const ALERTS = [
  {
    id: "ALT-001",
    severity: SEVERITY.CRITICAL,
    category: CATEGORIES.INVENTORY,
    title: "Inventory Slot Overbooking – HBO Max Prime Block",
    summary:
      "271 ad orders targeting the 8–10 PM primetime linear block on HBO Max are competing for 140 available slots, causing a 48% fallout rate.",
    timestamp: "2026-04-02T07:14:00Z",
    platform: "HBO Max / Linear",
    affectedOrders: 131,
    revenueAtRisk: 870000,
    status: "open",
    rootCause: {
      headline: "Inventory oversell: avail count desync between Sales CRM and Ad Server",
      description:
        "The Sales CRM (FreeWheel Order Manager) reported 271 available impressions for the primetime block. However, the ad server (FreeWheel Core) had already pre-allocated 140 of those slots to guaranteed deals that closed 6 hours earlier. The delta was not propagated back to the CRM due to a webhook failure on the order-sync service.",
      steps: [
        {
          time: "2026-04-01T18:00:00Z",
          event: "Guaranteed deal batch (140 slots) closed in FreeWheel Core",
          system: "FreeWheel Core",
          type: "info",
        },
        {
          time: "2026-04-01T18:04:00Z",
          event: "Webhook POST /inventory/sync returned 504 Gateway Timeout",
          system: "Order-Sync Service",
          type: "error",
        },
        {
          time: "2026-04-01T18:05:00Z",
          event: "Retry exhausted after 3 attempts; event dropped from queue",
          system: "Order-Sync Service",
          type: "error",
        },
        {
          time: "2026-04-01T19:30:00Z",
          event: "Sales team books 131 additional orders against stale avail count",
          system: "Sales CRM",
          type: "warning",
        },
        {
          time: "2026-04-02T07:14:00Z",
          event: "Delivery engine detects conflict; raises CRITICAL alert ALT-001",
          system: "Alert Engine",
          type: "error",
        },
      ],
      affectedDimensions: [
        { label: "Network", value: "HBO Max Linear" },
        { label: "Daypart", value: "Prime (20:00–22:00 ET)" },
        { label: "Ad Format", value: "30s Pre-roll, 15s Mid-roll" },
        { label: "Conflicting Orders", value: "131 non-guaranteed orders" },
      ],
      fixes: [
        {
          priority: "Immediate",
          action:
            "Pause the 131 non-guaranteed orders and notify account managers to renegotiate delivery windows.",
        },
        {
          priority: "Short-term",
          action:
            "Re-enable and harden the order-sync webhook with a dead-letter queue so failed events are retried reliably.",
        },
        {
          priority: "Long-term",
          action:
            "Implement bi-directional real-time inventory locking between CRM and ad server before order confirmation.",
        },
      ],
    },
  },

  {
    id: "ALT-002",
    severity: SEVERITY.CRITICAL,
    category: CATEGORIES.TARGETING,
    title: "Identity Graph Desync – Cross-Device Audience Segment WBDP-4421",
    summary:
      "Segment WBDP-4421 ('Superhero Fans 18-34') resolving 0 matched devices on CTV after LiveRamp identity graph refresh.",
    timestamp: "2026-04-02T05:52:00Z",
    platform: "Max (CTV)",
    affectedOrders: 22,
    revenueAtRisk: 430000,
    status: "open",
    rootCause: {
      headline: "LiveRamp RampID namespace collision after schema v3.1 migration",
      description:
        "During the weekly LiveRamp identity graph refresh, the RampID namespace for Warner Bros Discovery's CTV publisher seat was accidentally remapped to a legacy namespace used by a deprecated linear TV partner. All device IDs for segment WBDP-4421 now resolve to null on the CTV graph, causing zero-match targeting and complete delivery failure for 22 orders.",
      steps: [
        {
          time: "2026-04-01T22:00:00Z",
          event: "LiveRamp weekly identity graph refresh started",
          system: "LiveRamp",
          type: "info",
        },
        {
          time: "2026-04-01T23:14:00Z",
          event: "Schema v3.1 migration applied; CTV publisher seat ID remapped incorrectly",
          system: "LiveRamp",
          type: "error",
        },
        {
          time: "2026-04-02T00:00:00Z",
          event: "New graph activated; segment WBDP-4421 match rate drops from 94% → 0%",
          system: "DMP / Audience Platform",
          type: "error",
        },
        {
          time: "2026-04-02T04:00:00Z",
          event: "Delivery engine reports 0 eligible devices for 22 CTV orders",
          system: "FreeWheel Core",
          type: "warning",
        },
        {
          time: "2026-04-02T05:52:00Z",
          event: "Alert ALT-002 raised: segment match rate below threshold (5%)",
          system: "Alert Engine",
          type: "error",
        },
      ],
      affectedDimensions: [
        { label: "Segment", value: "WBDP-4421 – Superhero Fans 18-34" },
        { label: "Platform", value: "Max CTV" },
        { label: "Identity Partner", value: "LiveRamp" },
        { label: "Previous Match Rate", value: "94%" },
        { label: "Current Match Rate", value: "0%" },
      ],
      fixes: [
        {
          priority: "Immediate",
          action:
            "Roll back LiveRamp graph to the prior version (snapshot 2026-03-26) for the WBD CTV publisher seat.",
        },
        {
          priority: "Short-term",
          action:
            "Temporarily switch WBDP-4421 targeting to contextual keywords ('superhero', 'DC', 'Marvel') to restore partial delivery.",
        },
        {
          priority: "Long-term",
          action:
            "Implement pre-activation match-rate validation gate: block graph activation if any segment drops >20% match rate.",
        },
      ],
    },
  },

  {
    id: "ALT-003",
    severity: SEVERITY.WARNING,
    category: CATEGORIES.DELIVERY,
    title: "Pacing Under-delivery – Discovery+ Lifestyle Campaign #DC-88812",
    summary:
      "Campaign DC-88812 is pacing at 41% of expected delivery rate with 3 days remaining, risking make-good obligations.",
    timestamp: "2026-04-02T06:30:00Z",
    platform: "Discovery+",
    affectedOrders: 5,
    revenueAtRisk: 185000,
    status: "open",
    rootCause: {
      headline: "Frequency cap set too aggressively; exhausting reach pool in <12 hours",
      description:
        "The campaign's frequency cap was configured at 1 ad per user per 24 hours (1/24h). Given the small defined audience size (~180K unique users) and the daily impression goal of 540K, each user would need to be served 3 times per day. The 1/24h cap makes this mathematically impossible, creating a permanent under-delivery state.",
      steps: [
        {
          time: "2026-03-30T09:00:00Z",
          event: "Campaign DC-88812 activated with freq cap 1/24h, daily goal 540K imps",
          system: "Campaign Manager",
          type: "info",
        },
        {
          time: "2026-03-30T21:00:00Z",
          event: "Reach pool exhausted after 180K impressions served (33% of daily goal)",
          system: "FreeWheel Core",
          type: "warning",
        },
        {
          time: "2026-03-31T00:00:00Z",
          event: "Daily cap resets; pattern repeats for days 2–3",
          system: "FreeWheel Core",
          type: "warning",
        },
        {
          time: "2026-04-02T06:00:00Z",
          event: "Pacing monitor detects cumulative delivery at 41% of goal",
          system: "Pacing Monitor",
          type: "warning",
        },
        {
          time: "2026-04-02T06:30:00Z",
          event: "Alert ALT-003 raised: under-delivery risk with <72h remaining",
          system: "Alert Engine",
          type: "warning",
        },
      ],
      affectedDimensions: [
        { label: "Campaign", value: "DC-88812 – Lifestyle Q2" },
        { label: "Audience Size", value: "180,000 unique users" },
        { label: "Daily Impression Goal", value: "540,000" },
        { label: "Frequency Cap", value: "1 per user / 24h (too restrictive)" },
        { label: "Required Freq to Hit Goal", value: "3 per user / 24h" },
        { label: "Current Pacing", value: "41%" },
      ],
      fixes: [
        {
          priority: "Immediate",
          action:
            "Raise frequency cap to 3/24h to allow the required impressions per user to hit daily delivery goals.",
        },
        {
          priority: "Short-term",
          action:
            "Expand audience by loosening age/interest targeting to broaden the reach pool above 500K users.",
        },
        {
          priority: "Long-term",
          action:
            "Add pre-flight pacing feasibility check: block activation if (audience_size × freq_cap) < daily_impression_goal.",
        },
      ],
    },
  },

  {
    id: "ALT-004",
    severity: SEVERITY.WARNING,
    category: CATEGORIES.ORDER,
    title: "Ad Order Stuck in Pending – Turner Sports Live Event #TS-20240",
    summary:
      "Order TS-20240 for the NBA Playoffs live stream has been in 'Pending Approval' for 19 hours, missing the go-live window.",
    timestamp: "2026-04-02T08:10:00Z",
    platform: "B/R Sports (Bleacher Report)",
    affectedOrders: 1,
    revenueAtRisk: 95000,
    status: "investigating",
    rootCause: {
      headline: "Missing brand safety classification blocking automated approval workflow",
      description:
        "The order workflow requires a GARM (Global Alliance for Responsible Media) brand safety score from Integral Ad Science before approval can proceed. The creative assets for TS-20240 were uploaded with an incorrect MIME type (video/quicktime instead of video/mp4), causing the IAS scanner to time out and return no score. The approval bot waits indefinitely for a score that never arrives.",
      steps: [
        {
          time: "2026-04-01T13:00:00Z",
          event: "Order TS-20240 submitted; creative assets uploaded as .mov (video/quicktime)",
          system: "Order Management",
          type: "info",
        },
        {
          time: "2026-04-01T13:02:00Z",
          event: "IAS scanner invoked; .mov file fails format validation, scanner times out",
          system: "IAS Brand Safety",
          type: "error",
        },
        {
          time: "2026-04-01T13:05:00Z",
          event: "Approval bot awaiting GARM score; order status set to 'Pending Approval'",
          system: "Approval Workflow",
          type: "warning",
        },
        {
          time: "2026-04-02T08:00:00Z",
          event: "19-hour SLA breach detected for live event order",
          system: "SLA Monitor",
          type: "warning",
        },
        {
          time: "2026-04-02T08:10:00Z",
          event: "Alert ALT-004 raised: order approval SLA exceeded for live event",
          system: "Alert Engine",
          type: "warning",
        },
      ],
      affectedDimensions: [
        { label: "Order", value: "TS-20240 – NBA Playoffs Sponsorship" },
        { label: "Event", value: "NBA Playoffs Game 1 – 2026-04-03" },
        { label: "Blocker", value: "Missing GARM brand safety score" },
        { label: "Root File Issue", value: "video/quicktime MIME type rejected by IAS" },
        { label: "SLA Breach", value: "19 hours (SLA: 4 hours for live events)" },
      ],
      fixes: [
        {
          priority: "Immediate",
          action:
            "Re-upload creative as MP4 (H.264). Manually trigger IAS scan and fast-track GARM approval to meet go-live deadline.",
        },
        {
          priority: "Short-term",
          action:
            "Add MIME type validation at creative upload step; reject unsupported formats before order submission.",
        },
        {
          priority: "Long-term",
          action:
            "Implement escalation alerts at 2-hour SLA breach for live event orders with auto-notification to ad ops team.",
        },
      ],
    },
  },

  {
    id: "ALT-005",
    severity: SEVERITY.WARNING,
    category: CATEGORIES.CREATIVE,
    title: "Creative Format Mismatch – CNN Digital 300x250 Placements",
    summary:
      "38 orders serving 160x600 creatives into 300x250 slots on CNN.com, causing rendering failures and zero viewability.",
    timestamp: "2026-04-02T04:45:00Z",
    platform: "CNN Digital",
    affectedOrders: 38,
    revenueAtRisk: 62000,
    status: "resolved",
    rootCause: {
      headline: "Ad server creative mapping table corrupted after bulk import",
      description:
        "A bulk creative import job run by a new Ad Ops associate incorrectly mapped the 160x600 (wide skyscraper) creative set to the 300x250 (medium rectangle) placement group in FreeWheel. The mapping error went undetected because the preview tool only checks creative dimensions against order specs, not against the actual placement slot dimensions.",
      steps: [
        {
          time: "2026-04-01T16:00:00Z",
          event: "Bulk creative import of 38 creatives executed by Ad Ops associate",
          system: "FreeWheel Core",
          type: "info",
        },
        {
          time: "2026-04-01T16:05:00Z",
          event: "160x600 creatives incorrectly mapped to 300x250 placement group",
          system: "Creative Mapping",
          type: "error",
        },
        {
          time: "2026-04-01T20:00:00Z",
          event: "Campaign goes live; 300x250 slots render with wrong-size creatives",
          system: "Ad Server",
          type: "error",
        },
        {
          time: "2026-04-02T04:30:00Z",
          event: "Viewability monitor detects 0% viewability on 300x250 placements",
          system: "Viewability Monitor",
          type: "warning",
        },
        {
          time: "2026-04-02T04:45:00Z",
          event: "Alert ALT-005 raised; Ad Ops team corrected mapping at 06:00",
          system: "Alert Engine",
          type: "warning",
        },
      ],
      affectedDimensions: [
        { label: "Publisher", value: "CNN.com" },
        { label: "Placement", value: "300×250 Medium Rectangle" },
        { label: "Wrong Creative", value: "160×600 Wide Skyscraper" },
        { label: "Affected Impressions", value: "~240,000 (8-hour window)" },
        { label: "Viewability", value: "0% (expected 65%)" },
      ],
      fixes: [
        {
          priority: "Immediate (Done)",
          action:
            "Corrected creative-to-placement mapping; campaign resumed normal delivery at 06:00.",
        },
        {
          priority: "Short-term",
          action:
            "Add slot-dimension validation to the bulk import pipeline to reject size mismatches before saving.",
        },
        {
          priority: "Long-term",
          action:
            "Require two-person review for bulk imports affecting >10 orders; add post-launch viewability alert within first 30 minutes.",
        },
      ],
    },
  },

  {
    id: "ALT-006",
    severity: SEVERITY.INFO,
    category: CATEGORIES.TARGETING,
    title: "Third-Party Segment Expiry Warning – Lotame Segment #LT-9918",
    summary:
      "Lotame segment LT-9918 ('Auto Intenders') expires in 48 hours. 12 active orders depend on it with no fallback segment configured.",
    timestamp: "2026-04-02T03:00:00Z",
    platform: "Multi-platform",
    affectedOrders: 12,
    revenueAtRisk: 44000,
    status: "open",
    rootCause: {
      headline: "No automated segment renewal or fallback targeting configured",
      description:
        "Third-party data segments from Lotame have a 30-day TTL. Segment LT-9918 was activated on 2026-03-04 and will expire 2026-04-04. No renewal was scheduled and no fallback segment was set in the order targeting rules. When the segment expires, the 12 dependent orders will target zero users.",
      steps: [
        {
          time: "2026-03-04T00:00:00Z",
          event: "Segment LT-9918 activated (30-day TTL)",
          system: "Lotame DMP",
          type: "info",
        },
        {
          time: "2026-04-01T00:00:00Z",
          event: "28-day mark: no renewal request submitted",
          system: "Segment Manager",
          type: "warning",
        },
        {
          time: "2026-04-02T03:00:00Z",
          event: "Alert ALT-006 raised: segment expires in 48h, 12 orders at risk",
          system: "Alert Engine",
          type: "info",
        },
      ],
      affectedDimensions: [
        { label: "Segment", value: "LT-9918 – Auto Intenders" },
        { label: "Data Provider", value: "Lotame" },
        { label: "Expiry", value: "2026-04-04 00:00 UTC" },
        { label: "Dependent Orders", value: "12 active orders" },
        { label: "Fallback Segment", value: "None configured" },
      ],
      fixes: [
        {
          priority: "Immediate",
          action:
            "Renew Lotame segment LT-9918 for another 30 days or replace with equivalent first-party WBD auto-interest segment.",
        },
        {
          priority: "Short-term",
          action:
            "Configure fallback targeting (contextual: auto content pages) on all 12 orders in case segment lapses.",
        },
        {
          priority: "Long-term",
          action:
            "Build automated segment renewal workflow: alert 7 days before expiry, auto-renew if budget approved, block order activation if no fallback defined.",
        },
      ],
    },
  },

  {
    id: "ALT-007",
    severity: SEVERITY.INFO,
    category: CATEGORIES.DELIVERY,
    title: "Geo-Targeting Discrepancy – TNT International Campaign #TNT-5501",
    summary:
      "Campaign TNT-5501 targeting US-only users is serving 6.8% of impressions to Canadian IPs due to stale geo-IP database.",
    timestamp: "2026-04-02T09:00:00Z",
    platform: "TNT / Linear",
    affectedOrders: 3,
    revenueAtRisk: 18000,
    status: "investigating",
    rootCause: {
      headline: "MaxMind geo-IP database 47 days out of date; new VPN subnets misclassified",
      description:
        "The ad serving geo-targeting relies on MaxMind GeoIP2 database for IP-to-location resolution. The database is scheduled for monthly updates but the last successful update was 47 days ago due to a certificate expiry on the download service. Several large Canadian ISP IP ranges added in the past 6 weeks are missing from the database and defaulting to 'United States', causing cross-border ad serving.",
      steps: [
        {
          time: "2026-02-14T00:00:00Z",
          event: "MaxMind certificate expired; automated monthly DB update fails silently",
          system: "Geo-IP Update Service",
          type: "error",
        },
        {
          time: "2026-03-01T00:00:00Z",
          event: "New Canadian ISP IP ranges added to MaxMind (not reflected in WBD DB)",
          system: "MaxMind",
          type: "info",
        },
        {
          time: "2026-04-01T00:00:00Z",
          event: "Campaign TNT-5501 activated with US-only geo targeting",
          system: "Campaign Manager",
          type: "info",
        },
        {
          time: "2026-04-02T07:00:00Z",
          event: "Analytics report shows 6.8% Canadian impressions for US-only campaign",
          system: "Analytics",
          type: "warning",
        },
        {
          time: "2026-04-02T09:00:00Z",
          event: "Alert ALT-007 raised: geo-targeting discrepancy detected",
          system: "Alert Engine",
          type: "info",
        },
      ],
      affectedDimensions: [
        { label: "Campaign", value: "TNT-5501 – US Only" },
        { label: "Geo Target", value: "United States" },
        { label: "Actual Canadian Reach", value: "6.8% of impressions" },
        { label: "Root Cause", value: "MaxMind DB 47 days stale" },
        { label: "Affected IP Ranges", value: "Canadian ISPs added post-2026-03-01" },
      ],
      fixes: [
        {
          priority: "Immediate",
          action:
            "Renew MaxMind certificate and force-download the latest GeoIP2 database update.",
        },
        {
          priority: "Short-term",
          action:
            "Add manual exclusion list for known Canadian ISP CIDRs as a stop-gap while DB updates.",
        },
        {
          priority: "Long-term",
          action:
            "Set up geo-IP DB update health check with alerting on staleness >7 days; use multiple geo providers for cross-validation.",
        },
      ],
    },
  },

  {
    id: "ALT-008",
    severity: SEVERITY.CRITICAL,
    category: CATEGORIES.ORDER,
    title: "Bulk Order Activation Failure – Q2 Upfront Package #UP-2026-Q2",
    summary:
      "44 upfront orders failed to activate at 00:00 flight start due to missing rate card linkage in billing system.",
    timestamp: "2026-04-02T00:15:00Z",
    platform: "Multi-platform",
    affectedOrders: 44,
    revenueAtRisk: 1280000,
    status: "resolved",
    rootCause: {
      headline: "Salesforce → billing system rate card sync broke after Salesforce Spring '26 update",
      description:
        "The Q2 Upfront package orders were created in Salesforce with a new rate card format introduced in the Spring '26 update. The billing integration (Operative One) had not been updated to handle the new rate card schema, causing the sync to fail. Orders missing a valid billing linkage are blocked from activation by the delivery system as a revenue protection measure.",
      steps: [
        {
          time: "2026-03-15T00:00:00Z",
          event: "Salesforce Spring '26 update deployed; new rate card schema introduced",
          system: "Salesforce",
          type: "info",
        },
        {
          time: "2026-03-20T00:00:00Z",
          event: "44 Q2 Upfront orders created with new rate card schema in Salesforce",
          system: "Salesforce",
          type: "info",
        },
        {
          time: "2026-03-20T01:00:00Z",
          event: "Operative One sync fails; rate card fields unrecognized, billing link = null",
          system: "Operative One",
          type: "error",
        },
        {
          time: "2026-04-02T00:00:00Z",
          event: "44 orders fail activation check: billing linkage required",
          system: "FreeWheel Core",
          type: "error",
        },
        {
          time: "2026-04-02T00:15:00Z",
          event: "Alert ALT-008 raised; engineering deployed hotfix at 03:00",
          system: "Alert Engine",
          type: "error",
        },
      ],
      affectedDimensions: [
        { label: "Package", value: "Q2 Upfront 2026" },
        { label: "Affected Orders", value: "44" },
        { label: "Billing System", value: "Operative One" },
        { label: "Root Schema Change", value: "Salesforce Spring '26 rate card" },
        { label: "Activation Delay", value: "3 hours" },
      ],
      fixes: [
        {
          priority: "Resolved",
          action:
            "Engineering deployed Operative One adapter patch at 03:00; orders activated at 03:15. Missed impressions being recovered via make-good.",
        },
        {
          priority: "Short-term",
          action:
            "Implement integration regression test suite that validates Salesforce → billing sync after every Salesforce update.",
        },
        {
          priority: "Long-term",
          action:
            "Decouple billing linkage from activation gate: warn instead of block, with a 2-hour grace period for ops team to manually resolve.",
        },
      ],
    },
  },
];

export const PLATFORM_OPTIONS = [
  "All Platforms",
  "HBO Max / Linear",
  "Max (CTV)",
  "Discovery+",
  "CNN Digital",
  "B/R Sports (Bleacher Report)",
  "TNT / Linear",
  "Multi-platform",
];
