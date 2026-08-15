/* 
  CONTINUUM — Route Finder & Trade-off Calculator Utility
*/

window.RouteCalculator = {
  ports: [
    { id: 'ras_tanura', name: 'Ras Tanura (Saudi Arabia - Persian Gulf)' },
    { id: 'jubail', name: 'Jubail Industrial Port (Saudi Arabia)' },
    { id: 'fujairah', name: 'Fujairah Port (UAE - Gulf of Oman Bypass)' },
    { id: 'yanbu', name: 'Yanbu Commercial Port (Red Sea Bypass)' },
    { id: 'rotterdam', name: 'Rotterdam Terminal (Europe)' },
    { id: 'yokohama', name: 'Yokohama Refinery Hub (Japan)' },
    { id: 'singapore', name: 'Singapore Energy Gateway' },
    { id: 'ningbo', name: 'Ningbo-Zhoushan Port (China)' }
  ],

  calculateRoutes(originId, destId) {
    const origin = this.ports.find(p => p.id === originId) || this.ports[0];
    const dest = this.ports.find(p => p.id === destId) || this.ports[4];

    // Standard Direct Route (Transits Strait of Hormuz)
    const baseDays = destId === 'rotterdam' ? 21 : (destId === 'yokohama' ? 17 : 14);
    const baseCostPerBbl = 2.40;

    return [
      {
        id: 'route_standard',
        name: 'Route A: Direct Transit via Strait of Hormuz',
        type: 'STANDARD',
        straitTransited: true,
        transitDays: baseDays,
        costPerBarrel: `$${baseCostPerBbl.toFixed(2)}`,
        insuranceSurcharge: 'Standard ($0.04/DWT)',
        riskLevel: 'HIGH DISRUPTION EXPOSURE',
        riskBadgeClass: 'badge-danger',
        description: 'Standard deepwater sea lane passing through the 21-mile Strait chokepoint. Zero defense buffer if Strait closes.',
        tradeoffSummary: 'Fastest & cheapest in peacetime; 100% vulnerability during crisis.'
      },
      {
        id: 'route_fujairah_bypass',
        name: 'Route B: East-West Fujairah Pipeline Bypass',
        type: 'NETWORK_POOL_BYPASS',
        straitTransited: false,
        transitDays: baseDays + 1,
        costPerBarrel: `$${(baseCostPerBbl * 1.08).toFixed(2)} (+8%)`,
        insuranceSurcharge: 'Low Risk ($0.06/DWT)',
        riskLevel: 'PRE-BANKED RESILIENCE (SAFE)',
        riskBadgeClass: 'badge-calm',
        description: 'Pipes crude via Habshan-Fujairah pipeline to Gulf of Oman deepwater berth, bypassing Strait of Hormuz entirely.',
        tradeoffSummary: '+1 day transit, +8% pipeline tariff. Complete Strait immunity.'
      },
      {
        id: 'route_redsea_yanbu',
        name: 'Route C: Saudi East-West Pipeline to Yanbu (Red Sea)',
        type: 'NETWORK_POOL_BYPASS',
        straitTransited: false,
        transitDays: baseDays + 3,
        costPerBarrel: `$${(baseCostPerBbl * 1.14).toFixed(2)} (+14%)`,
        insuranceSurcharge: 'Standard Red Sea ($0.08/DWT)',
        riskLevel: 'PRE-BANKED RESILIENCE (SAFE)',
        riskBadgeClass: 'badge-calm',
        description: 'Pipes crude 1,200km west to Yanbu Port on the Red Sea coast. Ships load outside the Persian Gulf.',
        tradeoffSummary: '+3 days transit, +14% overland tariff. Bypasses Persian Gulf completely.'
      },
      {
        id: 'route_cape_reroute',
        name: 'Route D: Emergency Cape of Good Hope Reroute',
        type: 'EMERGENCY_SPOT',
        straitTransited: false,
        transitDays: baseDays + 14,
        costPerBarrel: `$${(baseCostPerBbl * 1.48).toFixed(2)} (+48%)`,
        insuranceSurcharge: 'Emergency Spot War Risk ($0.85/DWT)',
        riskLevel: 'HIGH COST & DELAY EXPOSURE',
        riskBadgeClass: 'badge-warning',
        description: 'Long-haul circumnavigation around the African continent. Used as last resort if both Strait & Suez are blocked.',
        tradeoffSummary: '+14 extra days, +48% freight cost surge. High fuel burn.'
      }
    ];
  }
};
