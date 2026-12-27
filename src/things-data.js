/* ------------------------------------------------------------------
   EDIT THIS FILE to change the perfume, watch, book and game choices.
   The WhatsApp number comes from src/trips.js.
   `chapters` is the order the questions come up in; `notes` is what we say back.
   Never write real brand or product names here: visitors can read it.
   BUDGETS ARE SAMPLES. Replace them with your real price bands.
------------------------------------------------------------------- */
export const THINGS = {
  surprise: {
    name: 'Unknown Surprise',
    seal: 'Seal my surprise',
    avoidLabel: 'Allergies, or anything you really don’t want',
    avoidHint: 'e.g. no perfume, I only have a PS4',
    chapters: [
      { title: 'How much can we spend?', ids: ['budget'] },
      { title: 'Who’s opening it?', ids: ['who', 'avoid'] },
    ],
    secret: { title: 'It all went in. Peek inside.', text: 'Just lift the lid a tiny bit. Nobody will know.', button: 'Lift the lid', after: 'It was watching you the whole time.' },
    choices: [
      { id: 'budget', label: 'Budget', options: ['Up to ₹2,000', '₹2,000 to ₹5,000', 'Above ₹5,000'], notes: ['Small box. Big question mark.', 'Now we have room to be clever.', 'You’re braver than most of our friends.'] },
      { id: 'who', label: 'They are', options: ['Under 12', '12 to 17', '18 or over'], notes: ['We’ll keep it kind.', 'We’ll try not to be embarrassing.', 'Anything could happen.'] },
    ],
  },
  perfume: {
    name: 'Unknown Perfume',
    seal: 'Seal my perfume',
    avoidLabel: 'Allergies, or smells you can’t stand',
    avoidHint: 'e.g. jasmine, strong musk',
    chapters: [
      { title: 'How should it feel?', ids: ['mood'] },
      { title: 'How far should it travel?', ids: ['strength'] },
      { title: 'When will you wear it?', ids: ['when'] },
      { title: 'Two last things', ids: ['budget', 'avoid'] },
    ],
    secret: { title: 'You could just peel the label', text: 'We’re not saying you should.', button: 'Peel it off', after: 'There was another label. There’s always another label.' },
    choices: [
      { id: 'mood', label: 'It should feel', options: ['Fresh', 'Floral', 'Warm', 'Woody'], notes: ['Like the first five minutes after rain.', 'Like walking past a garden at night.', 'Like a kitchen in December.', 'Like a forest that knows you’re there.'] },
      { id: 'strength', label: 'People should notice it', options: ['Up close', 'Across a table', 'Across a room'], notes: ['A secret for whoever hugs you.', 'Somebody will ask what it is.', 'You’ll arrive before you do.'] },
      { id: 'when', label: 'You’ll wear it', options: ['Every day', 'Evenings', 'Special days'], notes: ['Something you never get tired of.', 'For after the lights go down.', 'Saved for the days you’ll want back.'] },
      { id: 'budget', label: 'Budget', options: ['Up to ₹2,000', '₹2,000 to ₹5,000', 'Above ₹5,000'] },
    ],
  },
  watch: {
    name: 'Unknown Watch',
    seal: 'Seal my watch',
    avoidLabel: 'Metal allergies, or anything you’d never wear',
    avoidHint: 'e.g. nickel, huge dials',
    chapters: [
      { title: 'What holds it to you?', ids: ['strap'] },
      { title: 'What is it made of?', ids: ['metal'] },
      { title: 'Where is it going?', ids: ['style'] },
      { title: 'Whose wrist?', ids: ['size'] },
      { title: 'Two last things', ids: ['budget', 'avoid'] },
    ],
    secret: { title: 'Stop the hands and read the name', text: 'Quick fingers might catch it.', button: 'Stop the hands', after: 'You stopped time and still learned nothing. Impressive.' },
    choices: [
      { id: 'strap', label: 'Strap', options: ['Leather', 'Metal', 'Rubber'], notes: ['It gets better every year you wear it.', 'Cool in the morning, solid all day.', 'Rain, sweat, sea. It won’t mind.'] },
      { id: 'metal', label: 'Colour of the case', options: ['Silver', 'Gold', 'Black'], notes: ['Goes with everything you own.', 'For people who like being noticed.', 'Quiet, until someone looks twice.'] },
      { id: 'style', label: 'Style', options: ['Dressy', 'Everyday', 'Sporty'], notes: ['Slips under a cuff.', 'Works on Monday, works on Sunday.', 'Built for being late and running.'] },
      { id: 'size', label: 'Your wrist', options: ['Slim', 'Medium', 'Broad'], notes: ['We’ll keep it small and neat.', 'Room to choose from everything.', 'We’ll go bigger.'] },
      { id: 'budget', label: 'Budget', options: ['Up to ₹5,000', '₹5,000 to ₹15,000', 'Above ₹15,000'] },
    ],
  },
  book: {
    name: 'Unknown Book',
    seal: 'Seal my book',
    avoidLabel: 'Books you’ve read, or topics to skip',
    avoidHint: 'e.g. The Alchemist, war',
    chapters: [
      { title: 'What kind of world?', ids: ['mood'] },
      { title: 'Did it really happen?', ids: ['kind'] },
      { title: 'How long are you staying?', ids: ['length'] },
      { title: 'Which language?', ids: ['language'] },
      { title: 'Two last things', ids: ['budget', 'avoid'] },
    ],
    secret: { title: 'Skip to the last page', text: 'Everyone’s tempted. Go on.', button: 'Read the ending', after: 'We knew you’d look. So we got there first.' },
    choices: [
      { id: 'mood', label: 'It should be', options: ['Gripping', 'Comforting', 'Funny', 'Thoughtful'], notes: ['Leave the light on.', 'Bring a blanket.', 'Don’t read it on a quiet train.', 'You’ll stare out of a window after.'] },
      { id: 'kind', label: 'Kind', options: ['Fiction', 'True stories', 'Either'], notes: ['Nobody in it exists. You’ll miss them anyway.', 'All of it happened to someone.', 'Good. More for us to choose from.'] },
      { id: 'length', label: 'Length', options: ['One weekend', 'A few weeks', 'A big one'], notes: ['Start Friday, finish Sunday.', 'A few pages before sleep.', 'Clear a shelf.'] },
      { id: 'language', label: 'Language', options: ['English', 'Hindi', 'Either'], notes: ['English it is.', 'हिंदी में, ज़रूर।', 'Whichever tells it better.'] },
      { id: 'budget', label: 'Budget', options: ['Up to ₹500', '₹500 to ₹1,000', 'Above ₹1,000'] },
    ],
  },
  game: {
    name: 'Unknown Game',
    seal: 'Seal my game',
    avoidLabel: 'Games you already have, or don’t want',
    avoidHint: 'e.g. Monopoly, horror',
    // `only` shows a question just when the earlier answers match
    next: 'Roll the dice',
    chapters: [
      { title: 'Pick your world', ids: ['type'] },
      { title: 'Who’s in?', titles: { 'PS game': 'What do you play on?' }, ids: ['players', 'console', 'drive'] },
      { title: 'What kind of trouble?', ids: ['feel', 'play'] },
      { title: 'Who’s the youngest?', ids: ['age'] },
      { title: 'Two last things', ids: ['budget', 'avoid'] },
    ],
    secret: { title: 'You made it. Open the box.', text: 'The game must be in there somewhere.', button: 'Lift the lid', after: 'A box in a box in a box. The real one comes to your door.' },
    choices: [
      { id: 'type', label: 'What kind?', options: ['Board game', 'PS game'], notes: ['Around a table, with snacks.', 'On the sofa, with the lights off.'] },
      { id: 'players', label: 'Players', options: ['2', '3 to 4', '5 or more'], notes: ['Just you and a rival.', 'Enough for teams.', 'It’s going to get loud.'], only: { type: 'Board game' } },
      { id: 'feel', label: 'It should be', options: ['Quick and silly', 'Clever', 'Team effort'], notes: ['Rules in one minute, laughing in two.', 'Somebody will go very quiet and then win.', 'You all win, or nobody does.'], only: { type: 'Board game' } },
      { id: 'console', label: 'Your console', options: ['PS5', 'PS4'], only: { type: 'PS game' } },
      { id: 'drive', label: 'Does your PS5 have a disc drive?', options: ['Yes', 'No', 'Not sure'], only: { type: 'PS game', console: 'PS5' } },
      { id: 'play', label: 'You like', options: ['Story', 'Action', 'Sports', 'Racing'], notes: ['One more chapter, then bed.', 'Hands steady. Go.', 'Grudges start here.', 'Brakes are optional.'], only: { type: 'PS game' } },
      { id: 'age', label: 'Youngest player', options: ['Under 12', '12 to 17', '18 or over'], notes: ['We’ll keep it kind.', 'A bit of bite, nothing grim.', 'No limits, then.'] },
      { id: 'budget', label: 'Budget', options: ['Up to ₹1,500', '₹1,500 to ₹3,500', 'Above ₹3,500'] },
    ],
  },
};
