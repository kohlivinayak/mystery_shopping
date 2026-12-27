/* ------------------------------------------------------------------
   EDIT THIS FILE to change the "What if I hate it?" answers and the
   reveal wall.
------------------------------------------------------------------- */

/* DRAFT ANSWERS. These are promises to customers, so read every line first.
   They show up while you work on the site (npm run dev) but stay OFF the
   live site until you change `confirmed` to true.
   `for` limits a question to some pages; leave it out to show it everywhere. */
export const RULES = {
  confirmed: false,
  items: [
    { q: 'What if I hate it?', a: 'Tell us within 7 days and send it back unused. We’ll swap it for a different surprise, once per order.', for: ['watch', 'book', 'game', 'surprise', 'home'] },
    { q: 'What if I hate the smell?', a: 'Try the small tester in the box first. If the bottle is still sealed, we’ll swap it once within 7 days.', for: ['perfume'] },
    { q: 'What if I’m allergic to something?', a: 'Write it in the “avoid” box when you order. A person reads it before choosing anything.', for: ['perfume', 'watch', 'surprise', 'home'] },
    { q: 'What if I already own it?', a: 'Send us a photo of your copy within 7 days and we’ll swap it for something else.', for: ['book', 'game', 'surprise', 'home'] },
    { q: 'What if it arrives broken?', a: 'Send us a photo within 48 hours. We’ll replace it or give you your money back.', for: ['perfume', 'watch', 'book', 'game', 'surprise', 'home'] },
    { q: 'What if I change my mind?', a: 'Cancel any time before we ship and you get a full refund.', for: ['perfume', 'watch', 'book', 'game', 'surprise', 'home'] },
    { q: 'What if I’ve already been there?', a: 'Tell us where you’ve been when you book. We won’t send you back.', for: ['trips'] },
    { q: 'What if I can’t travel any more?', a: 'Cancel 30 days or more before you leave for a full refund. After that, you get back whatever the airline and hotel return to us.', for: ['trips'] },
    { q: 'Is it safe if I don’t know where I’m going?', a: 'We know, and so does the trip leader. You can also give us one family member’s number and we’ll tell them, but not you.', for: ['trips'] },
  ],
};

/* REAL customers only, and only with their permission.
   Put the file in public/reactions/ and add a line like this:
   { name: 'First name', city: 'City', kind: 'perfume', quote: 'What they said', video: '/reactions/file.mp4' }
   Use `image` instead of `video` for a photo. Blur the product or place in
   the file itself before you upload it, because visitors can download it. */
export const REACTIONS = [];
