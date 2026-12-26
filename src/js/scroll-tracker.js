/**
 * ARPVC Frontend — reading progress indicator.
 *
 * Reads settings from window.ARPVC_SETTINGS (localized by PHP) and renders
 * either a horizontal bar or a circular corner indicator.
 */
( function () {
	'use strict';

	var defaults = {
		foreground: '#ff0000',
		background: '#f1f1f1',
		position: 'top',
		thickness: 8,
		display: 'bar',
		articleOnly: false,
		articleContainer: '',
		gradientEnabled: false,
		gradientColor: '#0ea5e9',
		headerOffset: 0,
		hideOnMobile: false
	};

	var settings = Object.assign( {}, defaults, window.ARPVC_SETTINGS || {} );
	var circumference = 2 * Math.PI * 54;
	var radialPositions = [ 'bottom-right', 'bottom-left', 'top-right', 'top-left' ];

	if ( [ 'bar', 'radial' ].indexOf( settings.display ) === -1 ) {
		settings.display = defaults.display;
	}

	function fillStyle() {
		if ( settings.gradientEnabled && settings.gradientColor ) {
			return 'linear-gradient(90deg,' + settings.foreground + ',' + settings.gradientColor + ')';
		}
		return settings.foreground;
	}

	function ensureBar() {
		var bar = document.querySelector( '#arpvc-progress-bar' );
		var fill;

		if ( bar ) {
			fill = bar.querySelector( '#arpvc-progress-fill' ) || bar.firstElementChild;
		} else {
			bar = document.createElement( 'div' );
			bar.id = 'arpvc-progress-bar';
			fill = document.createElement( 'div' );
			fill.id = 'arpvc-progress-fill';
			bar.appendChild( fill );
			document.body.prepend( bar );
		}

		if ( 'bottom' === settings.position ) {
			bar.style.top = 'auto';
			bar.style.bottom = '0';
		} else {
			bar.style.top = '0';
			bar.style.bottom = 'auto';
		}

		bar.style.height = ( parseInt( settings.thickness, 10 ) || defaults.thickness ) + 'px';
		bar.style.backgroundColor = settings.background || defaults.background;

		if ( fill ) {
			fill.style.background = fillStyle();
		}

		return { bar: bar, fill: fill };
	}

	function ensureRadial() {
		var radial = document.querySelector( '#arpvc-progress-radial' );
		var circle, track;

		if ( radial ) {
			circle = radial.querySelector( '.arpvc-radial-fill' );
			track = radial.querySelector( '.arpvc-radial-track' );
		} else {
			radial = document.createElement( 'div' );
			radial.id = 'arpvc-progress-radial';
			radial.innerHTML = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" class="arpvc-radial-track"/><circle cx="60" cy="60" r="54" class="arpvc-radial-fill"/></svg>';
			circle = radial.querySelector( '.arpvc-radial-fill' );
			track = radial.querySelector( '.arpvc-radial-track' );
			document.body.appendChild( radial );
		}

		radial.style.backgroundColor = settings.background || defaults.background;
		if ( track ) {
			track.style.stroke = settings.background || defaults.background;
		}
		if ( circle ) {
			circle.style.stroke = fillStyle();
			circle.style.strokeDasharray = circumference + ' ' + circumference;
		}

		var pos = radialPositions.indexOf( settings.position ) !== -1 ? settings.position : 'bottom-right';
		radial.classList.remove( 'arpvc-radial--bottom-right', 'arpvc-radial--bottom-left', 'arpvc-radial--top-right', 'arpvc-radial--top-left' );
		radial.classList.add( 'arpvc-radial--' + pos );
		radial.style.top = '';
		radial.style.bottom = '';
		radial.style.left = '';
		radial.style.right = '';

		var offset = Math.max( 0, parseInt( settings.headerOffset, 10 ) || 0 );
		if ( pos.indexOf( 'top-' ) === 0 && offset ) {
			radial.style.top = offset + 'px';
		}

		return { radial: radial, circle: circle };
	}

	function findArticleContainer() {
		var selectors = [];

		if ( settings.articleContainer ) {
			selectors.push( settings.articleContainer );
		}
		selectors.push( 'article', '.entry-content', '.post-content', '.article-content', 'main' );

		for ( var i = 0; i < selectors.length; i++ ) {
			try {
				var el = document.querySelector( selectors[ i ] );
				if ( el && el.getBoundingClientRect().height > 120 ) {
					return el;
				}
			} catch ( e ) {
				// Ignore invalid user-provided selectors.
			}
		}

		return null;
	}

	var barParts = ensureBar();
	var radialParts = ensureRadial();

	barParts.bar.style.display = 'bar' === settings.display ? 'block' : 'none';
	radialParts.radial.style.display = 'radial' === settings.display ? 'flex' : 'none';

	function applyVisibility() {
		var hidden = !! settings.hideOnMobile && window.innerWidth <= 782;
		barParts.bar.style.visibility = hidden ? 'hidden' : 'visible';
		radialParts.radial.style.visibility = hidden ? 'hidden' : 'visible';
	}

	function updateProgress() {
		var percent = 0;
		var viewport = window.innerHeight || document.documentElement.clientHeight;

		if ( settings.articleOnly ) {
			var container = findArticleContainer();

			if ( container ) {
				var rect = container.getBoundingClientRect();
				var start = rect.top + window.scrollY;
				var end = rect.bottom + window.scrollY - viewport * 0.6;
				var range = end - start;

				if ( range > 0 ) {
					percent = ( window.scrollY - start ) / range * 100;
				} else {
					percent = window.scrollY > start ? 100 : 0;
				}
			}
		}

		if ( ! settings.articleOnly || percent === 0 ) {
			var scrollable = document.documentElement.scrollHeight - document.documentElement.clientHeight;
			if ( scrollable > 0 ) {
				percent = window.scrollY / scrollable * 100;
			}
		}

		percent = Math.min( 100, Math.max( 0, percent ) );

		if ( barParts.fill ) {
			barParts.fill.style.width = percent + '%';
		}
		if ( radialParts.circle ) {
			radialParts.circle.style.strokeDashoffset = circumference - ( percent / 100 ) * circumference;
		}
	}

	function onScroll() {
		applyVisibility();
		updateProgress();
	}

	if ( 'complete' === document.readyState || 'interactive' === document.readyState ) {
		onScroll();
	} else {
		document.addEventListener( 'DOMContentLoaded', onScroll );
	}

	window.addEventListener( 'scroll', onScroll, { passive: true } );
	window.addEventListener( 'resize', onScroll );
}() );
