/* ------------------------------------------------------------------
   EDIT THIS FILE to change trips and booking links.

   Never write a real destination here. Everything in this file is sent
   to the visitor's browser, and anyone can read it. Keep the list of
   "code -> actual place" in your own private sheet.
------------------------------------------------------------------- */

export const BOOKING = {
  // Paste your Google Form link here, e.g. 'https://forms.gle/xxxx'
  googleFormUrl: '',
  // Country code + number, digits only, e.g. '9198xxxxxxxx'
  whatsappNumber: '',
};

// SAMPLE TRIPS: replace the details with your real ones.
// `world` sets the 3D landscape: 'peaks' | 'coast' | 'hills' | 'dunes'
export const TRIPS = [
  {
    code: 'UD 101',
    world: 'peaks',
    days: 7,
    nights: 6,
    month: 'June',
    type: 'Domestic',
    weather: '8 to 22°C, cold nights',
    stay: 'Comfort guesthouses, one night in a camp',
    pace: 'Active, with slow first days',
    clue: 'You will run out of breath, then out of words.',
    mustKnow: 'High altitude. Check with your doctor before you book.',
  },
  {
    code: 'UD 204',
    world: 'coast',
    days: 5,
    nights: 4,
    month: 'November',
    type: 'International',
    weather: '25 to 31°C, warm sea',
    stay: 'Boutique stay near the water',
    pace: 'Easy',
    clue: 'Your shoes will spend the week in your bag.',
    mustKnow: 'Passport valid for at least 6 months.',
  },
  {
    code: 'UD 317',
    world: 'hills',
    days: 6,
    nights: 5,
    month: 'October',
    type: 'Domestic',
    weather: '14 to 23°C, passing rain',
    stay: 'Family homestays',
    pace: 'Moderate, lots of walking',
    clue: 'Breakfast is grown on the slope outside your window.',
    mustKnow: 'Carry a government photo ID and passport photos.',
  },
  {
    code: 'UD 422',
    world: 'dunes',
    days: 4,
    nights: 3,
    month: 'January',
    type: 'Domestic',
    weather: '9 to 25°C, dry and clear',
    stay: 'Heritage house, one night in a tent',
    pace: 'Easy',
    clue: 'The quietest place you have ever slept.',
    mustKnow: 'Long road transfers on two of the days.',
  },
];

export const BOX_ITEMS = [
  { id: 'passport', name: 'Mini passport', text: 'Your name, your trip dates, and a blank where the destination should be. You fill it in when you know.' },
  { id: 'tag', name: 'Luggage tag', text: 'Printed with your name. The “to” line stays empty, so the person next to you at check-in will ask.' },
  { id: 'mask', name: 'Sleep mask', text: 'For the flight, and for anyone in the group who can’t be trusted not to look.' },
  { id: 'pouch', name: 'Essentials pouch', text: 'The small things people forget, plus snacks and a packing list made for the weather you’re heading into.' },
  { id: 'diary', name: 'Travel diary', text: 'Page one asks where you think you’re going. Read it again on the flight home.' },
  { id: 'postcard', name: 'Mystery postcard', text: 'One picture, one clue, no caption. It makes complete sense about a day after you land.' },
  { id: 'pin', name: 'Adventure pin', text: 'You only get one by going somewhere without knowing where.' },
  { id: 'card', name: 'The sealed card', text: 'Do not open until the reveal. We mean it.', locked: true },
];
