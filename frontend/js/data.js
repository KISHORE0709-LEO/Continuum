/* 
  CONTINUUM — Mock Data & Global Domain Engine Data
*/

window.ContinuumData = {
  // Global Network State
  networkStats: {
    memberCompanies: 142,
    totalPooledCapacityBbl: 18450000, // 18.45M Barrels / MT
    resilienceCredits: 4250000,
    straitStatus: 'CALM', // CALM | MONITORING | CRISIS
    straitClosureIndex: 14, // 0 to 100
    telemetrySignals: {
      chokePointAIS: 'Normal (14.2 knots avg)',
      insurancePremium: 'Baseline ($0.04/DWT)',
      navalAlertLevel: 'DEFCON 4 (Routine Patrol)',
      crudeFlowRate: '17.8M bbl/day'
    }
  },

  // Mock User Identities for Demo
  users: {
    guest: null,
    companyUser: {
      id: 'usr_01',
      name: 'Elena Rostova',
      role: 'companyUser',
      roleTitle: 'Logistics Operations Lead',
      companyId: 'comp_aramco',
      companyName: 'Aramco Supply & Trading',
      companyIndustry: 'Refiner & Importer',
      creditBalance: 1250000,
      avatar: 'ER'
    },
    companyAdmin: {
      id: 'usr_02',
      name: 'Tariq Al-Mansoor',
      role: 'companyAdmin',
      roleTitle: 'VP Global Supply Chain & Logistics',
      companyId: 'comp_aramco',
      companyName: 'Aramco Supply & Trading',
      companyIndustry: 'Refiner & Importer',
      creditBalance: 3400000,
      avatar: 'TA'
    },
    platformAdmin: {
      id: 'usr_03',
      name: 'Marcus Vance',
      role: 'platformAdmin',
      roleTitle: 'Continuum Chief Operations Director',
      companyId: 'comp_continuum',
      companyName: 'Continuum Global Platform',
      avatar: 'MV'
    }
  },

  // Capacity Pool Listings
  capacityPool: [
    {
      id: 'cap_101',
      type: 'Tanker Slot',
      category: 'VLCC Supertanker',
      location: 'Ras Tanura → Ningbo Port',
      amount: '300,000 bbl',
      ownerCompany: 'Aramco Supply & Trading',
      ownerId: 'comp_aramco',
      status: 'VERIFIED',
      creditCost: 45000,
      availableWindow: 'Aug 20 - Aug 30',
      description: 'Spare compartment on VLCC Safaniya. Certified clean crude storage.'
    },
    {
      id: 'cap_102',
      type: 'Storage Tank',
      category: 'Fujairah Terminal B',
      location: 'Fujairah (Bypass Strait)',
      amount: '500,000 bbl',
      ownerCompany: 'Reliance Petroleum Trading',
      ownerId: 'comp_reliance',
      status: 'VERIFIED',
      creditCost: 75000,
      availableWindow: 'Immediate / 90 Days',
      description: 'Deepwater access terminal outside the Strait. Direct pipeline connection.'
    },
    {
      id: 'cap_103',
      type: 'Pipeline Allocation',
      category: 'East-West Pipeline',
      location: 'Abqaiq → Yanbu Port (Red Sea)',
      amount: '200,000 bbl/day',
      ownerCompany: 'TotalEnergies Logistics',
      ownerId: 'comp_total',
      status: 'VERIFIED',
      creditCost: 32000,
      availableWindow: 'Aug 25 - Sep 15',
      description: 'Bypass pipeline routing capacity to Red Sea export terminal.'
    },
    {
      id: 'cap_104',
      type: 'Floating Storage',
      category: 'LNG Offshore Tanker',
      location: 'Gulf of Oman (Anchor Zone 4)',
      amount: '120,000 m³ LNG',
      ownerCompany: 'JERA Global Energy',
      ownerId: 'comp_jera',
      status: 'VERIFIED',
      creditCost: 95000,
      availableWindow: 'Immediate',
      description: 'Cryogenic offshore floating storage vessel anchored outside choke point.'
    },
    {
      id: 'cap_105',
      type: 'Storage Tank',
      category: 'Ruwais Refinery Tank Farm',
      location: 'Abu Dhabi',
      amount: '180,000 bbl Naphtha',
      ownerCompany: 'Sinopec International',
      ownerId: 'comp_sinopec',
      status: 'VERIFIED',
      creditCost: 28000,
      availableWindow: 'Sep 01 - Sep 30',
      description: 'High-grade chemical feedstock buffer storage.'
    }
  ],

  // Requests submitted by companies needing capacity
  capacityRequests: [
    {
      id: 'req_201',
      requestorCompany: 'Uniper Energy Refineries',
      requestorUser: 'Hans Gruber',
      type: 'Storage Tank',
      requiredAmount: '250,000 bbl',
      locationNeeded: 'Fujairah / Gulf of Oman',
      targetWindow: 'Next 14 Days',
      maxCreditBudget: 40000,
      status: 'PENDING_MATCH'
    },
    {
      id: 'req_202',
      requestorCompany: 'Aramco Supply & Trading',
      requestorUser: 'Elena Rostova',
      type: 'Tanker Slot',
      requiredAmount: '150,000 bbl',
      locationNeeded: 'Yanbu → Rotterdam',
      targetWindow: 'Aug 28 - Sep 05',
      maxCreditBudget: 25000,
      status: 'AWAITING_COMPANY_ADMIN' // Needs Tariq's approval first
    }
  ],

  // Approvals Queue (for Company Admin Tariq Al-Mansoor)
  companyAdminApprovals: [
    {
      id: 'app_301',
      type: 'PROPOSAL',
      submittedBy: 'Elena Rostova',
      title: 'Pre-Commit 100,000 bbl Compartment on VLCC Al-Khafji',
      details: 'Commit spare compartment for 30 days into Continuum Pool. Will earn 15,000 Resilience Credits.',
      submittedAt: 'Today, 14:20'
    },
    {
      id: 'app_302',
      type: 'REQUEST',
      submittedBy: 'Elena Rostova',
      title: 'Request 150,000 bbl Tanker Slot from Yanbu → Rotterdam',
      details: 'Emergency allocation request using Red Sea bypass route. Budget: 25,000 Resilience Credits.',
      submittedAt: 'Today, 11:05'
    }
  ],

  // Pending Verifications Queue (for Platform Admin Marcus Vance)
  pendingCompanyVerifications: [
    {
      id: 'ver_501',
      companyName: 'Oman Refineries & Petroleum (OQ)',
      industry: 'Refinery & Logistics',
      contactPerson: 'Khalfan Al-Busaidi',
      straitExposure: 'Transits 4.2M bbl/month through Strait choke point.',
      submittedDate: '2026-08-14',
      auditDocuments: ['Vessel_Registry.pdf', 'Fujairah_Storage_Audit.pdf', 'Bank_Credit_Letter.pdf'],
      status: 'UNDER_REVIEW'
    },
    {
      id: 'ver_502',
      companyName: 'Formosa Petrochemical Corp',
      industry: 'Chemical Manufacturer',
      contactPerson: 'Chen Wei-Ming',
      straitExposure: 'Requires continuous naphtha feedstock imports from Jubail.',
      submittedDate: '2026-08-15',
      auditDocuments: ['Supply_Chain_Exposure_Report.pdf', 'Legal_Authorization.pdf'],
      status: 'UNDER_REVIEW'
    }
  ],

  // Group Booking Syndicate Deals
  groupBookings: [
    {
      id: 'gb_701',
      title: '300,000 DWT Supertanker Syndicate #GB-104',
      route: 'Ras Tanura → Singapore',
      totalCapacity: '300,000 bbl',
      participants: ['Sinopec International', 'JERA Energy', 'Formosa Petrochemical'],
      slotsFilled: 3,
      totalSlots: 4,
      costPerSlotCredits: 18000,
      status: 'OPEN',
      departureWindow: 'Sep 05 - Sep 10'
    },
    {
      id: 'gb_702',
      title: 'Fujairah Strategic Buffer Storage Joint Pool #GB-108',
      route: 'Fujairah Offshore Outer Anchorage',
      totalCapacity: '1,000,000 bbl',
      participants: ['Aramco Supply & Trading', 'TotalEnergies'],
      slotsFilled: 2,
      totalSlots: 5,
      costPerSlotCredits: 35000,
      status: 'OPEN',
      departureWindow: 'Immediate Lock'
    }
  ],

  // Backup Supply Agreements ("Activate on Strait Closure")
  backupDeals: [
    {
      id: 'bd_801',
      title: 'Yanbu Red Sea Pipeline Emergency Bypass Contract',
      counterparty: 'Saudi Aramco Pipeline Operations',
      guaranteedCapacity: '250,000 bbl/day',
      triggerCondition: 'Strait Closure Index > 70%',
      rateTerms: 'Fixed Pre-Agreed Rate ($1.85/bbl surcharge, zero spot surge)',
      status: 'SIGNED & ACTIVE',
      approvedBy: 'Tariq Al-Mansoor'
    },
    {
      id: 'bd_802',
      title: 'Fujairah Deepwater Crude Swap Agreement',
      counterparty: 'Reliance Logistics Terminal',
      guaranteedCapacity: '400,000 bbl Spot Swap',
      triggerCondition: 'Naval Blockade / Insurance War Risk Exceeded',
      rateTerms: 'Credit Barter at 1:1 Resilience Ratio',
      status: 'PENDING_ADMIN_SIGNATURE',
      approvedBy: null
    }
  ],

  // Matched Crisis Capacity (For Crisis Mode Confirmation)
  crisisMatches: [
    {
      id: 'match_9901',
      neededBy: 'Aramco Supply & Trading',
      matchedWith: 'Reliance Petroleum Trading',
      capacityType: 'Fujairah Offshore Deepwater Tanker Slot (Bypass Strait)',
      volume: '350,000 Barrels Crude Oil',
      estArrival: '36 Hours',
      creditCost: 52000,
      status: 'AWAITING_ADMIN_CONFIRMATION' // Requires 1-Click execution by Tariq Al-Mansoor!
    }
  ],

  // Notifications Stream
  notifications: [
    {
      id: 'notif_1',
      title: 'Strait Telemetry Updated',
      body: 'Strait Closure Index remains calm at 14%. All AIS tracks normal.',
      timestamp: '10 mins ago',
      type: 'INFO'
    },
    {
      id: 'notif_2',
      title: 'New Capacity Pre-Commitment Submitted',
      body: 'Elena Rostova proposed committing 100,000 bbl on VLCC Al-Khafji. Approval required.',
      timestamp: '2 hours ago',
      type: 'APPROVAL_NEEDED'
    },
    {
      id: 'notif_3',
      title: 'Resilience Credit Dividend Issued',
      body: '+45,000 RC credited to Aramco pool account for August pre-commitments.',
      timestamp: '1 day ago',
      type: 'CREDIT'
    }
  ],

  // System Audit Log
  auditLogs: [
    { timestamp: '2026-08-15 19:45', actor: 'Platform Admin (M. Vance)', action: 'Verified Company: Reliance Petroleum', details: '4-point verification check completed.' },
    { timestamp: '2026-08-15 18:30', actor: 'Company Admin (T. Al-Mansoor)', action: 'Signed Backup Deal #BD-801', details: 'Yanbu Red Sea pipeline contract locked.' },
    { timestamp: '2026-08-15 14:20', actor: 'Company User (E. Rostova)', action: 'Proposed Capacity #cap_101', details: '300,000 bbl VLCC compartment pre-committed.' }
  ]
};
