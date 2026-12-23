const SITE_CONFIG = {
  name: 'Atlas Station',
  cityLabel: 'Kenitra, Morocco',
  currency: 'MAD',
  phone: '+212 5 37 00 00 00',
  whatsappNumber: '212537000000',
  email: 'hello@atlasstation.example',
  address: 'KM 14 Autoroute A1, Kenitra, Morocco',
  coords: '34.2610° N, 6.5802° W',
  fuels: [
    { nameKey: 'fuelGasoil50', unit: '/L', price: 11.45, badgeKey: 'badgeHighFlow', accent: 'text-red-600' },
    { nameKey: 'fuelGasoilSuper', unit: '/L', price: 12.10, badgeKey: 'badgeAdditive', accent: 'text-blue-700' },
    { nameKey: 'fuelSansPlomb', unit: '/L', price: 13.60, badge: '95 RON', accent: 'text-slate-900' },
    { nameKey: 'fuelEV', unit: '/kWh', price: 3.40, badge: '180 kW', accent: 'text-blue-700' }
  ],
  lavage: {
    vehicles: [
      { id: 'sedan', labelKey: 'vehSedan', mult: 1.0 },
      { id: 'suv', labelKey: 'vehSuv', mult: 1.25 },
      { id: 'van', labelKey: 'vehVan', mult: 1.45 }
    ],
    packages: [
      { id: 'express', labelKey: 'pkgExpress', descKey: 'pkgExpressDesc', basePrice: 60, minutes: 15 },
      { id: 'ceramic', labelKey: 'pkgCeramic', descKey: 'pkgCeramicDesc', basePrice: 140, minutes: 35 },
      { id: 'chassis', labelKey: 'pkgChassis', descKey: 'pkgChassisDesc', basePrice: 190, minutes: 45 }
    ],
    slots: ['09:00', '10:00', '11:30', '13:00', '15:00', '16:30', '18:00']
  },
  hours: [
    { labelKey: 'hrsFuel', timeKey: 'hrs247' },
    { labelKey: 'hrsLavage', time: '07:00 – 22:30' },
    { labelKey: 'hrsResto', time: '06:30 – 23:30' },
    { labelKey: 'hrsEV', timeKey: 'hrs247' }
  ],
  menu: [
    { id: 'm1', catKey: 'catGrill', price: 78, prep: '12 min', veg: false, nameKey: 'm1Name', descKey: 'm1Desc' },
    { id: 'm2', catKey: 'catTagines', price: 85, prep: '18 min', veg: false, nameKey: 'm2Name', descKey: 'm2Desc' },
    { id: 'm3', catKey: 'catWraps', price: 54, prep: '9 min', veg: false, nameKey: 'm3Name', descKey: 'm3Desc' },
    { id: 'm4', catKey: 'catTagines', price: 68, prep: '12 min', veg: true, nameKey: 'm4Name', descKey: 'm4Desc' },
    { id: 'm5', catKey: 'catCoffee', price: 36, prep: '5 min', veg: true, nameKey: 'm5Name', descKey: 'm5Desc' },
    { id: 'm6', catKey: 'catDrinks', price: 28, prep: '4 min', veg: true, nameKey: 'm6Name', descKey: 'm6Desc' }
  ]
};