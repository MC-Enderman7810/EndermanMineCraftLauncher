/* Optional GitHub Release mirror selector. Files hosted on emcl.life are untouched. */
(function () {
  'use strict';
  var MIRRORS = {
    direct: '',
    ghproxy: 'https://gh-proxy.com/',
    ghfast: 'https://ghfast.top/'
  };
  var select = document.getElementById('downloadMirror');

  function selected() {
    var value = 'ghproxy';
    try { value = localStorage.getItem('emcl-download-mirror') || 'ghproxy'; } catch (e) {}
    return MIRRORS[value] === undefined ? 'ghproxy' : value;
  }

  function apply(value) {
    var prefix = MIRRORS[value] || '';
    document.querySelectorAll('a[href*="github.com/"][href*="/releases/download/"]').forEach(function (a) {
      if (!a.dataset.directUrl) a.dataset.directUrl = a.getAttribute('href');
      a.setAttribute('href', prefix + a.dataset.directUrl);
    });
  }

  if (select) {
    select.value = selected();
    select.addEventListener('change', function () {
      try { localStorage.setItem('emcl-download-mirror', select.value); } catch (e) {}
      apply(select.value);
      select.dispatchEvent(new CustomEvent('emcl:mirror-changed', { bubbles: true }));
    });
    apply(select.value);
  }
})();
