/*
 * Loads background images only when they come near the screen.
 * Mark an element with data-bg="images/photo.jpg" instead of an inline background-image.
 */
(function () {
	'use strict';

	var els = document.querySelectorAll('[data-bg]');

	function load(el) {
		el.style.backgroundImage = 'url("' + el.getAttribute('data-bg') + '")';
		el.removeAttribute('data-bg');
	}

	if (!('IntersectionObserver' in window)) {
		for (var i = 0; i < els.length; i++) load(els[i]);
		return;
	}

	var observer = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) {
			if (!e.isIntersecting) return;
			load(e.target);
			observer.unobserve(e.target);
		});
	}, { rootMargin: '500px 0px' });

	for (var j = 0; j < els.length; j++) observer.observe(els[j]);
})();
