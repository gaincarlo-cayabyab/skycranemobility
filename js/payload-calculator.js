/**
 * SkyCrane Mobility — js/payload-calculator.js
 * Unified Mission Cost, Feasibility & Dispatch Estimator:
 * 1. Universal Mission & Budget Planner (Service, Site/Install Type, Situation, Days, Budget, Weight Tier)
 * 2. Pre-Flight Weight & Altitude Checker (index.html Tab 2 & contact.html Pre-Flight Engine)
 * 3. Fleet Page Calculator Adapter (fleet-dji-fc100.html)
 * 4. TIPC Legacy Economic Model Export (backward-compatible)
 *
 * Company: SkyCrane Mobility Corporation
 */

(function (global) {
  "use strict";

  /* ── 1. Official DJI FlyCart 100 & Roadmap Specs ───────────── */
  var LIMITS = {
    MAX_DUAL_BATTERY_PAYLOAD_KG   : 85,    // Standard Dual-Battery Endurance Mode
    MAX_SINGLE_BATTERY_PAYLOAD_KG : 100,   // Maximum Single-Battery Short-Hop Lift
    FUTURE_FLYCART_200_KG         : 200,   // Upcoming DJI FlyCart 200 Single-Aircraft Target
    MAX_ALTITUDE_METERS           : 6000,
    WARNING_PAYLOAD_THRESHOLD_KG  : 70,
    WARNING_ALTITUDE_THRESHOLD_M  : 4500
  };

  /* ── 2. Core Flight Feasibility Evaluation ────────────────── */
  function evaluateFlightFeasibility(cargoWeightKg, flightAltitudeMeters) {
    if (typeof cargoWeightKg !== "number" || isNaN(cargoWeightKg)) {
      cargoWeightKg = parseFloat(cargoWeightKg);
    }
    if (typeof flightAltitudeMeters !== "number" || isNaN(flightAltitudeMeters)) {
      flightAltitudeMeters = parseFloat(flightAltitudeMeters) || 0;
    }

    if (isNaN(cargoWeightKg) || cargoWeightKg <= 0) {
      return {
        status    : "Invalid Cargo Weight",
        modeLabel : "Awaiting Payload Input",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        message   : "Enter a cargo lift weight above 0 kg to check DJI FlyCart 100 parameters.",
        severity  : "invalid"
      };
    }

    if (flightAltitudeMeters < 0) {
      return {
        status    : "Invalid Elevation",
        modeLabel : "Check Elevation Input",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        message   : "Site elevation cannot be negative. Enter elevation in meters above sea level (m ASL).",
        severity  : "invalid"
      };
    }

    if (cargoWeightKg > LIMITS.MAX_SINGLE_BATTERY_PAYLOAD_KG) {
      var extraNote = cargoWeightKg <= LIMITS.FUTURE_FLYCART_200_KG
        ? "Split into multi-sortie lifts under 85 kg today, or ask about our upcoming DJI FlyCart 200 capability (up to 200 kg single-aircraft target)."
        : "Requires multi-sortie breakdown under 85 kg/100 kg or coordinated heavy-lift flight engineering.";
      return {
        status    : "Multi-Sortie / Exceeds 100 kg Cap",
        modeLabel : cargoWeightKg <= LIMITS.FUTURE_FLYCART_200_KG
          ? "MULTI-SORTIE / FUTURE FLYCART 200 CLASS (200 KG TARGET)"
          : "CUSTOM MULTI-SORTIE ENGINEERING REQUIRED",
        badgeColor: "bg-red-100 text-red-800 border-red-300",
        message   : "Load (" + cargoWeightKg.toFixed(1) + " kg) exceeds DJI FlyCart 100 max single-battery lift (" + LIMITS.MAX_SINGLE_BATTERY_PAYLOAD_KG + " kg). " + extraNote,
        severity  : "error"
      };
    }

    if (flightAltitudeMeters > LIMITS.MAX_ALTITUDE_METERS) {
      return {
        status    : "Altitude Ceiling Exceeded",
        modeLabel : "EXCEEDS 6,000 M SERVICE CEILING",
        badgeColor: "bg-red-100 text-red-800 border-red-300",
        message   : "Site elevation (" + flightAltitudeMeters.toFixed(0) + " m ASL) exceeds the DJI FlyCart 100 " +
                    "operational ceiling of " + LIMITS.MAX_ALTITUDE_METERS.toLocaleString() + " m. " +
                    "Please contact flight operations for specialist mountain mission assessment.",
        severity  : "error"
      };
    }

    if (cargoWeightKg > LIMITS.MAX_DUAL_BATTERY_PAYLOAD_KG) {
      return {
        status    : "Approved — Single-Battery Lift (100 kg Cap) ⚡",
        modeLabel : "DJI FLYCART 100 · SINGLE-BATTERY SHORT-HOP (100 KG CAP)",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        message   : "Load (" + cargoWeightKg.toFixed(1) + " kg) at " + flightAltitudeMeters.toFixed(0) + " m ASL fits within the FlyCart 100 Single-Battery cap (100 kg). " +
                    "Best for shorter-hop lifts near the staging zone; long-distance corridors stay capped at 85 kg (Dual Battery).",
        severity  : "warning"
      };
    }

    if (cargoWeightKg > LIMITS.WARNING_PAYLOAD_THRESHOLD_KG &&
        flightAltitudeMeters > LIMITS.WARNING_ALTITUDE_THRESHOLD_M) {
      return {
        status    : "Advisory — High Load at Altitude",
        modeLabel : "DJI FLYCART 100 · HIGH-ALTITUDE DUAL-BATTERY (≤85 KG)",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        message   : "Load (" + cargoWeightKg.toFixed(1) + " kg) and elevation (" +
                    flightAltitudeMeters.toFixed(0) + " m ASL) are both near upper operational limits. " +
                    "Feasible within spec with battery derating margin and pre-flight telemetry check.",
        severity  : "warning"
      };
    }

    if (cargoWeightKg > LIMITS.WARNING_PAYLOAD_THRESHOLD_KG) {
      return {
        status    : "Advisory — Heavy Payload",
        modeLabel : "DJI FLYCART 100 · HEAVY DUAL-BATTERY (70–85 KG)",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        message   : "Load (" + cargoWeightKg.toFixed(1) + " kg) is within the 85 kg dual-battery envelope " +
                    "(above " + LIMITS.WARNING_PAYLOAD_THRESHOLD_KG + " kg). Expect tighter battery cycle turnaround on long spans.",
        severity  : "warning"
      };
    }

    if (flightAltitudeMeters > LIMITS.WARNING_ALTITUDE_THRESHOLD_M) {
      return {
        status    : "Advisory — High Elevation",
        modeLabel : "DJI FLYCART 100 · HIGH-ELEVATION DUAL-BATTERY",
        badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
        message   : "Site elevation (" + flightAltitudeMeters.toFixed(0) + " m ASL) is within limits but above " +
                    LIMITS.WARNING_ALTITUDE_THRESHOLD_M.toLocaleString() + " m. Reduced air density is factored into rotor endurance.",
        severity  : "warning"
      };
    }

    return {
      status    : "Flight Profile Approved ✓",
      modeLabel : "DJI FLYCART 100 · DUAL-BATTERY MODE (≤85 KG)",
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
      message   : "Payload (" + cargoWeightKg.toFixed(1) + " kg) and elevation (" +
                  flightAltitudeMeters.toFixed(0) + " m ASL) fall comfortably inside approved DJI FlyCart 100 dual-battery parameters.",
      severity  : "success"
    };
  }

  /* ── 3. Smart Universal Mission Planner Engine ────────────── */
  var SERVICE_PROFILES = {
    "solar": {
      label: "Solar & Renewable Energy",
      shortLabel: "Solar & Renewables",
      cargoDesc: "PV panels, inverters, mounting rails & off-grid battery banks",
      defaultLiftKg: 68,
      baseDailyPhp: 76000,
      liftsPerDay: 28,
      defaultDelivery: "650W PV Modules / Microgrid Gear",
      benefit: "Eliminates panel micro-cracking from rough hand-carrying and avoids temporary mountain access road grading."
    },
    "rescue": {
      label: "Rescue & Disaster Response",
      shortLabel: "Rescue & Relief",
      cargoDesc: "Food packs, potable water, medical kits & light rescue gear",
      defaultLiftKg: 75,
      baseDailyPhp: 68000,
      liftsPerDay: 32,
      defaultDelivery: "Emergency Relief Pallets & Meds",
      benefit: "Crosses floodwaters, washed-out bridges, and landslides rapidly without risking ground team lives."
    },
    "heavy-lift": {
      label: "Heavy Lift & Construction",
      shortLabel: "Heavy Lift Construction",
      cargoDesc: "Cement, rebar, steel brackets, roofing, HVAC & site materials",
      defaultLiftKg: 80,
      baseDailyPhp: 82000,
      liftsPerDay: 26,
      defaultDelivery: "Construction Materials Direct to Deck",
      benefit: "Moves bulk materials straight to the exact installation point without mobile crane setup or street closures."
    },
    "utilities": {
      label: "Power & Utilities (Stringing)",
      shortLabel: "Power & Utilities",
      cargoDesc: "Transmission pilot rope, insulators, tower hardware & spares",
      defaultLiftKg: 55,
      baseDailyPhp: 80000,
      liftsPerDay: 24,
      defaultDelivery: "Pilot Rope & Line Hardware",
      benefit: "Pulls pilot ropes cleanly over canyons, highways, rivers, and live corridors with 20m precision tether control."
    },
    "other": {
      label: "Other / Custom Aerial Delivery",
      shortLabel: "Custom Cargo",
      cargoDesc: "Telecom tower parts, island resort supplies, farm inputs & bespoke gear",
      defaultLiftKg: 65,
      baseDailyPhp: 74000,
      liftsPerDay: 26,
      defaultDelivery: "Custom Cargo Payloads",
      benefit: "Tailored point-to-point heavy aerial transport wherever trucks, barges, or forklifts cannot reach efficiently."
    }
  };

  var SITE_PROFILES = {
    "general": {
      label: "Not Sure / General Site",
      convMult: 1.20,
      skyMult: 1.00,
      avoidedInfraPhp: 85000,
      speedGainPct: 55,
      rigging: "Adaptive (Cargo Box or 20 m Winch)",
      note: "Our flight planner will confirm ideal landing zone or hover winch release from your site pin."
    },
    "mountain": {
      label: "Mountain / Highland Ridge",
      convMult: 1.75,
      skyMult: 1.12,
      avoidedInfraPhp: 280000,
      speedGainPct: 70,
      rigging: "20 m Precision Winch + High-Altitude Dual Battery",
      note: "Bypasses switchbacks, steep grades, and expensive temporary bulldozer/road clearing."
    },
    "hills": {
      label: "Hills / Steep Slope / Forest",
      convMult: 1.50,
      skyMult: 1.06,
      avoidedInfraPhp: 190000,
      speedGainPct: 65,
      rigging: "20 m Precision Winch (Tree Canopy Drop)",
      note: "Lowers materials between trees or onto terraced hillsides without clearing slopes or hiring manual haulers."
    },
    "building": {
      label: "Building / High-Rise Rooftop",
      convMult: 1.38,
      skyMult: 0.96,
      avoidedInfraPhp: 145000,
      speedGainPct: 60,
      rigging: "Vertical Rooftop Winch Staging",
      note: "Delivers directly onto roofs or upper floors—skipping mobile crane blocking, lane closures, and freight elevator bottlenecks."
    },
    "house": {
      label: "House / Residential Lot",
      convMult: 1.18,
      skyMult: 0.92,
      avoidedInfraPhp: 65000,
      speedGainPct: 55,
      rigging: "Compact Residential Curbside -> Roof/Yard Drop",
      note: "Quick, clean lifts over fences, tight subdivision streets, or steep driveways (solar panels, tanks, roofing) without lawn damage."
    },
    "island": {
      label: "Island / Across River or Water",
      convMult: 1.65,
      skyMult: 1.08,
      avoidedInfraPhp: 220000,
      speedGainPct: 68,
      rigging: "IP55 All-Weather Shore-to-Site Aerial Shuttle",
      note: "Flies over coral reefs, flooded rivers, and zero-pier coves—no shallow barge grounding or double handling."
    },
    "flat": {
      label: "Flatland / Muddy / Flooded Field",
      convMult: 1.25,
      skyMult: 0.90,
      avoidedInfraPhp: 95000,
      speedGainPct: 58,
      rigging: "Rapid Dual-Battery Shuttle Configuration",
      note: "Fastest cycle rate over wet clay or planted farmland with zero soil rutting or crop damage."
    },
    "other-site": {
      label: "Other Specialized Site",
      convMult: 1.30,
      skyMult: 1.00,
      avoidedInfraPhp: 110000,
      speedGainPct: 58,
      rigging: "Mission-Specific Rigging & Exclusion Zone",
      note: "Configured individually for quarry ledges, viaducts, resorts, or restricted industrial compounds."
    }
  };

  var SITUATION_PROFILES = {
    "general": {
      label: "Exploring / Standard Comparison",
      convPenaltyPhp: 0,
      daysStretchMult: 1.00,
      tag: "Direct Cost & Schedule Comparison",
      note: "Clear side-by-side estimate vs conventional crew, trucking, or crane hire."
    },
    "no-road": {
      label: "No Road / Blocked Access",
      convPenaltyPhp: 210000,
      daysStretchMult: 1.50,
      tag: "Eliminates Road Grading & Hauling",
      note: "Avoids costly temporary trail/road work or long manual carry bottlenecks."
    },
    "emergency": {
      label: "Emergency / Landslide / Disaster Cutoff",
      convPenaltyPhp: 120000,
      daysStretchMult: 1.75,
      tag: "Urgent Aerial Relief Corridor",
      note: "Priority mobilization when washed-out roads, mudslides, or floods sever normal vehicle routes."
    },
    "crane-blocked": {
      label: "Crane Can't Reach / Tight Urban Street",
      convPenaltyPhp: 145000,
      daysStretchMult: 1.30,
      tag: "Zero Street Closures / Zero Crane Setup",
      note: "Avoids MMDA/city road closure fees, overhead wire interference, and oversized crane pads."
    },
    "tight-deadline": {
      label: "Tight Deadline / Need Fast Completion",
      convPenaltyPhp: 115000,
      daysStretchMult: 1.40,
      tag: "Schedule Compression Priority",
      note: "Compresses multi-week manual staging into focused high-sortie flight days."
    },
    "budget-compare": {
      label: "Strict Budget Check / Comparing Alternatives",
      convPenaltyPhp: 60000,
      daysStretchMult: 1.15,
      tag: "ROI & Budget Optimization Focus",
      note: "Focuses on highest-impact critical lifts first so you maximize value within your target budget."
    }
  };

  var WEIGHT_TIERS = {
    "light": {
      label: "Light (≤ 40 kg / lift)",
      liftKg: 35,
      rateMult: 0.94,
      sortieMult: 1.15,
      aircraft: "FlyCart 100 · Extended-Range Dual Battery (≤40 kg)"
    },
    "solar": {
      label: "Standard (~68 kg · e.g. 2× 650W PV)",
      liftKg: 68,
      rateMult: 1.00,
      sortieMult: 1.00,
      aircraft: "FlyCart 100 · Dual-Battery Nominal (85 kg Cap)"
    },
    "dual-max": {
      label: "Heavy Dual-Battery (70–85 kg / lift)",
      liftKg: 85,
      rateMult: 1.06,
      sortieMult: 0.92,
      aircraft: "FlyCart 100 · Max Dual-Battery Endurance (85 kg)"
    },
    "single-max": {
      label: "Max Single-Battery (86–100 kg Short-Hop)",
      liftKg: 100,
      rateMult: 1.12,
      sortieMult: 0.85,
      aircraft: "FlyCart 100 · Single-Battery Short-Hop (100 kg Cap)"
    },
    "heavy-multi": {
      label: "Over 100 kg (Split Lifts / Future FlyCart 200)",
      liftKg: 140,
      rateMult: 1.18,
      sortieMult: 1.35,
      aircraft: "Multi-Sortie Under 85 kg Now • Future FlyCart 200 (200 kg)"
    }
  };

  function calculateSmartMissionPlan(params) {
    var p         = params || {};
    var service   = SERVICE_PROFILES[p.service]   ? p.service   : "solar";
    var siteType  = SITE_PROFILES[p.siteType]     ? p.siteType  : "general";
    var situation = SITUATION_PROFILES[p.situation] ? p.situation : "general";
    var weightKey = WEIGHT_TIERS[p.weightTier]    ? p.weightTier : "solar";

    var days      = Math.max(1, Math.min(30, parseInt(p.days, 10) || 3));
    var hasBudget = !p.budgetUnsure && p.budget !== undefined && p.budget !== null && p.budget !== "" && Number(p.budget) > 0;
    var userBudget = hasBudget ? Math.max(10000, parseFloat(p.budget)) : 0;

    var svc  = SERVICE_PROFILES[service];
    var site = SITE_PROFILES[siteType];
    var sit  = SITUATION_PROFILES[situation];
    var wt   = WEIGHT_TIERS[weightKey];

    // Effective per-lift payload & daily throughput
    var effectiveLiftKg = (p.customWeightKg && Number(p.customWeightKg) > 0)
      ? Math.min(200, Number(p.customWeightKg))
      : wt.liftKg;

    var liftsPerDay = Math.max(14, Math.round(svc.liftsPerDay * wt.sortieMult / (site.skyMult * 0.97)));
    var totalLifts  = liftsPerDay * days;
    var capSingle   = Math.min(100, effectiveLiftKg);
    var totalTons   = (totalLifts * capSingle) / 1000;

    // Multi-day operational efficiency discount (up to 22% daily rate efficiency on multi-day charters)
    var multiDayEfficiency = days === 1 ? 1.08 : (days <= 3 ? 1.00 : (days <= 7 ? 0.92 : 0.85));

    // SkyCrane Indicative Estimate Range (transparent engineering band ±10%)
    var dailyFlightPhp = svc.baseDailyPhp * site.skyMult * wt.rateMult * multiDayEfficiency;
    var estMidPhp = Math.round((dailyFlightPhp * days) / 1000) * 1000;
    var estMinPhp = Math.round((estMidPhp * 0.90) / 1000) * 1000;
    var estMaxPhp = Math.round((estMidPhp * 1.10) / 1000) * 1000;

    // Conventional ground alternative cost for equivalent scope & site conditions
    var convDailyCrewAndFreight = svc.baseDailyPhp * 0.62 * site.convMult;
    var convCrewTotal  = Math.round(convDailyCrewAndFreight * days * sit.daysStretchMult);
    var convInfraAvoided = Math.round((site.avoidedInfraPhp + sit.convPenaltyPhp) * (days >= 4 ? 1.15 : 0.85));
    var convDays = Math.max(days + 1, Math.round(days * site.convMult * sit.daysStretchMult * 1.45));
    var daysSaved = Math.max(1, convDays - days);
    var convTotalPhp = convCrewTotal + convInfraAvoided;
    var netSavingsPhp = convTotalPhp - estMidPhp;
    var savingsPct = convTotalPhp > 0 ? Math.round((netSavingsPhp / convTotalPhp) * 100) : 0;

    // Smart Budget Alignment Analysis
    var budgetFitStatus = "Indicative Quote (No Budget Limit Entered)";
    var budgetFitColor  = "sky";
    var budgetGuidance  = "Projected mission investment is ₱" + estMinPhp.toLocaleString() + " – ₱" + estMaxPhp.toLocaleString() + " for " + days + (days === 1 ? " day" : " days") + " (" + totalLifts + " lifts / ~" + totalTons.toFixed(1) + " Tons capacity).";
    var affordableDays  = days;

    if (hasBudget) {
      affordableDays = Math.max(1, Math.floor(userBudget / dailyFlightPhp));
      if (userBudget >= estMaxPhp) {
        budgetFitStatus = "Fits Budget Comfortably ✓";
        budgetFitColor  = "emerald";
        var bufferLeft  = Math.round(userBudget - estMidPhp);
        budgetGuidance  = "Your ₱" + Math.round(userBudget).toLocaleString() + " budget covers the full " + days + "-day mission with ~₱" + bufferLeft.toLocaleString() + " buffer remaining for contingency sorties.";
      } else if (userBudget >= estMinPhp) {
        budgetFitStatus = "On Target With Scope ✓";
        budgetFitColor  = "emerald";
        budgetGuidance  = "Your ₱" + Math.round(userBudget).toLocaleString() + " budget aligns directly with the indicative SkyCrane charter range (₱" + estMinPhp.toLocaleString() + "–₱" + estMaxPhp.toLocaleString() + ").";
      } else if (userBudget >= estMidPhp * 0.65) {
        budgetFitStatus = "Close — Flexible Phasing Available ⚡";
        budgetFitColor  = "amber";
        budgetGuidance  = "Tip: Within ₱" + Math.round(userBudget).toLocaleString() + ", we can execute ~" + affordableDays + " focused flight day(s) (~" + (affordableDays * liftsPerDay) + " priority lifts) or prioritize critical heavy/high zones first.";
      } else {
        budgetFitStatus = "Scaled / Mini-Deployment Fit ⚡";
        budgetFitColor  = "amber";
        var fittedLifts = Math.max(8, Math.round((userBudget / estMidPhp) * totalLifts));
        budgetGuidance  = "For a ₱" + Math.round(userBudget).toLocaleString() + " budget, consider a focused " + affordableDays + "-day rapid sortie package (~" + fittedLifts + " high-value lifts) on only the hardest-to-reach zone.";
      }
    }

    return {
      inputs: {
        service: service,
        siteType: siteType,
        situation: situation,
        days: days,
        weightTier: weightKey,
        hasBudget: hasBudget,
        userBudget: userBudget
      },
      profiles: {
        serviceLabel: svc.label,
        serviceShort: svc.shortLabel,
        cargoDesc: svc.cargoDesc,
        siteLabel: site.label,
        rigging: site.rigging,
        situationLabel: sit.label,
        aircraftMode: wt.aircraft
      },
      operations: {
        liftsPerDay: liftsPerDay,
        totalLifts: totalLifts,
        effectiveLiftKg: effectiveLiftKg,
        totalTons: totalTons,
        skyDays: days,
        convDays: convDays,
        daysSaved: daysSaved,
        speedGainPct: Math.min(82, Math.max(35, Math.round((daysSaved / convDays) * 100)))
      },
      economics: {
        estMinPhp: estMinPhp,
        estMidPhp: estMidPhp,
        estMaxPhp: estMaxPhp,
        convCrewTotal: convCrewTotal,
        convInfraAvoided: convInfraAvoided,
        convTotalPhp: convTotalPhp,
        netSavingsPhp: netSavingsPhp,
        savingsPct: savingsPct,
        hasPositiveSavings: netSavingsPhp > 0
      },
      budget: {
        status: budgetFitStatus,
        color: budgetFitColor,
        guidance: budgetGuidance,
        affordableDays: affordableDays
      },
      advice: svc.benefit + " " + site.note + " " + sit.note
    };
  }

  /* ── 4. Formatting Helpers ────────────────────────────────── */
  function formatPHP(amount) {
    return "₱" + Math.abs(Math.round(amount)).toLocaleString();
  }

  /* ── 5. Smart Mission Planner UI Wiring (index.html Tab 1) ── */
  function initSmartMissionPlannerUI() {
    var root = document.getElementById("tipc-calculator-container");
    if (!root) return;

    var selService   = document.getElementById("plan-service");
    var selSite      = document.getElementById("plan-site-type");
    var selSituation = document.getElementById("plan-situation");
    var selWeight    = document.getElementById("plan-weight-tier");
    var inputDays    = document.getElementById("plan-days-input");
    var sliderDays   = document.getElementById("plan-days-slider");
    var inputBudget  = document.getElementById("plan-budget-input");
    var sliderBudget = document.getElementById("plan-budget-slider");
    var chkNoBudget  = document.getElementById("plan-budget-skip");

    // If new planner controls aren't present on this page, skip cleanly
    if (!selService || !inputDays) return;

    function syncBudgetState() {
      var skipped = chkNoBudget && chkNoBudget.checked;
      if (inputBudget) {
        inputBudget.disabled = skipped;
        inputBudget.style.opacity = skipped ? "0.45" : "1";
      }
      if (sliderBudget) {
        sliderBudget.disabled = skipped;
        sliderBudget.style.opacity = skipped ? "0.45" : "1";
      }
    }

    function refreshPlanner() {
      syncBudgetState();
      var service   = selService.value;
      var siteType  = selSite      ? selSite.value      : "general";
      var situation = selSituation ? selSituation.value : "general";
      var weightTier = selWeight   ? selWeight.value    : "solar";
      var days      = Math.max(1, Math.min(30, parseInt(inputDays.value, 10) || 3));
      var budgetUnsure = chkNoBudget ? chkNoBudget.checked : false;
      var budgetVal = (!budgetUnsure && inputBudget) ? (parseFloat(inputBudget.value) || 0) : 0;

      var plan = calculateSmartMissionPlan({
        service: service,
        siteType: siteType,
        situation: situation,
        weightTier: weightTier,
        days: days,
        budget: budgetVal,
        budgetUnsure: budgetUnsure
      });

      // Populate Output Nodes
      var headlineEl    = document.getElementById("plan-out-headline");
      var subBadgeEl    = document.getElementById("plan-out-budget-badge");
      var budgetNoteEl  = document.getElementById("plan-out-budget-note");
      var liftsEl       = document.getElementById("plan-out-lifts");
      var timeEl        = document.getElementById("plan-out-time");
      var aircraftEl    = document.getElementById("plan-out-aircraft");
      var riggingEl     = document.getElementById("plan-out-rigging");

      var skyRangeEl    = document.getElementById("plan-out-sky-range");
      var convTotalEl   = document.getElementById("plan-out-conv-total");
      var convCrewEl    = document.getElementById("plan-out-conv-crew");
      var convInfraEl   = document.getElementById("plan-out-conv-infra");
      var convDaysEl    = document.getElementById("plan-out-conv-days");
      var skyDaysEl     = document.getElementById("plan-out-sky-days");
      var adviceEl      = document.getElementById("plan-out-advice");
      var daysMetaEl    = document.getElementById("plan-days-meta");

      var barSkyEl      = document.getElementById("tipc-bar-sky");
      var barConvEl     = document.getElementById("tipc-bar-conv");

      if (daysMetaEl) {
        daysMetaEl.textContent = plan.operations.skyDays + (plan.operations.skyDays === 1 ? " Day" : " Days") + " • ~" + plan.operations.totalLifts + " Est. Lifts (~" + plan.operations.totalTons.toFixed(1) + " Tons Capacity)";
      }

      if (headlineEl) {
        headlineEl.textContent = formatPHP(plan.economics.estMinPhp) + " – " + formatPHP(plan.economics.estMaxPhp);
      }

      if (subBadgeEl) {
        var bPalette = {
          emerald: "background:rgba(16,185,129,0.18);border:1px solid rgba(16,185,129,0.45);color:#34D399;",
          amber:   "background:rgba(251,191,36,0.16);border:1px solid rgba(251,191,36,0.45);color:#FBBF24;",
          sky:     "background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.45);color:#38BDF8;"
        };
        subBadgeEl.style.cssText = bPalette[plan.budget.color] || bPalette.sky;
        subBadgeEl.textContent = plan.budget.status;
      }

      if (budgetNoteEl) budgetNoteEl.textContent = plan.budget.guidance;
      if (liftsEl)      liftsEl.textContent = "~" + plan.operations.totalLifts + " Lifts (~" + plan.operations.totalTons.toFixed(1) + " Tons)";
      if (timeEl)       timeEl.textContent = plan.operations.daysSaved + " Days Faster (" + plan.operations.speedGainPct + "% Quicker)";
      if (aircraftEl)   aircraftEl.textContent = plan.profiles.aircraftMode;
      if (riggingEl)    riggingEl.textContent = plan.profiles.rigging;

      if (skyRangeEl)   skyRangeEl.textContent = formatPHP(plan.economics.estMidPhp) + " Est.";
      if (convTotalEl)  convTotalEl.textContent = formatPHP(plan.economics.convTotalPhp);
      if (convCrewEl)   convCrewEl.textContent = formatPHP(plan.economics.convCrewTotal);
      if (convInfraEl)  convInfraEl.textContent = formatPHP(plan.economics.convInfraAvoided);
      if (convDaysEl)   convDaysEl.textContent = "~" + plan.operations.convDays + " Days (Ground/Manual)";
      if (skyDaysEl)    skyDaysEl.textContent = plan.operations.skyDays + (plan.operations.skyDays === 1 ? " Day Aerial Dispatch" : " Days Aerial Dispatch");
      if (adviceEl)     adviceEl.textContent = plan.advice;

      var maxCost = Math.max(plan.economics.convTotalPhp, plan.economics.estMidPhp, 1);
      if (barConvEl) barConvEl.style.width = Math.min(100, Math.round((plan.economics.convTotalPhp / maxCost) * 100)) + "%";
      if (barSkyEl)  barSkyEl.style.width  = Math.min(100, Math.round((plan.economics.estMidPhp / maxCost) * 100)) + "%";

      // Wire Direct Pre-Filled Quote CTA -> contact.html
      var ctaBtn = document.getElementById("btn-tipc-consult-cta");
      if (ctaBtn) {
        var budgetTxt = plan.inputs.hasBudget ? ("Budget: ₱" + Math.round(plan.inputs.userBudget).toLocaleString()) : "Open Budget (Request Quote)";
        var summary = [
          "Service: " + plan.profiles.serviceLabel,
          "Site/Install Type: " + plan.profiles.siteLabel,
          "Situation: " + plan.profiles.situationLabel,
          "Planned Duration: " + plan.operations.skyDays + " day(s) (~" + plan.operations.totalLifts + " lifts)",
          "Lift Tier: " + plan.profiles.aircraftMode,
          budgetTxt,
          "Est. Mission Band: " + formatPHP(plan.economics.estMinPhp) + " - " + formatPHP(plan.economics.estMaxPhp)
        ].join(" | ");
        var q = "?subject=" + encodeURIComponent(plan.profiles.serviceShort + " Flight Quote") +
                "&service=" + encodeURIComponent(service) +
                "&site=" + encodeURIComponent(plan.profiles.siteLabel) +
                "&days=" + encodeURIComponent(String(plan.operations.skyDays)) +
                "&scope=" + encodeURIComponent(summary);
        ctaBtn.setAttribute("href", "contact.html" + q);
      }
    }

    // Event bindings
    [selService, selSite, selSituation, selWeight].forEach(function (el) {
      if (el) el.addEventListener("change", refreshPlanner);
    });

    if (inputDays && sliderDays) {
      sliderDays.addEventListener("input", function () {
        inputDays.value = this.value;
        refreshPlanner();
      });
      inputDays.addEventListener("input", function () {
        sliderDays.value = Math.max(1, Math.min(30, parseInt(this.value, 10) || 1));
        refreshPlanner();
      });
    }

    if (inputBudget && sliderBudget) {
      sliderBudget.addEventListener("input", function () {
        if (chkNoBudget && chkNoBudget.checked) chkNoBudget.checked = false;
        inputBudget.value = this.value;
        refreshPlanner();
      });
      inputBudget.addEventListener("input", function () {
        if (chkNoBudget && chkNoBudget.checked && Number(this.value) > 0) chkNoBudget.checked = false;
        sliderBudget.value = Math.min(1500000, Math.max(0, parseFloat(this.value) || 0));
        refreshPlanner();
      });
    }

    if (chkNoBudget) {
      chkNoBudget.addEventListener("change", refreshPlanner);
    }

    // 1-Tap Quick Mission Presets
    var missionPresets = document.querySelectorAll(".js-mission-preset");
    missionPresets.forEach(function (btn) {
      btn.addEventListener("click", function () {
        missionPresets.forEach(function (b) {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        var s   = btn.getAttribute("data-service");
        var st  = btn.getAttribute("data-site");
        var sit = btn.getAttribute("data-situation");
        var wt  = btn.getAttribute("data-weight-tier");
        var d   = btn.getAttribute("data-days");
        var bdg = btn.getAttribute("data-budget");

        if (s && selService)     selService.value = s;
        if (st && selSite)       selSite.value = st;
        if (sit && selSituation) selSituation.value = sit;
        if (wt && selWeight)     selWeight.value = wt;
        if (d && inputDays && sliderDays) {
          inputDays.value = d;
          sliderDays.value = d;
        }
        if (bdg !== null && inputBudget && sliderBudget) {
          if (chkNoBudget) chkNoBudget.checked = false;
          inputBudget.value = bdg;
          sliderBudget.value = bdg;
        }
        refreshPlanner();
      });
    });

    // Run live right away
    refreshPlanner();
  }

  /* ── 6. Live Flight Feasibility UI (index.html Tab 2 & contact.html) ── */
  function initFlightFeasibilityUI() {
    var btn          = document.getElementById("calc-evaluate-btn");
    var weightInput  = document.getElementById("input-payload-weight");
    var weightSlider = document.getElementById("slider-payload");
    var altInput     = document.getElementById("input-altitude");
    var altSlider    = document.getElementById("slider-altitude");

    if (!weightInput && !altInput) return;

    function runLiveCheck() {
      var rawW = weightInput ? weightInput.value : "";
      var rawA = altInput ? altInput.value : "0";
      var weight   = rawW === "" ? 0 : parseFloat(rawW);
      var altitude = rawA === "" ? 0 : parseFloat(rawA);
      if (isNaN(weight)) weight = 0;
      if (isNaN(altitude)) altitude = 0;

      var result   = evaluateFlightFeasibility(weight, altitude);
      var panel    = document.getElementById("calc-result-panel");
      var badge    = document.getElementById("calc-status-badge");
      var modeEl   = document.getElementById("calc-mode-badge");
      var msgEl    = document.getElementById("calc-message");
      var pBar     = document.getElementById("calc-payload-bar");
      var pPct     = document.getElementById("calc-payload-pct");
      var aBar     = document.getElementById("calc-alt-bar");
      var aPct     = document.getElementById("calc-alt-pct");

      if (panel) panel.classList.remove("hidden");
      if (badge) {
        var styleMap = {
          success: "background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.38);color:#34D399;",
          warning: "background:rgba(251,191,36,0.16);border:1px solid rgba(251,191,36,0.38);color:#FBBF24;",
          error:   "background:rgba(239,68,68,0.16);border:1px solid rgba(239,68,68,0.38);color:#F87171;",
          invalid: "background:rgba(251,191,36,0.16);border:1px solid rgba(251,191,36,0.38);color:#FBBF24;"
        };
        badge.className = "result-badge";
        badge.style.cssText = styleMap[result.severity] || styleMap.invalid;
        badge.textContent = "● " + result.status;
      }
      if (modeEl && result.modeLabel) modeEl.textContent = result.modeLabel;
      if (msgEl) msgEl.textContent = result.message;

      var pCap = weight > LIMITS.MAX_DUAL_BATTERY_PAYLOAD_KG ? LIMITS.MAX_SINGLE_BATTERY_PAYLOAD_KG : LIMITS.MAX_DUAL_BATTERY_PAYLOAD_KG;
      var pUsage = weight > 0 ? Math.min(100, Math.round((weight / pCap) * 100)) : 0;
      var aUsage = altitude > 0 ? Math.min(100, Math.round((altitude / LIMITS.MAX_ALTITUDE_METERS) * 100)) : 0;

      if (pBar) pBar.style.width = pUsage + "%";
      if (pPct) pPct.textContent = pUsage + "%";
      if (aBar) aBar.style.width = aUsage + "%";
      if (aPct) aPct.textContent = aUsage + "%";
    }

    var flightPresets = document.querySelectorAll(".js-flight-preset");
    function clearPresetHighlight() {
      flightPresets.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
    }

    if (weightInput && weightSlider) {
      weightSlider.addEventListener("input", function () {
        weightInput.value = this.value;
        clearPresetHighlight();
        runLiveCheck();
      });
      weightInput.addEventListener("input", function () {
        weightSlider.value = Math.min(200, Math.max(0, parseFloat(this.value) || 0));
        clearPresetHighlight();
        runLiveCheck();
      });
    }

    if (altInput && altSlider) {
      altSlider.addEventListener("input", function () {
        altInput.value = this.value;
        clearPresetHighlight();
        runLiveCheck();
      });
      altInput.addEventListener("input", function () {
        altSlider.value = Math.min(8000, Math.max(0, parseFloat(this.value) || 0));
        clearPresetHighlight();
        runLiveCheck();
      });
    }

    flightPresets.forEach(function (presetBtn) {
      presetBtn.addEventListener("click", function () {
        var w = presetBtn.getAttribute("data-weight");
        var a = presetBtn.getAttribute("data-alt");
        if (w && weightInput && weightSlider) { weightInput.value = w; weightSlider.value = w; }
        if (a && altInput && altSlider) { altInput.value = a; altSlider.value = a; }
        clearPresetHighlight();
        presetBtn.classList.add("active");
        presetBtn.setAttribute("aria-pressed", "true");
        runLiveCheck();
      });
    });

    if (btn) btn.addEventListener("click", runLiveCheck);

    // Contact Page Helper: "Apply Checked Specs to Form ↑"
    var applyFormBtn = document.getElementById("btn-apply-feasibility-form");
    if (applyFormBtn) {
      applyFormBtn.addEventListener("click", function () {
        var w = parseFloat((weightInput || {}).value) || 0;
        var a = parseFloat((altInput || {}).value) || 0;
        var res = evaluateFlightFeasibility(w, a);

        var payloadSelect = document.getElementById("payload");
        if (payloadSelect) {
          if (w <= 30)       payloadSelect.value = "0-30kg";
          else if (w <= 60)  payloadSelect.value = "30-60kg";
          else if (w <= 85)  payloadSelect.value = "60-85kg";
          else if (w <= 100 && payloadSelect.querySelector('option[value="85-100kg"]')) payloadSelect.value = "85-100kg";
          else               payloadSelect.value = "85kg+";
        }

        var msgBox = document.getElementById("message");
        if (msgBox) {
          var line = "Pre-Flight Check: " + w.toFixed(1) + " kg per lift @ " + a.toFixed(0) + " m ASL (" + res.status + ").";
          var existing = msgBox.value.trim();
          if (!existing.includes("Pre-Flight Check:")) {
            msgBox.value = existing ? (existing + "\n" + line) : line;
          } else {
            msgBox.value = existing.replace(/Pre-Flight Check:[^\n]*/g, line);
          }
        }

        var formEl = document.getElementById("consultation-form");
        if (formEl) formEl.scrollIntoView({ behavior: "smooth", block: "start" });
        if (typeof global.showToast === "function") {
          global.showToast("Pre-flight cargo weight & elevation applied to your inquiry form above.", "info");
        }
      });
    }

    runLiveCheck();
  }

  /* ── 7. Backward-Compatible Legacy TIPC Engine ────────────── */
  var terrainMultipliers = {
    "luzon-highland-cordillera": { name: "Cordillera Central Mountain Ridge", convDays: 1.55, convDirect: 1.28, skyDays: 0.95, skyDirect: 1.12, defaultRoad: 480000 },
    "steep": { name: "Cordillera Mountain Ridge", convDays: 1.20, convDirect: 1.10, skyDays: 0.95, skyDirect: 1.00, defaultRoad: 450000 },
    "moderate": { name: "Central Luzon Plains", convDays: 0.75, convDirect: 0.88, skyDays: 0.65, skyDirect: 0.90, defaultRoad: 180000 },
    "extreme": { name: "Sierra Madre Rainforest", convDays: 1.65, convDirect: 1.30, skyDays: 1.15, skyDirect: 1.15, defaultRoad: 600000 }
  };

  function calculateTIPC(params) {
    var p = params || {};
    var panels      = Math.max(10, parseInt(p.panelsCount, 10) || 240);
    var panelWeight = Math.max(10, parseFloat(p.panelWeightKg) || 33);
    var terrain     = p.terrainType || "luzon-highland-cordillera";
    var roadCost    = (p.roadCost !== undefined && p.roadCost !== null) ? Math.max(0, parseFloat(p.roadCost)) : 300000;
    var prelimDaily = (p.prelimDaily !== undefined && p.prelimDaily !== null) ? Math.max(0, parseFloat(p.prelimDaily)) : 20000;
    var mult        = terrainMultipliers[terrain] || terrainMultipliers.steep;
    var scale       = panels / 240;
    var totalCargoKg = panels * panelWeight;
    var totalFlights = Math.ceil(totalCargoKg / 68);
    var convDays    = Math.max(3, Math.round(10 * scale * mult.convDays));
    var convPrelims = convDays * prelimDaily;
    var convDirect  = Math.round(150000 * scale * mult.convDirect);
    var convRoads   = Math.round(roadCost);
    var convTIPC    = convDirect + convPrelims + convRoads;
    var skyDays     = Math.max(2, Math.round(5 * scale * mult.skyDays));
    var skyPrelims  = skyDays * prelimDaily;
    var skyDirect   = Math.round(419000 * scale * mult.skyDirect);
    var skyTIPC     = skyDirect + skyPrelims;
    var netSavings  = convTIPC - skyTIPC;
    return {
      inputs: { panels: panels, panelWeight: panelWeight, terrain: terrain, roadCost: roadCost, totalCargoKg: totalCargoKg, totalFlights: totalFlights },
      conventional: { days: convDays, direct: convDirect, prelims: convPrelims, roads: convRoads, totalTIPC: convTIPC },
      skycrane: { days: skyDays, direct: skyDirect, prelims: skyPrelims, roads: 0, totalTIPC: skyTIPC, totalFlights: totalFlights },
      impact: {
        netSavings: netSavings,
        netSavingsPct: convTIPC > 0 ? (netSavings / convTIPC) * 100 : 0,
        daysSaved: Math.max(0, convDays - skyDays),
        compressionPct: convDays > 0 ? Math.round(((convDays - skyDays) / convDays) * 100) : 50,
        isSavings: netSavings > 0
      }
    };
  }

  /* ── 8. Exports & Auto-Init ───────────────────────────────── */
  global.evaluateFlightFeasibility = evaluateFlightFeasibility;
  global.calculateSmartMissionPlan = calculateSmartMissionPlan;
  global.calculateTIPC             = calculateTIPC;
  global.formatPHP                 = formatPHP;

  global.SkyCraneCalc = {
    terrainMultipliers: terrainMultipliers,
    SERVICE_PROFILES  : SERVICE_PROFILES,
    SITE_PROFILES     : SITE_PROFILES,
    SITUATION_PROFILES: SITUATION_PROFILES,
    WEIGHT_TIERS      : WEIGHT_TIERS,
    evaluate          : evaluateFlightFeasibility,
    planMission       : calculateSmartMissionPlan,
    calculateTIPC     : calculateTIPC,
    formatPHP         : formatPHP,
    LIMITS            : LIMITS
  };

  document.addEventListener("DOMContentLoaded", function () {
    initSmartMissionPlannerUI();
    initFlightFeasibilityUI();
  });

})(window);

/* ── 9. Tab Switcher (index.html) ──────────────────────────── */
window.switchCalcTab = function (tab) {
  var tipcPanel      = document.getElementById("panel-tipc-savings");
  var profilePanel   = document.getElementById("panel-flight-profile");
  var btnTipc        = document.getElementById("tab-btn-tipc");
  var btnFeasibility = document.getElementById("tab-btn-feasibility");
  if (!tipcPanel || !profilePanel) return;

  if (tab === "tipc") {
    profilePanel.classList.add("hidden");
    profilePanel.style.display = "none";
    tipcPanel.classList.remove("hidden");
    tipcPanel.classList.add("visible");
    tipcPanel.style.display = "block";
    tipcPanel.style.opacity = "1";
    tipcPanel.style.transform = "none";

    if (btnTipc) {
      btnTipc.classList.add("active", "tab-orange");
      btnTipc.setAttribute("aria-selected", "true");
    }
    if (btnFeasibility) {
      btnFeasibility.classList.remove("active", "tab-orange");
      btnFeasibility.setAttribute("aria-selected", "false");
    }
  } else {
    tipcPanel.classList.add("hidden");
    tipcPanel.style.display = "none";
    profilePanel.classList.remove("hidden");
    profilePanel.classList.add("visible");
    profilePanel.style.display = "block";
    profilePanel.style.opacity = "1";
    profilePanel.style.transform = "none";

    if (btnFeasibility) {
      btnFeasibility.classList.add("active");
      btnFeasibility.classList.remove("tab-orange");
      btnFeasibility.setAttribute("aria-selected", "true");
    }
    if (btnTipc) {
      btnTipc.classList.remove("active", "tab-orange");
      btnTipc.setAttribute("aria-selected", "false");
    }
  }
};

/* ── 10. Fleet Page Lightweight Calculator Adapter ─────────── */
window.runFlightCalc = function () {
  var weightEl = document.getElementById("calc-weight");
  var altEl    = document.getElementById("calc-altitude");
  var outEl    = document.getElementById("calc-result");
  if (!weightEl || !altEl || !outEl || typeof window.evaluateFlightFeasibility !== "function") return;

  var w = parseFloat(weightEl.value);
  var a = parseFloat(altEl.value);
  var res = window.evaluateFlightFeasibility(w, isNaN(a) ? 0 : a);

  var palette = {
    success: "background:#ECFDF5;border-color:#A7F3D0;color:#065F46;",
    warning: "background:#FFFBEB;border-color:#FDE68A;color:#92400E;",
    error:   "background:#FEF2F2;border-color:#FECACA;color:#991B1B;",
    invalid: "background:#FFFBEB;border-color:#FDE68A;color:#92400E;"
  };
  outEl.className = "rounded-xl p-4 border text-sm font-semibold leading-relaxed";
  outEl.style.cssText = palette[res.severity] || palette.invalid;
  outEl.innerHTML = "";
  var titleEl = document.createElement("div");
  titleEl.style.fontWeight = "800";
  titleEl.style.marginBottom = "0.35rem";
  titleEl.textContent = res.status;
  var msgEl = document.createElement("p");
  msgEl.style.fontWeight = "500";
  msgEl.style.margin = "0";
  msgEl.textContent = res.message;
  outEl.appendChild(titleEl);
  outEl.appendChild(msgEl);
  outEl.classList.remove("hidden");
};
