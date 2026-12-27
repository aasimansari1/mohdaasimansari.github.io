/* Filter buttons above the project cards: All, Machine Learning, Data Analysis, Web Apps, Python.
   Each card's types come from its title (TYPES below). */
(function () {
	var grid = document.querySelector('#project-section .pj-grid');
	if (!grid) return;
	var cards = [].slice.call(grid.querySelectorAll('.pj-card'));
	if (cards.length < 2) return;

	var FILTERS = [
		{ id: 'all', name: 'All' },
		{ id: 'ml', name: 'Machine Learning' },
		{ id: 'data', name: 'Data Analysis' },
		{ id: 'web', name: 'Web Apps' },
		{ id: 'python', name: 'Python' }
	];
	var TYPES = [
		[/smart ?city/i, ['ml', 'data', 'web', 'python']],
		[/sales/i, ['ml', 'data', 'web', 'python']],
		[/salary/i, ['ml', 'data', 'web', 'python']],
		[/veltrix/i, ['web']],
		[/password/i, ['python']]
	];

	cards.forEach(function (card) {
		var h = card.querySelector('h3');
		var title = h ? h.textContent : '';
		var types = [];
		TYPES.forEach(function (t) { if (!types.length && t[0].test(title)) types = t[1]; });
		card.setAttribute('data-types', types.join(' '));
	});

	var bar = document.createElement('div');
	bar.className = 'pj-filter';
	bar.setAttribute('role', 'group');
	bar.setAttribute('aria-label', 'Filter projects by type');
	FILTERS.forEach(function (f) {
		var n = f.id === 'all' ? cards.length : cards.filter(function (c) {
			return (' ' + c.getAttribute('data-types') + ' ').indexOf(' ' + f.id + ' ') !== -1;
		}).length;
		if (!n) return;
		var b = document.createElement('button');
		b.type = 'button';
		b.setAttribute('data-filter', f.id);
		b.setAttribute('aria-pressed', f.id === 'all' ? 'true' : 'false');
		b.innerHTML = f.name + ' <small>' + n + '</small>';
		bar.appendChild(b);
	});
	grid.parentNode.insertBefore(bar, grid);

	bar.addEventListener('click', function (e) {
		var b = e.target.closest ? e.target.closest('button[data-filter]') : null;
		if (!b) return;
		var id = b.getAttribute('data-filter');
		[].forEach.call(bar.querySelectorAll('button'), function (x) {
			x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
		});
		cards.forEach(function (c) {
			var show = id === 'all' || (' ' + c.getAttribute('data-types') + ' ').indexOf(' ' + id + ' ') !== -1;
			c.classList.toggle('pj-out', !show);
			c.classList.remove('pj-in');
			if (show) { void c.offsetWidth; c.classList.add('pj-in'); }
		});
	});
})();
