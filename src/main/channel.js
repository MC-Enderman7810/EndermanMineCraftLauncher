'use strict';

const fs = require('fs');
const path = require('path');

function readChannel() {
  if (process.env.EMCL_CHANNEL === 'dev' || process.env.EMCL_CHANNEL === 'release') {
    return process.env.EMCL_CHANNEL;
  }
  const candidates = [
    path.join(process.resourcesPath || '', 'channel.json'),
    path.join(__dirname, '../../channel.json')
  ];
  for (const file of candidates) {
    try {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (parsed && parsed.channel === 'dev') return 'dev';
      if (parsed && parsed.channel === 'release') return 'release';
    } catch { /* try next candidate */ }
  }
  return 'release';
}

const channel = readChannel();
module.exports = { channel, isDev: channel === 'dev' };
