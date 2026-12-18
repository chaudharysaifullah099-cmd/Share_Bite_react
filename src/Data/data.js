// ShareBite - data (used across the app). Keep `donations` and `categories` exports.

export const categories = ['Bakery', 'Prepared Meals', 'Produce'];

export const donations = [
  {
    id: 1,
    title: 'Fresh naan & bread baskets',
    donor: 'Al-Noor Bakery',
    category: 'Bakery',
    quantity: '60 pieces',
    pickup: 'Today, 6:30 PM',
    place: 'Clifton',
    km: 1.9,
    img: '/images/card1.jpg',
    description: 'Freshly baked naan and bread left over at the end of the day. Packed and ready for pickup by a nearby receiver or volunteer.',
    status: 'Active',
    phone: '+92 300 1234567',
  },
  {
    id: 2,
    title: 'Chicken biryani lunch boxes',
    donor: 'Dastarkhwan Kitchen',
    category: 'Prepared Meals',
    quantity: '18 meals',
    pickup: 'Today, 8:00 PM',
    place: 'Gulshan-e-Iqbal',
    km: 4.0,
    img: '/images/card2.jpg',
    description: 'Individually packed biryani lunch boxes, best collected and eaten the same evening. Includes raita cups.',
    status: 'Active',
    phone: '+92 321 5550198',
  },
  {
    id: 3,
    title: 'Fresh sabzi crates',
    donor: 'Subzi Mandi Fresh',
    category: 'Produce',
    quantity: '8 crates',
    pickup: 'Tomorrow, 10:00 AM',
    place: 'Saddar',
    km: 5.0,
    img: '/images/card3.jpg',
    description: 'Mixed fresh vegetables: tomatoes, onions, spinach and more. Suitable for community kitchens and family pantries.',
    status: 'Active',
    phone: '+92 333 7774411',
  },
  {
    id: 4,
    title: 'Kinnow & orange boxes',
    donor: 'Harvest Fruit Corner',
    category: 'Produce',
    quantity: '12 boxes',
    pickup: 'Tomorrow, 9:00 AM',
    place: 'PECHS',
    km: 6.4,
    img: '/images/card3.jpg',
    description: 'Seasonal kinnow and orange boxes. Good quality fruit with slightly uneven sizes, perfect for distribution.',
    status: 'Collected',
    phone: '+92 345 2211099',
  },
  {
    id: 5,
    title: 'Family karahi & rice trays',
    donor: 'Zaiqa Kitchen',
    category: 'Prepared Meals',
    quantity: '10 trays',
    pickup: 'Today, 7:45 PM',
    place: 'North Nazimabad',
    km: 10.0,
    img: '/images/card2.jpg',
    description: 'Large trays of chicken karahi and rice, enough to feed a family or a small group each. Sealed for transport.',
    status: 'Active',
    phone: '+92 311 5566440',
  },
  {
    id: 6,
    title: 'Morning bun & rusk selection',
    donor: 'Sunrise Bakers',
    category: 'Bakery',
    quantity: '32 items',
    pickup: 'Today, 9:00 PM',
    place: 'DHA Phase 5',
    km: 3.5,
    img: '/images/card1.jpg',
    description: "A mixed selection of buns and rusks from today's bake, sealed in bags and ready for evening pickup.",
    status: 'Active',
    phone: '+92 322 4400188',
  },
];

export const roles = {
  donor: {
    label: 'Donor account',
    name: 'Ayesha at Al-Noor Bakery',
    person: 'Ayesha',
    initial: 'A',
    nav: [
      ['overview', 'Overview', 'home'],
      ['add-donation', 'Add Donation', 'plus'],
      ['my-listings', 'My Listings', 'list'],
      ['incoming-requests', 'Incoming Requests', 'heart'],
      ['pickup-schedule', 'Pickup Schedule', 'calendar'],
      ['donation-history', 'Donation History', 'clock'],
      ['impact-analytics', 'Impact Analytics', 'chart'],
      ['profile', 'Profile', 'user'],
    ],
  },
  receiver: {
    label: 'Receiver account',
    name: 'Umeed Welfare Center',
    person: 'Sana',
    initial: 'U',
    nav: [
      ['overview', 'Overview', 'home'],
      ['/list', 'Browse Food', 'plus'],
      ['nearby-donations', 'Nearby Donations', 'list'],
      ['my-requests', 'My Requests', 'heart'],
      ['pickup-schedule', 'Pickup Schedule', 'calendar'],
      ['donation-history', 'Donation History', 'clock'],
      ['saved-listings', 'Saved Listings', 'bookmark'],
      ['profile', 'Profile', 'user'],
    ],
  },
  volunteer: {
    label: 'Volunteer account',
    name: 'Ali Raza',
    person: 'Ali',
    initial: 'A',
    nav: [
      ['overview', 'Overview', 'home'],
      ['available-assignments', 'Available Assignments', 'plus'],
      ['my-pickups', 'My Pickups', 'list'],
      ['collection-verification', 'Collection Verification', 'heart'],
      ['delivery-history', 'Delivery History', 'calendar'],
      ['profile', 'Profile', 'clock'],
    ],
  },
  admin: {
    label: 'Admin account',
    name: 'Platform Operations',
    person: 'Admin',
    initial: 'P',
    nav: [
      ['overview', 'Overview', 'home'],
      ['user-management', 'User Management', 'plus'],
      ['donor-verification', 'Donor Verification', 'list'],
      ['receiver-verification', 'Receiver Verification', 'heart'],
      ['food-listings', 'Food Listings', 'calendar'],
      ['donation-requests', 'Donation Requests', 'clock'],
      ['volunteer-management', 'Volunteer Management', 'users'],
      ['profile', 'Profile', 'user'],
    ],
  },
};

export const activity = [40, 62, 55, 78, 70, 95, 120, 112, 150, 168, 180, 210];

export const recentDonations = [
  ['Fresh naan & bread baskets', '60 pieces', 'Today, 6:30 PM', 2, 'Active'],
  ['Chicken biryani lunch boxes', '18 meals', 'Today, 8:00 PM', 3, 'Active'],
  ['Fresh sabzi crates', '8 crates', 'Tomorrow, 10:00 AM', 4, 'Active'],
  ['Kinnow & orange boxes', '12 boxes', 'Tomorrow, 9:00 AM', 5, 'Collected'],
];

export const requestStatus = [
  ['Biryani lunch boxes', 'Request approved', 'Pickup today, 7:30 PM', 'ok'],
  ['Naan & bread baskets', 'Awaiting response', 'Requested 2 hours ago', 'wait'],
  ['Fresh sabzi', 'Ready for pickup', 'Tomorrow, 9:00 AM', 'ok'],
];

export const assignments = [
  { time: '4:30 PM', from: 'Al-Noor Bakery', fromPlace: 'Clifton', to: 'Umeed Welfare Center', toPlace: 'Gulshan-e-Iqbal' },
  { time: '6:15 PM', from: 'Subzi Mandi Fresh', fromPlace: 'Saddar', to: 'Rizq Food Pantry', toPlace: 'North Nazimabad' },
  { time: 'Tomorrow, 10 AM', from: 'Dastarkhwan Kitchen', fromPlace: 'DHA Phase 5', to: 'Aasra Family Trust', toPlace: 'PECHS' },
];

export const pendingVerification = [
  ['Sea View Grocers', 'Food donor � 2h ago'],
  ['Rozana Bakers', 'Food donor � 2h ago'],
  ['Umeed Food Network', 'Receiver � 2h ago'],
];

export const recentUsers = [
  ['Dastarkhwan Restaurant', 'Donor � Active', 'box'],
  ['Fatima Khan', 'Volunteer � Active', 'user'],
  ['Mohalla Kitchen', 'Receiver � Active', 'box'],
];

export const usersList = [
  { id: 1, name: 'Ayesha Khan', role: 'Donor', area: 'Clifton', phone: '+92 300 1234567', status: 'Active' },
  { id: 2, name: 'Bilal Ahmed', role: 'Volunteer', area: 'Saddar', phone: '+92 321 5550198', status: 'Active' },
  { id: 3, name: 'Umeed Welfare Center', role: 'Receiver', area: 'Gulshan-e-Iqbal', phone: '+92 333 7774411', status: 'Active' },
  { id: 4, name: 'Dastarkhwan Kitchen', role: 'Donor', area: 'Gulshan-e-Iqbal', phone: '+92 312 9087766', status: 'Active' },
  { id: 5, name: 'Fatima Noor', role: 'Volunteer', area: 'PECHS', phone: '+92 345 2211099', status: 'Active' },
  { id: 6, name: 'Rizq Food Pantry', role: 'Receiver', area: 'North Nazimabad', phone: '+92 301 6643322', status: 'Blocked' },
  { id: 7, name: 'Sunrise Bakers', role: 'Donor', area: 'DHA Phase 5', phone: '+92 322 4400188', status: 'Active' },
  { id: 8, name: 'Hassan Raza', role: 'Volunteer', area: 'Clifton', phone: '+92 333 1199223', status: 'Active' },
  { id: 9, name: 'Aasra Family Trust', role: 'Receiver', area: 'PECHS', phone: '+92 300 8877001', status: 'Active' },
  { id: 10, name: 'Zaiqa Kitchen', role: 'Donor', area: 'North Nazimabad', phone: '+92 311 5566440', status: 'Pending' },
];

export const donorVerifications = [
  { id: 1, name: 'Sea View Grocers', area: 'Clifton', phone: '+92 300 4567812', submitted: '2 hours ago', status: 'Pending' },
  { id: 2, name: 'Rozana Bakers', area: 'Saddar', phone: '+92 321 3344556', submitted: '3 hours ago', status: 'Pending' },
  { id: 3, name: 'Karachi Biryani House', area: 'Gulshan-e-Iqbal', phone: '+92 333 2200114', submitted: 'Yesterday', status: 'Pending' },
  { id: 4, name: 'Fresh Mart DHA', area: 'DHA Phase 5', phone: '+92 345 7788990', submitted: 'Yesterday', status: 'Pending' },
];

export const receiverVerifications = [
  { id: 1, name: 'Umeed Food Network', area: 'Gulshan-e-Iqbal', phone: '+92 312 6677889', submitted: '2 hours ago', status: 'Pending' },
  { id: 2, name: 'Hope Community Kitchen', area: 'North Nazimabad', phone: '+92 301 4455667', submitted: '5 hours ago', status: 'Pending' },
  { id: 3, name: 'Sahara Shelter Home', area: 'Saddar', phone: '+92 333 9988771', submitted: 'Yesterday', status: 'Pending' },
];

export const donationRequests = [
  { id: 1, food: 'Chicken biryani lunch boxes', receiver: 'Umeed Welfare Center', donor: 'Dastarkhwan Kitchen', area: 'Gulshan-e-Iqbal', status: 'Approved' },
  { id: 2, food: 'Fresh naan & bread baskets', receiver: 'Rizq Food Pantry', donor: 'Al-Noor Bakery', area: 'Clifton', status: 'Pending' },
  { id: 3, food: 'Fresh sabzi crates', receiver: 'Aasra Family Trust', donor: 'Subzi Mandi Fresh', area: 'Saddar', status: 'Pending' },
  { id: 4, food: 'Kinnow & orange boxes', receiver: 'Hope Community Kitchen', donor: 'Harvest Fruit Corner', area: 'PECHS', status: 'Completed' },
  { id: 5, food: 'Family karahi & rice trays', receiver: 'Sahara Shelter Home', donor: 'Zaiqa Kitchen', area: 'North Nazimabad', status: 'Pending' },
  { id: 6, food: 'Morning bun & rusk selection', receiver: 'Umeed Welfare Center', donor: 'Sunrise Bakers', area: 'DHA Phase 5', status: 'Approved' },
];

export const volunteerList = [
  { id: 1, name: 'Ali Raza', area: 'Clifton', phone: '+92 300 1112233', availability: 'Weekdays, 4-8 PM', status: 'Active', completed: 12 },
  { id: 2, name: 'Fatima Noor', area: 'PECHS', phone: '+92 345 2211099', availability: 'Weekends', status: 'Active', completed: 8 },
  { id: 3, name: 'Hassan Raza', area: 'Clifton', phone: '+92 333 1199223', availability: 'Mon/Wed/Fri', status: 'Active', completed: 5 },
  { id: 4, name: 'Bilal Ahmed', area: 'Saddar', phone: '+92 321 5550198', availability: 'Daily, 2-6 PM', status: 'Pending', completed: 0 },
  { id: 5, name: 'Sana Malik', area: 'Gulshan-e-Iqbal', phone: '+92 312 7788001', availability: 'Weekends', status: 'Suspended', completed: 3 },
];

export const donorHistory = [
  { id: 1, title: 'Fresh naan & bread baskets', date: 'Dec 15, 2026', receiver: 'Umeed Welfare Center', quantity: '60 pieces', status: 'Completed' },
  { id: 2, title: 'Chicken biryani lunch boxes', date: 'Dec 14, 2026', receiver: 'Rizq Food Pantry', quantity: '18 meals', status: 'Completed' },
  { id: 3, title: 'Kinnow & orange boxes', date: 'Dec 12, 2026', receiver: 'Hope Community Kitchen', quantity: '12 boxes', status: 'Completed' },
  { id: 4, title: 'Family karahi & rice trays', date: 'Dec 10, 2026', receiver: 'Aasra Family Trust', quantity: '10 trays', status: 'Cancelled' },
  { id: 5, title: 'Morning bun & rusk selection', date: 'Dec 8, 2026', receiver: 'Sahara Shelter Home', quantity: '32 items', status: 'Completed' },
];

export const incomingRequests = [
  { id: 1, food: 'Fresh naan & bread baskets', receiver: 'Umeed Welfare Center', people: 24, note: 'Needed for evening distribution in Gulshan.', status: 'Pending' },
  { id: 2, food: 'Chicken biryani lunch boxes', receiver: 'Rizq Food Pantry', people: 18, note: 'Can pick up before 8:30 PM.', status: 'Pending' },
  { id: 3, food: 'Family karahi & rice trays', receiver: 'Aasra Family Trust', people: 30, note: 'Family support dinner, DHA pickup preferred.', status: 'Approved' },
  { id: 4, food: 'Morning bun & rusk selection', receiver: 'Sahara Shelter Home', people: 15, note: 'For breakfast service tomorrow.', status: 'Declined' },
];

export const receiverHistory = [
  { id: 1, title: 'Chicken biryani lunch boxes', donor: 'Dastarkhwan Kitchen', date: 'Dec 14, 2026', quantity: '18 meals', status: 'Received' },
  { id: 2, title: 'Fresh naan & bread baskets', donor: 'Al-Noor Bakery', date: 'Dec 12, 2026', quantity: '60 pieces', status: 'Received' },
  { id: 3, title: 'Fresh sabzi crates', donor: 'Subzi Mandi Fresh', date: 'Dec 9, 2026', quantity: '8 crates', status: 'Received' },
  { id: 4, title: 'Kinnow & orange boxes', donor: 'Harvest Fruit Corner', date: 'Dec 7, 2026', quantity: '12 boxes', status: 'Cancelled' },
];

export const volunteerDeliveries = [
  { id: 1, food: 'Chicken biryani lunch boxes', from: 'Dastarkhwan Kitchen, Gulshan-e-Iqbal', to: 'Umeed Welfare Center, Gulshan-e-Iqbal', date: 'Dec 14, 2026', status: 'Delivered' },
  { id: 2, food: 'Fresh naan & bread baskets', from: 'Al-Noor Bakery, Clifton', to: 'Rizq Food Pantry, North Nazimabad', date: 'Dec 12, 2026', status: 'Delivered' },
  { id: 3, food: 'Fresh sabzi crates', from: 'Subzi Mandi Fresh, Saddar', to: 'Aasra Family Trust, PECHS', date: 'Dec 10, 2026', status: 'Delivered' },
  { id: 4, food: 'Morning bun & rusk selection', from: 'Sunrise Bakers, DHA Phase 5', to: 'Sahara Shelter Home, Saddar', date: 'Dec 8, 2026', status: 'Delivered' },
];

export const impactStats = {
  mealsShared: 1240,
  foodSavedKg: 860,
  co2SavedKg: 430,
  activeDonors: 48,
};
