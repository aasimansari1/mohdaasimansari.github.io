/* Top bar buttons: the moon opens the theme panel (js/site-theme.js), and the
   menu dropdown closes after a link is picked or on a click outside it. */
(function () {
	var themeBtn = document.querySelector('#ftco-navbar .nv-theme');
	if (themeBtn) {
		themeBtn.addEventListener('click', function (e) {
			e.stopPropagation(); // the theme panel closes on outside clicks
			var st = document.querySelector('.st-btn');
			if (st) st.click();
		});
	}

	if (!window.jQuery) return;
	var $ = window.jQuery;
	var $menu = $('#ftco-nav');
	var $toggle = $('#ftco-navbar .navbar-toggler');

	function close() {
		if ($menu.hasClass('show')) $menu.collapse('hide');
	}
	$menu.on('click', 'a', close);
	$(document).on('click', function (e) {
		if (!$(e.target).closest('#ftco-nav, #ftco-navbar .navbar-toggler').length) close();
	});
	$(document).on('keydown', function (e) {
		if (e.key === 'Escape' && $menu.hasClass('show')) { close(); $toggle.trigger('focus'); }
	});
	$menu.on('shown.bs.collapse hidden.bs.collapse', function () {
		$toggle.attr('aria-label', $menu.hasClass('show') ? 'Close menu' : 'Open menu');
	});
})();

/* Footer Quick Navigation: smooth scroll like the top menu. */
(function () {
	if (!window.jQuery) return;
	var $ = window.jQuery;
	$(document).on('click', '.ft-nav a[href^="#"]', function (e) {
		var $t = $($.attr(this, 'href'));
		if (!$t.length) return;
		e.preventDefault();
		$('html, body').animate({ scrollTop: $t.offset().top - 70 }, 500);
	});
})();
