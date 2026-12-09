/**
 * 6 Core South Indian Home-Business Verticals & Tailored Attribute Schemas.
 */

export const VERTICALS = [
  {
    id: 'kitchen',
    icon: '🍛',
    labelKey: 'vert_kitchen',
    shortDescKey: 'vert_kitchen_desc',
    isFood: true,
    subcategories: ['Breakfast Tiffins', 'Homestyle Meals', 'Diet & Postpartum Food', 'Weekend Biryanis'],
    attributeFields: [
      { key: 'diet', labelKey: 'attr_diet', type: 'select', options: ['veg', 'nonveg', 'egg'], required: true },
      { key: 'spiceLevel', labelKey: 'attr_spice', type: 'select', options: ['Mild', 'Medium', 'Spicy'] },
      { key: 'cutoffTime', labelKey: 'attr_cutoff', type: 'text', placeholder: 'e.g. Order before 10:00 AM' },
      { key: 'portionLimit', labelKey: 'attr_portion_limit', type: 'number', placeholder: 'e.g. 25' },
      { key: 'allergens', labelKey: 'attr_allergens', type: 'text', placeholder: 'e.g. Nuts, Dairy, Gluten (optional)' },
    ],
  },
  {
    id: 'pantry',
    icon: '🫙',
    labelKey: 'vert_pantry',
    shortDescKey: 'vert_pantry_desc',
    isFood: true,
    subcategories: ['Idli & Paruppu Podis', 'Pickles & Thokku', 'Filter Coffee & Masala', 'Murukku & Sweets', 'Cold-Pressed Oils'],
    attributeFields: [
      { key: 'diet', labelKey: 'attr_diet', type: 'select', options: ['veg', 'nonveg', 'egg'], required: true },
      { key: 'packWeight', labelKey: 'attr_pack_weight', type: 'text', placeholder: 'e.g. 250g, 500g, 1L' },
      { key: 'shelfLife', labelKey: 'attr_shelf_life', type: 'text', placeholder: 'e.g. 3 months' },
      { key: 'preservativeFree', labelKey: 'attr_preservative_free', type: 'boolean' },
      { key: 'allergens', labelKey: 'attr_allergens', type: 'text', placeholder: 'e.g. Sesame, Peanuts (optional)' },
    ],
  },
  {
    id: 'tailoring',
    icon: '🧵',
    labelKey: 'vert_tailoring',
    shortDescKey: 'vert_tailoring_desc',
    isFood: false,
    subcategories: ['Saree Blouse Stitching', 'Churidar & Kurti', 'Saree Fall & Pico', 'Alterations', 'Kids Ethnic Wear'],
    attributeFields: [
      { key: 'turnaroundDays', labelKey: 'attr_turnaround', type: 'text', placeholder: 'e.g. 3-4 days' },
      { key: 'fabricIncluded', labelKey: 'attr_lining', type: 'select', options: ['Lining Included', 'Customer Fabric Only', 'Optional Add-on'] },
      { key: 'doorstepMeasurement', labelKey: 'attr_doorstep_measure', type: 'boolean' },
    ],
  },
  {
    id: 'tutors',
    icon: '📚',
    labelKey: 'vert_tutors',
    shortDescKey: 'vert_tutors_desc',
    isFood: false,
    subcategories: ['School Math & Science', 'Carnatic Vocal & Violin', 'Bharatanatyam', 'Spoken South Indian Languages', 'Kids Art & Coding'],
    attributeFields: [
      { key: 'ageGroup', labelKey: 'attr_age_group', type: 'text', placeholder: 'e.g. Ages 7-14' },
      { key: 'classMode', labelKey: 'attr_class_mode', type: 'select', options: ["At Tutor's Home", 'Online', 'Home Visit'] },
      { key: 'batchTimings', labelKey: 'attr_batch_timings', type: 'text', placeholder: 'e.g. Mon/Wed/Fri 5:00 PM' },
      { key: 'feeUnit', labelKey: 'attr_fee_unit', type: 'select', options: ['Per Session', 'Per Month'] },
    ],
  },
  {
    id: 'wellness',
    icon: '🌿',
    labelKey: 'vert_wellness',
    shortDescKey: 'vert_wellness_desc',
    isFood: false,
    subcategories: ['Bridal & Festive Mehendi', 'Herbal Soaps & Hair Oils', 'Home Facials & Threading', 'Yoga & Physiotherapy'],
    attributeFields: [
      { key: 'durationMins', labelKey: 'attr_duration', type: 'text', placeholder: 'e.g. 45 mins' },
      { key: 'visitRadiusKm', labelKey: 'attr_visit_radius', type: 'text', placeholder: 'e.g. 3 km' },
      { key: 'audienceTag', labelKey: 'attr_audience', type: 'select', options: ['Women-Only', 'Family-Friendly'] },
    ],
  },
  {
    id: 'services',
    icon: '🛠️',
    labelKey: 'vert_services',
    shortDescKey: 'vert_services_desc',
    isFood: false,
    subcategories: ['Steam Ironing', 'Appliance & Mixer Repair', 'Elder-Care Errands', 'Home Celebration Cakes', 'Pet Sitting'],
    attributeFields: [
      { key: 'baseFee', labelKey: 'attr_base_fee', type: 'number', placeholder: 'e.g. 150' },
      { key: 'advanceNotice', labelKey: 'attr_advance_notice', type: 'text', placeholder: 'e.g. 2 hours prior' },
    ],
  },
];

export function getVerticalById(id) {
  return VERTICALS.find((v) => v.id === id) || VERTICALS[0];
}

export function isFoodVertical(verticalId) {
  return verticalId === 'kitchen' || verticalId === 'pantry';
}
