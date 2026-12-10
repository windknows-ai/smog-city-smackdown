'use strict';

// Only runtime roots with reviewed media belong in a public artifact.
// Never add art-review/ here: those local opt-in drafts are not canonical assets.
const roots = Object.freeze([
  'art', 'spr', 'fx', 'ico', 'mon', 'lobby', 'dungeon-world', 'heroes',
  'football-art', 'racing-art', 'homelander-art', 'zhuge-art',
]);
module.exports = roots;
