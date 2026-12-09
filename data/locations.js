/**
 * 4-Level South Indian Hyperlocal Location Hierarchy:
 * Level 1: State -> Level 2: City -> Level 3: Area/Locality -> Level 4: Street / Apartment / Landmark tags
 */

export const LOCATION_HIERARCHY = {
  'Tamil Nadu': {
    Chennai: {
      Velachery: ['100 Feet Bypass Road', 'Vijaya Nagar 2nd Main Rd', 'Tansi Nagar', 'Near Phoenix MarketCity'],
      Adyar: ['Gandhi Nagar 1st Main Rd', 'LB Road', 'Indira Nagar 3rd Cross', 'Near Adyar Depot'],
      'Anna Nagar': ['2nd Avenue', 'Shanthi Colony', 'Tower Park Road', 'Near Roundtana'],
      Mylapore: ['Luz Church Road', 'East Mada Street', 'Near Kapaleeshwarar Temple'],
      Tambaram: ['East Tambaram MCC Road', 'Selaiyur Main Road', 'Near Tambaram Railway Station'],
    },
    Coimbatore: {
      'RS Puram': ['DB Road', 'Thadagam Road', 'Near Lawley Road Junction'],
      Peelamedu: ['Avinashi Road', 'Hopes College Road', 'Near PSG Tech'],
      SaibabaColony: ['NSR Road', 'Mettupalayam Road', 'Near Kovai Pazhamudir'],
    },
    Madurai: {
      'KK Nagar': ['80 Feet Road', 'Anna Bus Stand Road', 'Near Wakf Board College'],
      'Anna Nagar': ['80 Feet Main Road', 'Near Ambiga Theatre', 'Suguna Store Road'],
      Simmakkal: ['West Masi Street', 'Near Meenakshi Amman Temple'],
    },
  },
  Karnataka: {
    Bengaluru: {
      Indiranagar: ['100 Feet Road', '12th Main Road', 'CMH Road', 'Near Metro Station'],
      Jayanagar: ['4th Block 11th Main', '9th Block East End', 'Near Cool Joint'],
      Whitefield: ['Prestige Shantiniketan', 'ITPL Main Road', 'Brigade Cosmopolis', 'Varthur Kodi'],
      Koramangala: ['4th Block 80 Feet Rd', '6th Block Sony Signal', '1st Block Jakkasandra'],
      Malleshwaram: ['8th Cross Road', 'Sampige Road', 'Margosa Road', 'Near Sankey Tank'],
    },
    Mysuru: {
      Gokulam: ['3rd Stage Contour Road', 'Kalidasa Road', 'Near Yoga Shala'],
      Vijayanagar: ['1st Stage High Tension Rd', '2nd Stage Water Tank Rd'],
      Saraswathipuram: ['14th Main Road', 'Near Kukkarahalli Lake'],
    },
  },
  Kerala: {
    Kochi: {
      Kakkanad: ['Infopark Express Way', 'Seaport-Airport Road', 'Olive Courtyard', 'Near Civil Station'],
      Edappally: ['NH Bypass Road', 'Changampuzha Nagar', 'Near Lulu Mall'],
      Panampilly: ['Panampilly Nagar Main Ave', 'Giri Nagar', 'Near Central Park'],
    },
    Thiruvananthapuram: {
      Kazhakootam: ['Technopark Phase 1 Rd', 'Asset Orchestra', 'Near Bypass Junction'],
      Kowdiar: ['Kowdiar Square', 'Ambalamukku Road', 'Near Golf Club'],
      Pattom: ['Kesavadasapuram Road', 'Marappalam Lane'],
    },
  },
  Telangana: {
    Hyderabad: {
      Kondapur: ['Botanical Garden Road', 'Aparna Sarovar', 'Kothaguda X Road', 'Raghavendra Colony'],
      'Jubilee Hills': ['Road No. 36', 'Road No. 45', 'Near Peddamma Temple'],
      Madhapur: ['Ayyappa Society', '100 Feet Road', 'Image Hospital Lane'],
      Gachibowli: ['DLF Cyber City Rd', 'My Home Vihanga', 'Financial District'],
    },
  },
  'Andhra Pradesh': {
    Vijayawada: {
      BenzCircle: ['MG Road', 'Patamata Lanka', 'Near Trendset Mall'],
      Governorpet: ['Eluru Road', 'Besant Road', 'Near Gandhi Park'],
    },
    Visakhapatnam: {
      MVPColony: ['Sector 4 Double Road', 'Sector 8 Park Lane', 'Near Rythu Bazaar'],
      Madhurawada: ['PM Palem', 'Kommadi Junction', 'Near Cricket Stadium'],
    },
  },
};

export function getStates() {
  return Object.keys(LOCATION_HIERARCHY);
}

export function getCitiesForState(stateName) {
  if (!stateName) {
    return Object.values(LOCATION_HIERARCHY).flatMap((cities) => Object.keys(cities));
  }
  return Object.keys(LOCATION_HIERARCHY[stateName] || {});
}

export function getStateForCity(cityName) {
  for (const [st, cities] of Object.entries(LOCATION_HIERARCHY)) {
    if (cities[cityName]) return st;
  }
  return '';
}

export function getAreasForCity(cityName) {
  if (!cityName) return [];
  for (const cities of Object.values(LOCATION_HIERARCHY)) {
    if (cities[cityName]) {
      return Object.keys(cities[cityName]);
    }
  }
  return [];
}

export function getStreetTagsForArea(cityName, areaName) {
  if (!cityName || !areaName) return [];
  for (const cities of Object.values(LOCATION_HIERARCHY)) {
    if (cities[cityName] && cities[cityName][areaName]) {
      return cities[cityName][areaName];
    }
  }
  return [];
}

export function getAllStreetTags() {
  const tags = new Set();
  Object.values(LOCATION_HIERARCHY).forEach((cities) => {
    Object.values(cities).forEach((areas) => {
      Object.values(areas).forEach((streets) => {
        streets.forEach((s) => tags.add(s));
      });
    });
  });
  return Array.from(tags);
}
