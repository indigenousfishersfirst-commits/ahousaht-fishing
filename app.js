(function () {
  var c = window.CFE, t = function (s) { return Date.parse(s); };
  var q = /(pplx\.app|iff\.fish)$/.test(location.hostname) ? null : new URLSearchParams(location.search).get('preview');
  var now = q ? Date.parse(q + 'T12:00:00-07:00') : Date.now();
  if (isNaN(now)) now = Date.now();
  var open = t(c.open), close = t(c.close), vOpen = t(c.voteOpen), vClose = t(c.voteClose);
  var phase = now < open ? 'pre' : now < close ? 'open' : now < vOpen ? 'review' : now < vClose ? 'vote' : 'done';
  document.documentElement.setAttribute('data-phase', phase);

  var days = Math.ceil((close - now) / 86400000);
  var msg = {
    pre: 'Opens Monday, December 14. Closes Thursday, December 24.',
    open: 'Open now. ' + (days <= 1 ? 'Last day: closes tonight at 11:59 pm.' : days + ' days left. Closes Thursday, December 24 at 11:59 pm.'),
    review: 'Ideas and nominations are closed. Voting opens Tuesday, December 29.',
    vote: 'Voting is open until Sunday, January 3 at 11:59 pm.',
    done: 'Voting has closed. Thank you. Council meets Monday, January 4.'
  };
  document.getElementById('status-text').textContent = msg[phase];

  var formsOpen = phase === 'pre' || phase === 'open';
  document.querySelectorAll('[data-form]').forEach(function (a) {
    if (formsOpen) { a.href = c.forms[a.getAttribute('data-form')]; }
    else {
      a.removeAttribute('href'); a.removeAttribute('target');
      a.classList.add('btn-off'); a.setAttribute('aria-disabled', 'true');
      a.textContent = 'Closed December 24';
    }
  });

  var vb = document.getElementById('vote-btn');
  if (phase === 'vote') {
    document.getElementById('vote').classList.add('vote-live');
    if (c.voteUrl) {
      vb.href = c.voteUrl; vb.target = '_blank'; vb.rel = 'noopener noreferrer';
      vb.classList.remove('btn-off'); vb.removeAttribute('aria-disabled'); vb.textContent = 'Vote now';
    } else { vb.textContent = 'The ballot is being posted today'; }
  } else if (phase === 'done') { vb.textContent = 'Voting closed January 3'; }

  document.querySelectorAll('#steps li').forEach(function (li) {
    var f = t(li.getAttribute('data-from')), to = t(li.getAttribute('data-to'));
    if (now >= to) li.classList.add('past');
    else if (now >= f) { li.classList.add('now'); li.setAttribute('aria-current', 'step'); }
  });

  var m = document.getElementById('meet'); m.href = c.meetUrl;
  document.getElementById('meet-text').textContent = c.meetUrl.replace('https://', '');

  var url = location.origin + location.pathname;
  var ct = document.getElementById('copy-text');
  document.getElementById('copy').addEventListener('click', function () {
    var b = this;
    ct.textContent = url;
    try {
      navigator.clipboard.writeText(url).then(function () { b.textContent = 'Link copied'; }, function () { b.textContent = 'Select the link to copy it'; });
    } catch (e) { b.textContent = 'Select the link to copy it'; }
  });
})();
