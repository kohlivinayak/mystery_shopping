# The Unknown Destination

    npm install
    npm run dev      # work on it locally
    npm run build    # makes dist/, upload that folder to any web host

Trips, Mystery Box text and booking links all live in `src/trips.js`.
Pages: `index.html` (the six doors), `trips.html`, `perfume.html`, `watch.html`, `book.html`, `game.html`, `surprise.html`, and `gift.html` (the sealed box people get from a gift link).

Perfume, watch, book and game questions, replies and jokes live in `src/things-data.js`.
The 3D world behind each one is in `src/worlds/`.
Never put a real destination or product name in this project: visitors can read everything in it.

The "What if I hate it?" answers and the reveal wall live in `src/extras.js`. The answers are drafts and stay
off the live site until you set `confirmed: true` there. Only add real customers to the wall, with their permission.
