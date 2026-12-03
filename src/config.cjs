// Loads card.config.local.cjs when it exists (private, git-ignored), otherwise card.config.cjs.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const local = path.join(root, 'card.config.local.cjs');
module.exports = require(fs.existsSync(local) ? local : path.join(root, 'card.config.cjs'));
