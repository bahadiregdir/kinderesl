import fs from 'node:fs';
import path from 'node:path';
import JavaScriptObfuscator from 'javascript-obfuscator';

const GAMES = [
  'split-screen-race',
  'mystery-grid',
  'magic-spotlight',
  'circle-time-wheel',
  'odd-one-out',
  'cvc-sound-boxes',
  'memory-match',
  'i-spy-hunt',
  'bingo-caller',
];

const EMBEDDED_GUARD = `
(function(){
  var _h = (window.location.hostname || '').toLowerCase();
  var _ok = function(x){
    return x === 'kinderesl.com' || x === 'www.kinderesl.com' || x === 'kinderesl.vercel.app' ||
           x === 'localhost' || x === '127.0.0.1' || x.endsWith('.kinderesl.com') || x.endsWith('.vercel.app');
  };
  var _deny = function(){
    document.documentElement.innerHTML = '<body style="margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#0f172a;color:#fde047;font-family:system-ui,sans-serif;text-align:center;"><div><h1>Protected Content</h1><p style="color:#cbd5e1;">Licensed exclusively for KinderESL.com</p></div></body>';
    throw new Error('Unauthorized');
  };
  if (!_ok(_h)) _deny();
  if (window.self !== window.top) {
    try {
      var _ao = window.location.ancestorOrigins;
      if (_ao && _ao.length) {
        for (var i = 0; i < _ao.length; i++) {
          if (!_ok(new URL(_ao[i]).hostname.toLowerCase())) _deny();
        }
      } else if (document.referrer) {
        if (!_ok(new URL(document.referrer).hostname.toLowerCase())) _deny();
      }
    } catch (_) {}
  }
})();
`;

for (const game of GAMES) {
  const srcPath = path.join(process.cwd(), 'src/games-src', game, 'game.js');
  const outPath = path.join(process.cwd(), 'public/games', game, 'game.js');
  const rawCode = fs.readFileSync(srcPath, 'utf8');

  const combined = EMBEDDED_GUARD + '\n' + rawCode;
  const result = JavaScriptObfuscator.obfuscate(combined, {
    compact: true,
    controlFlowFlattening: true,
    controlFlowFlatteningThreshold: 0.4,
    deadCodeInjection: false,
    disableConsoleOutput: true,
    domainLock: [
      'kinderesl.com',
      'www.kinderesl.com',
      '.kinderesl.com',
      '.vercel.app',
      'localhost',
      '127.0.0.1',
    ],
    identifierNamesGenerator: 'hexadecimal',
    renameGlobals: false,
    selfDefending: true,
    stringArray: true,
    stringArrayEncoding: ['rc4'],
    stringArrayThreshold: 0.85,
  });

  fs.writeFileSync(outPath, result.getObfuscatedCode(), 'utf8');
  console.log(`✓ Protected & obfuscated: public/games/${game}/game.js`);
}
