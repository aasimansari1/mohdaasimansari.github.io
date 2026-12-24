/*
 * Live GitHub numbers for the stats strip under the projects (#gh-stats).
 * The page already shows recent numbers; this replaces them with live ones.
 * Results are kept for the browser session so GitHub is asked at most once.
 */
(function () {
	'use strict';

	var box = document.getElementById('gh-stats');
	if (!box || !window.fetch) return;

	var USER = 'aasimansari1';
	var KEY = 'gh-stats-' + USER;

	function show(d) {
		var els = box.querySelectorAll('[data-gh]');
		for (var i = 0; i < els.length; i++) {
			var v = d[els[i].getAttribute('data-gh')];
			if (typeof v === 'number') els[i].textContent = v.toLocaleString('en-US');
		}
	}

	try {
		var saved = sessionStorage.getItem(KEY);
		if (saved) { show(JSON.parse(saved)); return; }
	} catch (e) {}

	var api = 'https://api.github.com/users/' + USER;
	Promise.all([
		fetch(api).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
		fetch(api + '/repos?per_page=100&type=owner').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
	]).then(function (res) {
		var u = res[0], repos = res[1], stars = 0;
		for (var i = 0; i < repos.length; i++) stars += repos[i].stargazers_count || 0;
		var d = {
			public_repos: u.public_repos,
			followers: u.followers,
			stars: stars,
			since: new Date(u.created_at).getFullYear()
		};
		show(d);
		try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
	})['catch'](function () { /* keep the numbers already on the page */ });
})();
