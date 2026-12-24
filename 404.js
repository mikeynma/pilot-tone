// Written by sitegen/share.js: change it there.
'use strict';
function mend(path) {
  const m = /\/r\/?(?:%23|#)?([0-9]{7})\/?$/i.exec(path);
  return m && m[1];
}
const digits = mend(location.pathname + location.hash);
if (digits) location.replace("https://mikeynma.github.io/pilot-tone/r/#" + digits);
