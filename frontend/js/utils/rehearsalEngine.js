/* 
  CONTINUUM — Crisis Rehearsal Simulator Utility
*/

window.RehearsalEngine = {
  scenarios: [
    {
      id: 'scen_7day',
      name: '7-Day Partial Blockade (Naval Maneuvers)',
      durationDays: 7,
      closureSeverity: '40% Transit Reduction',
      marketPriceSurge: '+35% Crude Spot Spike',
      description: 'Temporary naval exercise or mine scare narrows the shipping corridor. Tanker insurance rates spike 400%.'
    },
    {
      id: 'scen_30day',
      name: '30-Day Full Chokepoint Closure (Major Conflict)',
      durationDays: 30,
      closureSeverity: '100% Total Chokepoint Blockade',
      marketPriceSurge: '+120% Freight & Crude Surge ($140/bbl)',
      description: 'Physical chokepoint shut down. Open market spot capacity dries up completely in 47 minutes. Bidding wars erupt.'
    },
    {
      id: 'scen_60day',
      name: '60-Day Protracted Regional Crisis',
      durationDays: 60,
      closureSeverity: '100% Blockade + Infrastructure Damage',
      marketPriceSurge: '+250% Catastrophic Supply Shock',
      description: 'Extended regional emergency. Refineries without pre-banked mutual capacity face forced shutdowns.'
    }
  ],

  runSimulation(scenarioId, currentReserveDays = 18, dailyConsumptionBbl = 50000) {
    const scenario = this.scenarios.find(s => s.id === scenarioId) || this.scenarios[1];
    
    const daysOfStockRemaining = Math.max(0, currentReserveDays - (scenario.durationDays * 0.7)); // Without Continuum
    const deficitBarrels = Math.max(0, (scenario.durationDays - currentReserveDays) * dailyConsumptionBbl);
    
    // Financial Cost comparison
    const openMarketSpotLoss = deficitBarrels * 48; // $48/bbl premium on open spot emergency market
    const continuumPreBankedCost = deficitBarrels * 6.50; // Fixed mutual swap fee on Continuum
    const netSavingsWithContinuum = openMarketSpotLoss - continuumPreBankedCost;

    return {
      scenarioName: scenario.name,
      durationDays: scenario.durationDays,
      daysOfStockRemainingWithoutPool: daysOfStockRemaining,
      isStockExhausted: daysOfStockRemaining === 0,
      exhaustionDay: daysOfStockRemaining === 0 ? Math.round(currentReserveDays * 1.2) : null,
      unmetDeficitBarrels: deficitBarrels,
      openMarketCostExposure: openMarketSpotLoss,
      continuumMutualCost: continuumPreBankedCost,
      netValuePreserved: netSavingsWithContinuum,
      actionRecommendations: [
        {
          priority: 'CRITICAL',
          title: 'Pre-Commit 100,000 bbl Spare Storage at Fujairah',
          reason: 'Creates 12 days of additional emergency reserve buffer outside the Strait.'
        },
        {
          priority: 'HIGH',
          title: 'Lock In Backup Deal #BD-801 (Yanbu Red Sea Bypass)',
          reason: 'Guarantees pipeline allocation right at fixed $1.85/bbl surcharge instead of spot market.'
        },
        {
          priority: 'MEDIUM',
          title: 'Form Group-Booking Syndicate for 300k DWT VLCC',
          reason: 'Splits long-haul Cape reroute cost with 2 regional refinery partners.'
        }
      ]
    };
  }
};
