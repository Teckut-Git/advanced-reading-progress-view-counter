/**
 * ARPVC Admin — clean, friendly settings experience.
 *
 * Uses WordPress core packages (wp.element, wp.components, wp.i18n, wp.apiFetch)
 * so no external framework or runtime build step is needed on the server.
 */
( function ( wp ) {
	'use strict';

	const { createElement: h, useState, useEffect, render } = wp.element;
	const { Button, Spinner } = wp.components;
	const { __ } = wp.i18n;
	const apiFetch = wp.apiFetch;
	const config = window.arpvcAdmin || {};
	const links = config.links || {};

	const BAR_POSITIONS = [
		{ value: 'top', label: __( 'Top of screen', 'advanced-reading-progress-view-counter' ) },
		{ value: 'bottom', label: __( 'Bottom of screen', 'advanced-reading-progress-view-counter' ) }
	];
	const RADIAL_POSITIONS = [
		{ value: 'bottom-right', label: __( 'Bottom right', 'advanced-reading-progress-view-counter' ) },
		{ value: 'bottom-left', label: __( 'Bottom left', 'advanced-reading-progress-view-counter' ) },
		{ value: 'top-right', label: __( 'Top right', 'advanced-reading-progress-view-counter' ) },
		{ value: 'top-left', label: __( 'Top left', 'advanced-reading-progress-view-counter' ) }
	];
	const COUNTER_POSITIONS = [
		{ value: 'before-title', label: __( 'Before the title', 'advanced-reading-progress-view-counter' ) },
		{ value: 'after-title', label: __( 'After the title', 'advanced-reading-progress-view-counter' ) },
		{ value: 'before-content', label: __( 'Before the content', 'advanced-reading-progress-view-counter' ) },
		{ value: 'after-content', label: __( 'After the content', 'advanced-reading-progress-view-counter' ) },
		{ value: 'shortcode-only', label: __( 'Only where I place it', 'advanced-reading-progress-view-counter' ) }
	];
	const COUNT_LOCATIONS = [
		{ value: 'post', label: __( 'Posts', 'advanced-reading-progress-view-counter' ) },
		{ value: 'page', label: __( 'Pages', 'advanced-reading-progress-view-counter' ) },
		{ value: 'home', label: __( 'Blog home', 'advanced-reading-progress-view-counter' ) },
		{ value: 'archive', label: __( 'Archives / search', 'advanced-reading-progress-view-counter' ) },
		{ value: 'cpt', label: __( 'Custom post types', 'advanced-reading-progress-view-counter' ) }
	];
	const PROGRESS_PRESETS = [
		{ key: 'teal', name: 'Teal Classic', detail: 'Teal · 8 px', swatch: '#0f766e', fill: '#0f766e', track: '#e5e7eb', thickness: 8, gradient: false },
		{ key: 'amber', name: 'Amber Gradient', detail: 'Gradient · 10 px', swatch: 'linear-gradient(90deg,#d97706,#0ea5e9)', fill: '#d97706', track: '#e5e7eb', thickness: 10, gradient: true },
		{ key: 'ink', name: 'Ink', detail: 'Dark · 8 px', swatch: '#1d2430', fill: '#1d2430', track: '#e5e7eb', thickness: 8, gradient: false },
		{ key: 'minimal', name: 'Minimal', detail: 'Slate · 4 px', swatch: '#475569', fill: '#475569', track: '#e2e8f0', thickness: 4, gradient: false }
	];
	const BADGE_PRESETS = [
		{ key: 'teal', name: 'Teal', detail: 'White text', swatch: '#0f766e', bg: '#0f766e', text: '#ffffff' },
		{ key: 'dark', name: 'Dark', detail: 'White text', swatch: '#1d2430', bg: '#1d2430', text: '#ffffff' },
		{ key: 'light', name: 'Light', detail: 'Dark text', swatch: '#f1f5f9', bg: '#f1f5f9', text: '#1d2430' },
		{ key: 'amber', name: 'Amber', detail: 'White text', swatch: '#d97706', bg: '#d97706', text: '#ffffff' }
	];

	const isHex = ( value ) => /^#[0-9a-fA-F]{6}$/.test( value || '' );
	const clamp = ( value, min, max, fallback ) => {
		const n = parseInt( value, 10 );
		return Number.isFinite( n ) ? Math.min( max, Math.max( min, n ) ) : fallback;
	};
	const luminance = ( hex ) => {
		const rgb = [ 1, 3, 5 ].map( ( i ) => parseInt( hex.slice( i, i + 2 ), 16 ) / 255 )
			.map( ( c ) => ( c <= 0.03928 ? c / 12.92 : Math.pow( ( c + 0.055 ) / 1.055, 2.4 ) ) );
		return 0.2126 * rgb[ 0 ] + 0.7152 * rgb[ 1 ] + 0.0722 * rgb[ 2 ];
	};
	const contrast = ( a, b ) => {
		if ( ! isHex( a ) || ! isHex( b ) ) {
			return 21;
		}
		const l1 = luminance( a );
		const l2 = luminance( b );
		return ( Math.max( l1, l2 ) + 0.05 ) / ( Math.min( l1, l2 ) + 0.05 );
	};
	const positionLabel = ( value ) => {
		const all = [ ...BAR_POSITIONS, ...RADIAL_POSITIONS ];
		return ( all.find( ( o ) => o.value === value ) || { label: value } ).label;
	};
	const badgeLabel = ( value ) => {
		return ( COUNTER_POSITIONS.find( ( o ) => o.value === value ) || { label: value } ).label;
	};

	function downloadFile( filename, content, mime ) {
		const blob = new Blob( [ content ], { type: mime || 'application/json' } );
		const url = URL.createObjectURL( blob );
		const link = document.createElement( 'a' );
		link.href = url;
		link.download = filename;
		document.body.appendChild( link );
		link.click();
		document.body.removeChild( link );
		URL.revokeObjectURL( url );
	}

	/* ------------------------------------------------------------------
	 * Small UI primitives
	 * ------------------------------------------------------------------ */

	const Icon = ( { name } ) => {
		const icons = {
			welcome: [ h( 'path', { key: 'p', d: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6' } ) ],
			progress: [ h( 'circle', { key: 'c', cx: '12', cy: '12', r: '9' } ), h( 'path', { key: 'p', d: 'M12 7v5l3 2' } ) ],
			counter: [ h( 'path', { key: 'p', d: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z' } ), h( 'circle', { key: 'c', cx: '12', cy: '12', r: '2.5' } ) ],
			tools: [ h( 'path', { key: 'p', d: 'M4 7h16M4 12h16M4 17h16' } ), h( 'circle', { key: 'a', cx: '9', cy: '7', r: '2', fill: '#fff' } ), h( 'circle', { key: 'b', cx: '15', cy: '12', r: '2', fill: '#fff' } ), h( 'circle', { key: 'c', cx: '10', cy: '17', r: '2', fill: '#fff' } ) ]
		};
		return h( 'svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, icons[ name ] || icons.welcome );
	};

	const Switch = ( { id, checked, onChange } ) =>
		h( 'label', { className: 'arpvc-switch' },
			h( 'input', { id, type: 'checkbox', checked: !! checked, onChange: ( e ) => onChange( e.target.checked ) } ),
			h( 'span', { className: 'arpvc-switch__slider' } )
		);

	const Field = ( { title, help, control, children, last } ) =>
		h( 'div', { className: 'arpvc-field' + ( last ? ' arpvc-field--last' : '' ) },
			h( 'div', { className: 'arpvc-field__head' },
				h( 'span', { className: 'arpvc-field__title' }, title ),
				control
			),
			help && h( 'p', { className: 'arpvc-help' }, help ),
			children
		);

	const ColorField = ( { label, id, value, onChange } ) => {
		const safe = isHex( value ) ? value : '#ffffff';
		return h( 'div', { className: 'arpvc-color-item' },
			h( 'label', { htmlFor: id }, label ),
			h( 'div', { className: 'arpvc-color-control' },
				h( 'input', { type: 'color', id, value: safe, onChange: ( e ) => onChange( e.target.value ) } ),
				h( 'input', {
					type: 'text',
					className: 'arpvc-hex' + ( ! isHex( value ) ? ' is-invalid' : '' ),
					value: value || '',
					'aria-label': label + ' hex',
					onChange: ( e ) => onChange( e.target.value )
				} )
			)
		);
	};

	const CheckPill = ( { label, checked, onChange } ) =>
		h( 'label', { className: 'arpvc-check-pill' },
			h( 'input', { type: 'checkbox', checked: !! checked, onChange: ( e ) => onChange( e.target.checked ) } ),
			h( 'span', null, label )
		);

	const Warn = ( { show, children } ) =>
		show ? h( 'div', { className: 'arpvc-warn', role: 'status' }, children ) : null;

	/* ------------------------------------------------------------------
	 * Live preview
	 * ------------------------------------------------------------------ */

	const Preview = ( { settings, tab, scroll, setScroll, device, setDevice, activePreset, setPreset, badgePreset, setBadgePreset, enableMissing, go } ) => {
		const isBar = 'bar' === settings.display_mode;
		const pct = parseInt( scroll, 10 ) || 0;
		const progressOn = !! settings.progress_enabled;
		const counterOn = !! settings.read_count_enabled;
		const fill = isHex( settings.foreground_color ) ? settings.foreground_color : '#0f766e';
		const track = isHex( settings.background_color ) ? settings.background_color : '#e5e7eb';
		const fillStyle = settings.gradient_enabled && isHex( settings.gradient_color )
			? 'linear-gradient(90deg,' + fill + ',' + settings.gradient_color + ')'
			: fill;
		const badgeBg = isHex( settings.read_count_bg_color ) ? settings.read_count_bg_color : '#0f766e';
		const badgeText = isHex( settings.read_count_text_color ) ? settings.read_count_text_color : '#ffffff';
		const badgePos = settings.read_count_position || 'before-content';
		const circumference = 2 * Math.PI * 54;
		const off = [];
		if ( ! progressOn ) {
			off.push( __( 'progress indicator', 'advanced-reading-progress-view-counter' ) );
		}
		if ( ! counterOn ) {
			off.push( __( 'view counter', 'advanced-reading-progress-view-counter' ) );
		}

		const badge = h( 'span', {
			id: 'arpvc-pv-badge',
			className: 'arpvc-badge' +
				( 'shortcode-only' === badgePos ? ' arpvc-badge--manual' : '' ) +
				( badgePos.indexOf( 'title' ) !== -1 ? ' arpvc-badge--in-title' : '' ),
			style: { background: badgeBg, color: badgeText, fontSize: clamp( settings.read_count_font_size, 8, 36, 13 ) + 'px' }
		}, [ ( settings.read_count_prefix || '' ), ' 124 ', ( settings.read_count_suffix || '' ) ].join( ' ' ).trim() );

		const badgeBeforeTitle = counterOn && 'before-title' === badgePos ? badge : null;
		const badgeAfterTitle = counterOn && 'after-title' === badgePos ? badge : null;
		const badgeInContent = counterOn && [ 'before-content', 'after-content', 'shortcode-only' ].indexOf( badgePos ) !== -1 ? badge : null;

		return h( 'div', { className: 'arpvc-preview-sticky' },
			h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' },
					h( 'h2', null, __( 'Live preview', 'advanced-reading-progress-view-counter' ) ),
					h( 'div', { className: 'arpvc-device' },
						h( 'span', null, __( 'View as', 'advanced-reading-progress-view-counter' ) ),
						h( 'div', { className: 'arpvc-seg' },
							h( 'button', { type: 'button', className: 'desktop' === device ? 'is-on' : '', onClick: () => setDevice( 'desktop' ) }, __( 'Desktop', 'advanced-reading-progress-view-counter' ) ),
							h( 'button', { type: 'button', className: 'mobile' === device ? 'is-on' : '', onClick: () => setDevice( 'mobile' ) }, __( 'Mobile', 'advanced-reading-progress-view-counter' ) )
						)
					)
				),
				h( 'div', { className: 'arpvc-preview-frame' },
					h( 'div', { className: 'arpvc-preview-wrap' + ( 'mobile' === device ? ' is-mobile' : '' ) },
						h( 'div', { className: 'arpvc-preview-toolbar' },
							h( 'span', null, __( 'Sample post', 'advanced-reading-progress-view-counter' ) ),
							h( 'span', { id: 'arpvc-pv-label' }, pct + '% ' + __( 'read', 'advanced-reading-progress-view-counter' ) )
						),
						h( 'div', { className: 'arpvc-preview-stage' + ( 'counter' === tab ? ' is-counter-focus' : '' ) },
							progressOn && h( 'div', { id: 'arpvc-pv-bar', className: ( isBar ? 'arpvc-pos-' + settings.position : 'is-hidden' ), style: { background: track, height: clamp( settings.thickness, 1, 30, 8 ) + 'px' } },
								h( 'div', { id: 'arpvc-pv-fill', style: { background: fillStyle, width: pct + '%' } } )
							),
							progressOn && h( 'div', { id: 'arpvc-pv-radial', className: isBar ? 'is-hidden' : 'arpvc-pos-' + settings.position },
								h( 'svg', { viewBox: '0 0 120 120' },
									h( 'circle', { className: 'track', cx: '60', cy: '60', r: '54', style: { stroke: track } } ),
									h( 'circle', { className: 'fill', cx: '60', cy: '60', r: '54', style: { stroke: fillStyle, strokeDasharray: circumference, strokeDashoffset: circumference * ( 1 - pct / 100 ) } } )
								),
								h( 'span', { className: 'pct' }, pct + '%' )
							),
							h( 'div', { className: 'arpvc-article-end', style: { top: settings.article_only ? '74%' : '96%' } },
								h( 'span', null, settings.article_only ? __( 'Article ends here → 100%', 'advanced-reading-progress-view-counter' ) : __( 'Page ends here → 100%', 'advanced-reading-progress-view-counter' ) )
							),
							h( 'div', { className: 'arpvc-mock-header' },
								h( 'span', null, __( 'My Website', 'advanced-reading-progress-view-counter' ) ),
								h( 'span', { className: 'arpvc-mock-nav' }, [ __( 'Home', 'advanced-reading-progress-view-counter' ), __( 'Blog', 'advanced-reading-progress-view-counter' ), __( 'About', 'advanced-reading-progress-view-counter' ) ].map( ( x ) => h( 'span', { key: x }, x ) ) )
							),
							h( 'div', { className: 'arpvc-mock-article', style: { transform: 'translateY(' + ( -pct * 2.1 ) + 'px)' } },
								h( 'h3', null, badgeBeforeTitle, __( 'How to get more out of your articles', 'advanced-reading-progress-view-counter' ) ),
								badgeAfterTitle,
								h( 'div', { className: 'arpvc-mock-meta' }, __( 'By Admin · 4 min read', 'advanced-reading-progress-view-counter' ) ),
								'before-content' === badgePos && badgeInContent,
								h( 'p', null, __( 'Good writing deserves a calm reading experience. A progress indicator quietly shows people how far they have got, so they know whether to keep scrolling.', 'advanced-reading-progress-view-counter' ) ),
								h( 'h4', null, __( 'Why readers leave early', 'advanced-reading-progress-view-counter' ) ),
								h( 'p', null, __( 'Long articles can feel endless without a cue. When a thin bar or small circle fills as you read, the page feels more predictable and easier to finish.', 'advanced-reading-progress-view-counter' ) ),
								h( 'p', null, __( 'View counts add a second kind of signal: they show which posts other readers found useful, without sending any data to outside services.', 'advanced-reading-progress-view-counter' ) ),
								h( 'h4', null, __( 'Keeping counts fair', 'advanced-reading-progress-view-counter' ) ),
								h( 'p', null, __( 'A short cool-down period stops one person’s refreshes from inflating the number, while still counting genuine return visits later.', 'advanced-reading-progress-view-counter' ) ),
								[ 'after-content', 'shortcode-only' ].indexOf( badgePos ) !== -1 && badgeInContent,
								h( 'p', { className: 'arpvc-mock-fade' }, __( 'Comments and related posts would continue below this point…', 'advanced-reading-progress-view-counter' ) )
							),
							off.length > 0 && h( 'div', { className: 'arpvc-preview-notice', role: 'status' },
								h( 'span', null, off.join( ' ' + __( 'and', 'advanced-reading-progress-view-counter' ) + ' ' ) + ' ' + ( off.length === 1 ? __( 'is', 'advanced-reading-progress-view-counter' ) : __( 'are', 'advanced-reading-progress-view-counter' ) ) + ' ' + __( 'turned off — not shown on your site.', 'advanced-reading-progress-view-counter' ) ),
								h( 'button', { type: 'button', onClick: enableMissing }, __( 'Enable', 'advanced-reading-progress-view-counter' ) )
							)
						),
						h( 'div', { className: 'arpvc-slider-row' },
							h( 'label', { htmlFor: 'arpvc-scroll' }, __( 'Scroll position', 'advanced-reading-progress-view-counter' ) ),
							h( 'input', { id: 'arpvc-scroll', type: 'range', min: '0', max: '100', value: scroll, onInput: ( e ) => setScroll( e.target.value ), onChange: ( e ) => setScroll( e.target.value ) } ),
							h( 'span', null, __( 'End', 'advanced-reading-progress-view-counter' ) )
						),
						h( 'div', { className: 'arpvc-legend' },
							( settings.article_only
								? __( 'Article-only tracking: reaches 100% when the article ends, before comments.', 'advanced-reading-progress-view-counter' )
								: __( 'Whole-page tracking: reaches 100% at the very bottom of the page, including comments.', 'advanced-reading-progress-view-counter' ) ) +
							( 'shortcode-only' === badgePos ? ' ' + __( 'Badge shown for reference — place it yourself with the short code.', 'advanced-reading-progress-view-counter' ) : '' )
						)
					)
				)
			),
			'progress' === tab && h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' },
					h( 'h2', null, __( 'Color presets', 'advanced-reading-progress-view-counter' ) ),
					h( 'span', { className: 'arpvc-meta' }, __( 'Colors and thickness only — your position stays as it is', 'advanced-reading-progress-view-counter' ) )
				),
				h( 'div', { className: 'arpvc-card__body' },
					h( 'div', { className: 'arpvc-presets' }, PROGRESS_PRESETS.map( ( p ) =>
						h( 'button', {
							type: 'button',
							key: p.key,
							className: 'arpvc-preset' + ( activePreset === p.key ? ' is-on' : '' ),
							onClick: () => setPreset( p )
						},
						h( 'div', { className: 'arpvc-preset__bar', style: { background: p.swatch } } ),
						h( 'b', null, p.name ),
						h( 'small', null, p.detail )
						)
					) )
				)
			),
			'counter' === tab && h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' },
					h( 'h2', null, __( 'Badge colors', 'advanced-reading-progress-view-counter' ) ),
					h( 'span', { className: 'arpvc-meta' }, __( 'Colors only — position and text stay as they are', 'advanced-reading-progress-view-counter' ) )
				),
				h( 'div', { className: 'arpvc-card__body' },
					h( 'div', { className: 'arpvc-presets' }, BADGE_PRESETS.map( ( p ) =>
						h( 'button', {
							type: 'button',
							key: p.key,
							className: 'arpvc-preset' + ( badgePreset === p.key ? ' is-on' : '' ),
							onClick: () => setBadgePreset( p )
						},
						h( 'div', { className: 'arpvc-preset__bar', style: { background: p.swatch } } ),
						h( 'b', null, p.name ),
						h( 'small', null, p.detail )
						)
					) )
				)
			)
		);
	};

	/* ------------------------------------------------------------------
	 * Welcome tab
	 * ------------------------------------------------------------------ */

	const WelcomePanel = ( { settings, go, enableCounter, dirty } ) =>
		h( 'div', null,
			h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' },
					h( 'h2', null, __( 'Current status', 'advanced-reading-progress-view-counter' ) ),
					h( 'button', { type: 'button', className: 'arpvc-link-btn', onClick: () => go( 'progress' ) }, __( 'Configure', 'advanced-reading-progress-view-counter' ) )
				),
				h( 'div', { className: 'arpvc-card__body' },
					h( 'div', { className: 'arpvc-status-row' },
						h( 'div', null,
							h( 'b', null, h( 'span', { className: 'arpvc-dot' + ( settings.progress_enabled ? ' is-on' : '' ) } ), __( 'Progress indicator', 'advanced-reading-progress-view-counter' ) ),
							h( 'span', null, settings.progress_enabled
								? __( 'On', 'advanced-reading-progress-view-counter' ) + ' · ' + ( 'bar' === settings.display_mode ? __( 'Bar', 'advanced-reading-progress-view-counter' ) : __( 'Circular', 'advanced-reading-progress-view-counter' ) ) + ' · ' + positionLabel( settings.position ) + ' · ' + clamp( settings.thickness, 1, 30, 8 ) + ' px'
								: __( 'Off — no indicator is shown', 'advanced-reading-progress-view-counter' ) )
						),
						h( Button, { variant: 'secondary', onClick: () => go( 'progress' ) }, __( 'Edit', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'div', { className: 'arpvc-status-row' },
						h( 'div', null,
							h( 'b', null, h( 'span', { className: 'arpvc-dot' + ( settings.read_count_enabled ? ' is-on' : '' ) } ), __( 'View counter', 'advanced-reading-progress-view-counter' ) ),
							h( 'span', null, settings.read_count_enabled
								? __( 'On', 'advanced-reading-progress-view-counter' ) + ' · ' + badgeLabel( settings.read_count_position ).toLowerCase() + ' · ' + clamp( settings.read_count_lock_hours, 0, 720, 24 ) + 'h ' + __( 'cool-down', 'advanced-reading-progress-view-counter' )
								: __( 'Off — no counts are shown yet', 'advanced-reading-progress-view-counter' ) )
						),
						h( Button, { variant: settings.read_count_enabled ? 'secondary' : 'primary', onClick: enableCounter }, settings.read_count_enabled ? __( 'Edit', 'advanced-reading-progress-view-counter' ) : __( 'Enable', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'div', { className: 'arpvc-callout' },
						h( 'strong', null, __( 'Privacy:', 'advanced-reading-progress-view-counter' ) ),
						' ' + __( 'Everything stays on your own website. No external tracking, no third-party services.', 'advanced-reading-progress-view-counter' )
					)
				)
			),
			h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' },
					h( 'h2', null, __( 'Where to next', 'advanced-reading-progress-view-counter' ) ),
					h( 'span', { className: 'arpvc-meta' }, __( 'Setup, help and feedback', 'advanced-reading-progress-view-counter' ) )
				),
				h( 'div', { className: 'arpvc-card__body' },
					h( 'p', { className: 'arpvc-group-label' }, __( 'Get set up', 'advanced-reading-progress-view-counter' ) ),
					h( 'div', { className: 'arpvc-mini-facts' }, [
						{ title: __( 'Choose a look', 'advanced-reading-progress-view-counter' ), text: __( 'Presets and live preview on the Progress tab.', 'advanced-reading-progress-view-counter' ) },
						{ title: __( 'Set fair counting', 'advanced-reading-progress-view-counter' ), text: __( 'Cool-down and exclusions on the View Counter tab.', 'advanced-reading-progress-view-counter' ) },
						{ title: __( 'Place it by hand', 'advanced-reading-progress-view-counter' ), text: __( 'Short code if you want manual placement.', 'advanced-reading-progress-view-counter' ) },
						{ title: __( 'Back up settings', 'advanced-reading-progress-view-counter' ), text: __( 'Export and import on the Tools tab.', 'advanced-reading-progress-view-counter' ) }
					].map( ( f ) => h( 'div', { className: 'arpvc-mini-fact', key: f.title }, h( 'b', null, f.title ), h( 'span', null, f.text ) ) ) ),
					h( 'div', { className: 'arpvc-section-divider' },
						h( 'p', { className: 'arpvc-group-label' }, __( 'Requests, help and ratings', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'div', { className: 'arpvc-help-row' },
						h( 'div', null,
							h( 'b', null, __( 'Need something this plugin doesn’t do yet?', 'advanced-reading-progress-view-counter' ) ),
							h( 'span', null, __( 'Tell us what you’d like to achieve — we can suggest a setup or consider it for a future update.', 'advanced-reading-progress-view-counter' ) )
						),
						h( 'a', { className: 'arpvc-button', href: links.support || '#', target: '_blank', rel: 'noopener noreferrer' }, __( 'Send a request', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'div', { className: 'arpvc-help-row' },
						h( 'div', null,
							h( 'b', null, __( 'Running into a problem?', 'advanced-reading-progress-view-counter' ) ),
							h( 'span', null, __( 'Open a thread on WordPress.org with a few details about your site, and we’ll help you resolve it.', 'advanced-reading-progress-view-counter' ) )
						),
						h( 'a', { className: 'arpvc-button', href: links.support || '#', target: '_blank', rel: 'noopener noreferrer' }, __( 'Get support', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'div', { className: 'arpvc-help-row' },
						h( 'div', null,
							h( 'b', null, __( 'Find the plugin useful?', 'advanced-reading-progress-view-counter' ) ),
							h( 'span', null, __( 'A 5-star rating on WordPress.org helps other site owners find it.', 'advanced-reading-progress-view-counter' ) )
						),
						h( 'a', { className: 'arpvc-button', href: links.reviews || '#', target: '_blank', rel: 'noopener noreferrer' }, __( 'Leave a rating', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'div', { className: 'arpvc-channel-note' },
						h( 'strong', null, __( 'Support channels:', 'advanced-reading-progress-view-counter' ) ),
						' ' + __( 'We follow the WordPress.org support forum most closely.', 'advanced-reading-progress-view-counter' ) + ' ',
						links.support && h( 'a', { href: links.support, target: '_blank', rel: 'noopener noreferrer' }, 'wordpress.org/support/plugin/advanced-reading-progress-view-counter/' ),
						'. ' + __( 'Technical bug reports are also welcome on GitHub.', 'advanced-reading-progress-view-counter' ) + ' ',
						links.github && h( 'a', { href: links.github, target: '_blank', rel: 'noopener noreferrer' }, __( 'Open an issue', 'advanced-reading-progress-view-counter' ) )
					)
				)
			)
		);

	/* ------------------------------------------------------------------
	 * Progress settings
	 * ------------------------------------------------------------------ */

	const ProgressPanel = ( { settings, set, postTypes, resetTab } ) => {
		const isBar = 'bar' === settings.display_mode;
		const positions = isBar ? BAR_POSITIONS : RADIAL_POSITIONS;
		const ratio = contrast( settings.foreground_color, settings.background_color );
		const selectedTypes = Array.isArray( settings.post_types ) ? settings.post_types : [];

		return h( 'div', { className: 'arpvc-card' },
			h( 'div', { className: 'arpvc-card__head' },
				h( 'h2', null, __( 'Progress indicator', 'advanced-reading-progress-view-counter' ) ),
				h( 'button', { type: 'button', className: 'arpvc-link-btn', onClick: resetTab }, __( 'Reset this tab', 'advanced-reading-progress-view-counter' ) )
			),
			h( 'div', { className: 'arpvc-card__body' },
				Field( {
					title: __( 'Enable progress indicator', 'advanced-reading-progress-view-counter' ),
					control: h( Switch, { id: 'arpvc-progress-enabled', checked: settings.progress_enabled, onChange: ( v ) => set( 'progress_enabled', v ) } )
				} ),
				Field( {
					title: __( 'Style', 'advanced-reading-progress-view-counter' ),
					help: __( 'A bar along the edge, or a circular indicator in a corner.', 'advanced-reading-progress-view-counter' ),
					children: h( 'div', { className: 'arpvc-seg' },
						h( 'button', { type: 'button', className: isBar ? 'is-on' : '', onClick: () => set( 'display_mode', 'bar' ) }, __( 'Bar', 'advanced-reading-progress-view-counter' ) ),
						h( 'button', { type: 'button', className: ! isBar ? 'is-on' : '', onClick: () => set( 'display_mode', 'radial' ) }, __( 'Circular', 'advanced-reading-progress-view-counter' ) )
					)
				} ),
				isBar && Field( {
					title: __( 'Colors', 'advanced-reading-progress-view-counter' ),
					help: __( 'Fill = completed part. Track = remaining part. Use a 6-digit hex code or the picker.', 'advanced-reading-progress-view-counter' ),
					children: h( 'div', null,
						h( 'div', { className: 'arpvc-color-grid' },
							h( ColorField, { id: 'arpvc-fill', label: __( 'Fill color', 'advanced-reading-progress-view-counter' ), value: settings.foreground_color, onChange: ( v ) => set( 'foreground_color', v ) } ),
							h( ColorField, { id: 'arpvc-track', label: __( 'Track color', 'advanced-reading-progress-view-counter' ), value: settings.background_color, onChange: ( v ) => set( 'background_color', v ) } )
						),
						h( Warn, { show: ratio < 1.6 }, __( 'Fill and track colors are very similar — the progress may be hard to see.', 'advanced-reading-progress-view-counter' ) )
					)
				} ),
				isBar && Field( {
					title: __( 'Bar thickness', 'advanced-reading-progress-view-counter' ),
					control: h( 'span', { className: 'arpvc-value' }, clamp( settings.thickness, 1, 30, 8 ) + ' px' ),
					children: h( 'input', { type: 'range', min: '1', max: '30', value: clamp( settings.thickness, 1, 30, 8 ), onChange: ( e ) => set( 'thickness', parseInt( e.target.value, 10 ) ) } )
				} ),
				Field( {
					title: __( 'Position', 'advanced-reading-progress-view-counter' ),
					help: isBar ? __( 'Where the bar appears on screen.', 'advanced-reading-progress-view-counter' ) : __( 'Which corner the circular indicator sits in.', 'advanced-reading-progress-view-counter' ),
					children: h( 'select', { value: positions.some( ( o ) => o.value === settings.position ) ? settings.position : positions[ 0 ].value, onChange: ( e ) => set( 'position', e.target.value ) },
						positions.map( ( o ) => h( 'option', { key: o.value, value: o.value }, o.label ) )
					)
				} ),
				Field( {
					title: __( 'Measure article only', 'advanced-reading-progress-view-counter' ),
					help: __( 'Reaches 100% at the end of the article, not after comments and footer.', 'advanced-reading-progress-view-counter' ),
					control: h( Switch, { id: 'arpvc-article-only', checked: settings.article_only, onChange: ( v ) => set( 'article_only', v ) } ),
					last: true
				} ),
				h( 'details', { className: 'arpvc-details' },
					h( 'summary', null, __( 'Display rules and advanced options', 'advanced-reading-progress-view-counter' ), h( 'span', { className: 'arpvc-count' }, '(5)' ) ),
					Field( {
						title: __( 'Content types', 'advanced-reading-progress-view-counter' ),
						help: __( 'Choose where the indicator appears.', 'advanced-reading-progress-view-counter' ),
						children: h( 'div', { className: 'arpvc-checks' }, ( postTypes || [] ).map( ( pt ) =>
							h( CheckPill, {
								key: pt.slug,
								label: pt.label,
								checked: selectedTypes.indexOf( pt.slug ) !== -1,
								onChange: ( checked ) => {
									const next = checked
										? Array.from( new Set( [ ...selectedTypes, pt.slug ] ) )
										: selectedTypes.filter( ( x ) => x !== pt.slug );
									set( 'post_types', next );
								}
							} )
						) ),
						last: true
					} ),
					Field( {
						title: __( 'Gradient fill', 'advanced-reading-progress-view-counter' ),
						help: __( 'Blend the fill color into a second color. Leave off for a solid color.', 'advanced-reading-progress-view-counter' ),
						children: h( 'div', null,
							h( 'label', { className: 'arpvc-inline-check' },
								h( 'input', { type: 'checkbox', checked: !! settings.gradient_enabled, onChange: ( e ) => set( 'gradient_enabled', e.target.checked ) } ),
								' ' + __( 'Use gradient fill', 'advanced-reading-progress-view-counter' )
							),
							settings.gradient_enabled && h( 'div', { className: 'arpvc-single-color' },
								h( ColorField, { id: 'arpvc-gradient', label: __( 'Second color', 'advanced-reading-progress-view-counter' ), value: settings.gradient_color, onChange: ( v ) => set( 'gradient_color', v ) } )
							)
						)
					} ),
					Field( {
						title: __( 'Header offset (px)', 'advanced-reading-progress-view-counter' ),
						help: __( 'Extra space below a sticky site header for the circular indicator.', 'advanced-reading-progress-view-counter' ),
						children: h( 'input', { type: 'number', min: '0', max: '200', value: clamp( settings.header_offset, 0, 200, 0 ), onChange: ( e ) => set( 'header_offset', parseInt( e.target.value, 10 ) || 0 ) } )
					} ),
					Field( {
						title: __( 'Hide on small screens', 'advanced-reading-progress-view-counter' ),
						children: h( 'label', { className: 'arpvc-inline-check' },
							h( 'input', { type: 'checkbox', checked: !! settings.hide_on_mobile, onChange: ( e ) => set( 'hide_on_mobile', e.target.checked ) } ),
							' ' + __( 'Hide on mobile', 'advanced-reading-progress-view-counter' )
						)
					} ),
					Field( {
						title: __( 'Custom article container', 'advanced-reading-progress-view-counter' ),
						help: __( 'Optional CSS selector if the article is detected incorrectly.', 'advanced-reading-progress-view-counter' ),
						children: h( 'input', { type: 'text', placeholder: '.entry-content', value: settings.article_container || '', onChange: ( e ) => set( 'article_container', e.target.value ) } ),
						last: true
					} )
				)
			)
		);
	};

	/* ------------------------------------------------------------------
	 * View counter settings
	 * ------------------------------------------------------------------ */

	const CounterPanel = ( { settings, set, copyShortcode, resetTab } ) => {
		const locations = Array.isArray( settings.read_count_locations ) ? settings.read_count_locations : [];
		const ratio = contrast( settings.read_count_bg_color, settings.read_count_text_color );
		const isCache = 'cache' === settings.read_count_method;

		return h( 'div', { className: 'arpvc-card' },
			h( 'div', { className: 'arpvc-card__head' },
				h( 'h2', null, __( 'View counter', 'advanced-reading-progress-view-counter' ) ),
				h( 'button', { type: 'button', className: 'arpvc-link-btn', onClick: resetTab }, __( 'Reset this tab', 'advanced-reading-progress-view-counter' ) )
			),
			h( 'div', { className: 'arpvc-card__body' },
				Field( {
					title: __( 'Enable view counter', 'advanced-reading-progress-view-counter' ),
					help: __( 'Count visits and show the badge on your posts.', 'advanced-reading-progress-view-counter' ),
					control: h( Switch, { id: 'arpvc-counter-enabled', checked: settings.read_count_enabled, onChange: ( v ) => set( 'read_count_enabled', v ) } )
				} ),
				Field( {
					title: __( 'Counting method', 'advanced-reading-progress-view-counter' ),
					help: __( 'If your site uses a caching plugin or CDN, choose cache-friendly.', 'advanced-reading-progress-view-counter' ),
					children: h( 'div', { className: 'arpvc-choices' },
						h( 'label', { className: 'arpvc-choice' + ( isCache ? ' is-on' : '' ) },
							h( 'input', { type: 'radio', name: 'arpvc-cmode', checked: isCache, onChange: () => set( 'read_count_method', 'cache' ) } ),
							h( 'span', { className: 'arpvc-choice__body' },
								h( 'span', { className: 'arpvc-choice__top' },
									h( 'b', null, __( 'Cache-friendly', 'advanced-reading-progress-view-counter' ) ),
									h( 'span', { className: 'arpvc-rec' }, __( 'Recommended', 'advanced-reading-progress-view-counter' ) )
								),
								h( 'span', { className: 'arpvc-choice__desc' }, __( 'Records views reliably even when pages are served from a cache or CDN.', 'advanced-reading-progress-view-counter' ) )
							)
						),
						h( 'label', { className: 'arpvc-choice' + ( ! isCache ? ' is-on' : '' ) },
							h( 'input', { type: 'radio', name: 'arpvc-cmode', checked: ! isCache, onChange: () => set( 'read_count_method', 'server' ) } ),
							h( 'span', { className: 'arpvc-choice__body' },
								h( 'span', { className: 'arpvc-choice__top' }, h( 'b', null, __( 'Standard', 'advanced-reading-progress-view-counter' ) ) ),
								h( 'span', { className: 'arpvc-choice__desc' }, __( 'Records views when your server loads the page. Use only if you do not use full-page caching.', 'advanced-reading-progress-view-counter' ) )
							)
						)
					)
				} ),
				Field( {
					title: __( 'Cool-down period', 'advanced-reading-progress-view-counter' ),
					control: h( 'span', { className: 'arpvc-value' }, clamp( settings.read_count_lock_hours, 0, 720, 24 ) + ' ' + __( 'hours', 'advanced-reading-progress-view-counter' ) ),
					help: __( 'Refreshes by the same visitor within this period are counted once. Set 0 to count every page load.', 'advanced-reading-progress-view-counter' ),
					children: h( 'input', { type: 'range', min: '0', max: '168', value: clamp( settings.read_count_lock_hours, 0, 168, 24 ), onChange: ( e ) => set( 'read_count_lock_hours', parseInt( e.target.value, 10 ) ) } )
				} ),
				Field( {
					title: __( 'Badge position', 'advanced-reading-progress-view-counter' ),
					help: __( 'Where the badge appears automatically.', 'advanced-reading-progress-view-counter' ),
					children: h( 'select', { value: settings.read_count_position || 'before-content', onChange: ( e ) => set( 'read_count_position', e.target.value ) },
						COUNTER_POSITIONS.map( ( o ) => h( 'option', { key: o.value, value: o.value }, o.label ) )
					)
				} ),
				Field( {
					title: __( 'Badge text and colors', 'advanced-reading-progress-view-counter' ),
					help: __( 'Text shown around the number, and the badge colors.', 'advanced-reading-progress-view-counter' ),
					children: h( 'div', null,
						h( 'div', { className: 'arpvc-color-grid arpvc-mb' },
							h( 'div', { className: 'arpvc-color-item' },
								h( 'label', { htmlFor: 'arpvc-prefix' }, __( 'Prefix', 'advanced-reading-progress-view-counter' ) ),
								h( 'input', { id: 'arpvc-prefix', type: 'text', value: settings.read_count_prefix || '', onChange: ( e ) => set( 'read_count_prefix', e.target.value ) } )
							),
							h( 'div', { className: 'arpvc-color-item' },
								h( 'label', { htmlFor: 'arpvc-suffix' }, __( 'Suffix (optional)', 'advanced-reading-progress-view-counter' ) ),
								h( 'input', { id: 'arpvc-suffix', type: 'text', placeholder: 'e.g. total', value: settings.read_count_suffix || '', onChange: ( e ) => set( 'read_count_suffix', e.target.value ) } )
							)
						),
						h( 'div', { className: 'arpvc-color-grid' },
							h( ColorField, { id: 'arpvc-badge-bg', label: __( 'Badge background', 'advanced-reading-progress-view-counter' ), value: settings.read_count_bg_color, onChange: ( v ) => set( 'read_count_bg_color', v ) } ),
							h( ColorField, { id: 'arpvc-badge-text', label: __( 'Badge text', 'advanced-reading-progress-view-counter' ), value: settings.read_count_text_color, onChange: ( v ) => set( 'read_count_text_color', v ) } )
						),
						h( Warn, { show: ratio < 4.5 },
							__( 'Badge text may be hard to read against the background (contrast ', 'advanced-reading-progress-view-counter' ) + ratio.toFixed( 1 ) + ':1). ' + __( 'Try a darker background or lighter text.', 'advanced-reading-progress-view-counter' )
						),
						h( 'div', { className: 'arpvc-single-color' },
							h( 'label', { htmlFor: 'arpvc-font-size' }, __( 'Font size (px)', 'advanced-reading-progress-view-counter' ) ),
							h( 'input', { id: 'arpvc-font-size', type: 'number', min: '8', max: '36', value: clamp( settings.read_count_font_size, 8, 36, 13 ), onChange: ( e ) => set( 'read_count_font_size', parseInt( e.target.value, 10 ) || 13 ) } )
						)
					)
				} ),
				h( 'details', { className: 'arpvc-details' },
					h( 'summary', null, __( 'Where to count and who to exclude', 'advanced-reading-progress-view-counter' ), h( 'span', { className: 'arpvc-count' }, '(2)' ) ),
					Field( {
						title: __( 'Count on', 'advanced-reading-progress-view-counter' ),
						children: h( 'div', { className: 'arpvc-checks' }, COUNT_LOCATIONS.map( ( l ) =>
							h( CheckPill, {
								key: l.value,
								label: l.label,
								checked: locations.indexOf( l.value ) !== -1,
								onChange: ( checked ) => {
									const next = checked
										? Array.from( new Set( [ ...locations, l.value ] ) )
										: locations.filter( ( x ) => x !== l.value );
									set( 'read_count_locations', next );
								}
							} )
						) ),
						last: true
					} ),
					Field( {
						title: __( 'Don’t count these visitors', 'advanced-reading-progress-view-counter' ),
						children: h( 'div', null,
							h( 'div', { className: 'arpvc-checks' },
								h( CheckPill, { label: __( 'Bots and crawlers', 'advanced-reading-progress-view-counter' ), checked: settings.exclude_bots, onChange: ( v ) => set( 'exclude_bots', v ) } ),
								h( CheckPill, { label: __( 'Site administrators', 'advanced-reading-progress-view-counter' ), checked: settings.exclude_admins, onChange: ( v ) => set( 'exclude_admins', v ) } ),
								h( CheckPill, { label: __( 'All logged-in users', 'advanced-reading-progress-view-counter' ), checked: settings.exclude_logged_in, onChange: ( v ) => set( 'exclude_logged_in', v ) } ),
								h( CheckPill, { label: __( 'Specific IP addresses', 'advanced-reading-progress-view-counter' ), checked: !! settings.exclude_ips, onChange: ( v ) => set( 'exclude_ips', v ? ( settings.exclude_ips || '\n' ) : '' ) } )
							),
							!! settings.exclude_ips && h( 'div', { className: 'arpvc-inline-input' },
								h( 'label', { htmlFor: 'arpvc-ips' }, __( 'IP addresses to ignore (one per line or separated by commas)', 'advanced-reading-progress-view-counter' ) ),
								h( 'textarea', { id: 'arpvc-ips', rows: '3', placeholder: '203.0.113.10\n198.51.100.25', value: settings.exclude_ips.replace( /^\n+/, '' ), onChange: ( e ) => set( 'exclude_ips', e.target.value ) } ),
								h( 'p', { className: 'arpvc-help' }, __( 'Only these addresses are skipped. Invalid entries are ignored when saved. IPv4 and IPv6 are supported.', 'advanced-reading-progress-view-counter' ) )
							)
						),
						last: true
					} )
				),
				h( 'div', { className: 'arpvc-subsection' },
					h( 'div', { className: 'arpvc-field__title' }, __( 'Manual placement', 'advanced-reading-progress-view-counter' ) ),
					h( 'p', { className: 'arpvc-help' }, __( 'Paste this short code anywhere if you selected “Only where I place it”.', 'advanced-reading-progress-view-counter' ) ),
					h( 'div', { className: 'arpvc-code' },
						h( 'code', { id: 'arpvc-shortcode' }, '[arpvc_view_counter]' ),
						h( Button, { variant: 'secondary', onClick: copyShortcode }, __( 'Copy', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'details', { className: 'arpvc-details' },
						h( 'summary', null, __( 'Short code parameters', 'advanced-reading-progress-view-counter' ) ),
						h( 'p', { className: 'arpvc-help' },
							h( 'strong', null, 'post_id="123"' ), ' — ' + __( 'views for another post.', 'advanced-reading-progress-view-counter' ), h( 'br' ),
							h( 'strong', null, 'prefix="Views:"' ), ' — ' + __( 'text before the number.', 'advanced-reading-progress-view-counter' ), h( 'br' ),
							h( 'strong', null, 'suffix="total"' ), ' — ' + __( 'text after the number.', 'advanced-reading-progress-view-counter' ), h( 'br' ),
							h( 'strong', null, 'show_zero="0"' ), ' — ' + __( 'hide when count is 0.', 'advanced-reading-progress-view-counter' )
						)
					)
				)
			)
		);
	};

	/* ------------------------------------------------------------------
	 * Tools tab
	 * ------------------------------------------------------------------ */

	const ToolsPanel = ( { status, busy, onExport, onImport, onReset, onResetCount, onReport } ) =>
		h( 'div', null,
			h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' }, h( 'h2', null, __( 'Settings tools', 'advanced-reading-progress-view-counter' ) ) ),
				h( 'div', { className: 'arpvc-card__body' },
					h( 'p', { className: 'arpvc-help' }, __( 'Back up your settings, move them to another site, or start again.', 'advanced-reading-progress-view-counter' ) ),
					h( 'div', { className: 'arpvc-row arpvc-mb' },
						h( Button, { variant: 'secondary', onClick: onExport, isBusy: busy === 'export' }, __( 'Export settings', 'advanced-reading-progress-view-counter' ) ),
						h( Button, { variant: 'secondary', onClick: onImport, isBusy: busy === 'import' }, __( 'Import settings', 'advanced-reading-progress-view-counter' ) ),
						h( Button, { variant: 'secondary', onClick: onReset, isBusy: busy === 'reset' }, __( 'Reset all settings', 'advanced-reading-progress-view-counter' ) )
					),
					h( 'p', { className: 'arpvc-help', style: { margin: 0 } }, __( 'Reset view count for one post:', 'advanced-reading-progress-view-counter' ) ),
					h( 'div', { className: 'arpvc-row' },
						h( 'input', { id: 'arpvc-reset-post-id', type: 'number', min: '1', placeholder: __( 'Post ID', 'advanced-reading-progress-view-counter' ), className: 'arpvc-post-id' } ),
						h( Button, { variant: 'secondary', onClick: onResetCount, isBusy: busy === 'post' }, __( 'Reset count', 'advanced-reading-progress-view-counter' ) )
					)
				)
			),
			h( 'div', { className: 'arpvc-card' },
				h( 'div', { className: 'arpvc-card__head' }, h( 'h2', null, __( 'Status check', 'advanced-reading-progress-view-counter' ) ) ),
				h( 'div', { className: 'arpvc-card__body' },
					h( 'div', { className: 'arpvc-kv' }, h( 'span', null, __( 'WordPress version', 'advanced-reading-progress-view-counter' ) ), h( 'b', null, status.wpVersion || '—' ) ),
					h( 'div', { className: 'arpvc-kv' }, h( 'span', null, __( 'Caching plugin detected', 'advanced-reading-progress-view-counter' ) ), h( 'b', null, status.cachingPlugin || '—' ) ),
					h( 'div', { className: 'arpvc-kv' }, h( 'span', null, __( 'Counting method', 'advanced-reading-progress-view-counter' ) ), h( 'b', { id: 'arpvc-status-mode' }, 'cache' === status.countingMethod ? __( 'Cache-friendly', 'advanced-reading-progress-view-counter' ) : __( 'Standard', 'advanced-reading-progress-view-counter' ) ) ),
					h( 'div', { className: 'arpvc-kv' }, h( 'span', null, __( 'Assets loaded', 'advanced-reading-progress-view-counter' ) ), h( 'b', null, __( 'Only on selected content', 'advanced-reading-progress-view-counter' ) ) ),
					h( 'div', { className: 'arpvc-kv' }, h( 'span', null, __( 'Data stored', 'advanced-reading-progress-view-counter' ) ), h( 'b', null, __( 'Settings + post view counts only', 'advanced-reading-progress-view-counter' ) ) ),
					h( Button, { variant: 'secondary', style: { marginTop: '14px' }, onClick: onReport, isBusy: busy === 'report' }, __( 'Download support report', 'advanced-reading-progress-view-counter' ) )
				)
			)
		);

	/* ------------------------------------------------------------------
	 * Main app
	 * ------------------------------------------------------------------ */

	function App() {
		const initial = config.defaults || {};
		const [ saved, setSaved ] = useState( initial );
		const [ settings, setSettings ] = useState( initial );
		const [ tab, setTab ] = useState( 'welcome' );
		const [ scroll, setScroll ] = useState( 0 );
		const [ device, setDevice ] = useState( 'desktop' );
		const [ activePreset, setActivePreset ] = useState( 'teal' );
		const [ badgePreset, setBadgePreset ] = useState( 'teal' );
		const [ notice, setNotice ] = useState( null );
		const [ saving, setSaving ] = useState( false );
		const [ busy, setBusy ] = useState( '' );
		const [ status, setStatus ] = useState( { wpVersion: '', cachingPlugin: '', countingMethod: initial.read_count_method } );
		const [ loading, setLoading ] = useState( true );

		useEffect( () => {
			const headers = { 'X-WP-Nonce': config.nonce || '' };
			apiFetch( { path: '/arpvc/v1/settings' } )
				.then( ( data ) => {
					setSaved( data );
					setSettings( data );
				} )
				.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
				.finally( () => setLoading( false ) );

			apiFetch( { path: '/arpvc/v1/tools/report', headers } )
				.then( ( data ) => setStatus( data ) )
				.catch( () => {} );

			// Keep the fixed save bar aligned with the WP Admin content area.
			const alignSaveBar = () => {
				const wpbody = document.getElementById( 'wpbody' );
				if ( wpbody ) {
					document.documentElement.style.setProperty( '--arpvc-admin-left', Math.round( wpbody.getBoundingClientRect().left ) + 'px' );
				}
			};
			alignSaveBar();
			window.addEventListener( 'resize', alignSaveBar );
			return () => window.removeEventListener( 'resize', alignSaveBar );
		}, [] );

		const dirty = JSON.stringify( saved ) !== JSON.stringify( settings );
		const set = ( key, value ) => {
			setSettings( ( prev ) => ( { ...prev, [ key ]: value } ) );
			setNotice( null );
		};
		const go = ( next ) => {
			setTab( next );
			window.scrollTo( { top: 0, behavior: 'smooth' } );
		};
		const enableCounter = () => {
			go( 'counter' );
			if ( ! settings.read_count_enabled ) {
				set( 'read_count_enabled', true );
			}
		};
		const enableMissing = () => {
			setSettings( ( prev ) => ( {
				...prev,
				progress_enabled: true,
				read_count_enabled: true
			} ) );
			setNotice( null );
		};
		const setPreset = ( p ) => {
			setSettings( ( prev ) => ( {
				...prev,
				foreground_color: p.fill,
				background_color: p.track,
				thickness: p.thickness,
				gradient_enabled: p.gradient
			} ) );
			setActivePreset( p.key );
			setNotice( null );
		};
		const applyBadgePreset = ( p ) => {
			setSettings( ( prev ) => ( {
				...prev,
				read_count_bg_color: p.bg,
				read_count_text_color: p.text
			} ) );
			setBadgePreset( p.key );
			setNotice( null );
		};
		const resetTab = () => {
			const keys = 'progress' === tab
				? [ 'progress_enabled', 'display_mode', 'foreground_color', 'background_color', 'thickness', 'position', 'article_only', 'post_types', 'gradient_enabled', 'gradient_color', 'header_offset', 'hide_on_mobile', 'article_container' ]
				: [ 'read_count_enabled', 'read_count_method', 'read_count_lock_hours', 'read_count_position', 'read_count_prefix', 'read_count_suffix', 'read_count_bg_color', 'read_count_text_color', 'read_count_font_size', 'read_count_locations', 'exclude_bots', 'exclude_admins', 'exclude_logged_in', 'exclude_ips' ];
			const next = { ...settings };
			keys.forEach( ( k ) => { next[ k ] = saved[ k ]; } );
			setSettings( next );
			setNotice( null );
		};
		const save = () => {
			setSaving( true );
			setNotice( null );
			const payload = {
				...settings,
				thickness: clamp( settings.thickness, 1, 300, 8 ),
				read_count_font_size: clamp( settings.read_count_font_size, 8, 96, 13 ),
				read_count_lock_hours: clamp( settings.read_count_lock_hours, 0, 720, 24 ),
				header_offset: clamp( settings.header_offset, 0, 200, 0 )
			};
			apiFetch( {
				path: '/arpvc/v1/settings',
				method: 'POST',
				headers: { 'X-WP-Nonce': config.nonce || '' },
				data: payload
			} )
				.then( ( data ) => {
					setSaved( data );
					setSettings( data );
					setStatus( ( prev ) => ( { ...prev, countingMethod: data.read_count_method } ) );
					setNotice( { status: 'success', message: __( 'Settings saved.', 'advanced-reading-progress-view-counter' ) } );
				} )
				.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
				.finally( () => setSaving( false ) );
		};
		const discard = () => {
			setSettings( saved );
			setNotice( null );
		};
		const copyShortcode = () => {
			const text = document.getElementById( 'arpvc-shortcode' );
			if ( text && navigator.clipboard ) {
				navigator.clipboard.writeText( text.textContent );
				setNotice( { status: 'success', message: __( 'Short code copied.', 'advanced-reading-progress-view-counter' ) } );
			}
		};
		const headers = { 'X-WP-Nonce': config.nonce || '' };
		const onExport = () => {
			setBusy( 'export' );
			apiFetch( { path: '/arpvc/v1/tools/export', headers } )
				.then( ( data ) => downloadFile( 'arpvc-settings.json', JSON.stringify( data, null, 2 ) ) )
				.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
				.finally( () => setBusy( '' ) );
		};
		const onImport = () => {
			const input = document.createElement( 'input' );
			input.type = 'file';
			input.accept = '.json,application/json';
			input.onchange = () => {
				const file = input.files && input.files[ 0 ];
				if ( ! file ) {
					return;
				}
				setBusy( 'import' );
				const reader = new FileReader();
				reader.onload = () => {
					apiFetch( { path: '/arpvc/v1/tools/import', method: 'POST', headers, data: { json: String( reader.result ) } } )
						.then( ( data ) => {
							setSaved( data );
							setSettings( data );
							setStatus( ( prev ) => ( { ...prev, countingMethod: data.read_count_method } ) );
							setNotice( { status: 'success', message: __( 'Settings imported and saved.', 'advanced-reading-progress-view-counter' ) } );
						} )
						.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
						.finally( () => setBusy( '' ) );
				};
				reader.onerror = () => {
					setNotice( { status: 'error', message: __( 'Could not read that file.', 'advanced-reading-progress-view-counter' ) } );
					setBusy( '' );
				};
				reader.readAsText( file );
			};
			input.click();
		};
		const onReset = () => {
			if ( ! window.confirm( __( 'Reset all settings to defaults?', 'advanced-reading-progress-view-counter' ) ) ) {
				return;
			}
			setBusy( 'reset' );
			apiFetch( { path: '/arpvc/v1/tools/reset', method: 'POST', headers } )
				.then( ( data ) => {
					setSaved( data );
					setSettings( data );
					setStatus( ( prev ) => ( { ...prev, countingMethod: data.read_count_method } ) );
					setNotice( { status: 'success', message: __( 'Settings reset to defaults.', 'advanced-reading-progress-view-counter' ) } );
				} )
				.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
				.finally( () => setBusy( '' ) );
		};
		const onResetCount = () => {
			const input = document.getElementById( 'arpvc-reset-post-id' );
			const id = input ? parseInt( input.value, 10 ) : 0;
			if ( id < 1 ) {
				setNotice( { status: 'error', message: __( 'Enter a valid post ID.', 'advanced-reading-progress-view-counter' ) } );
				return;
			}
			if ( ! window.confirm( __( 'Reset the view count for this post?', 'advanced-reading-progress-view-counter' ) ) ) {
				return;
			}
			setBusy( 'post' );
			apiFetch( { path: '/arpvc/v1/tools/reset-post-count', method: 'POST', headers, data: { post_id: id } } )
				.then( () => {
					if ( input ) {
						input.value = '';
					}
					setNotice( { status: 'success', message: __( 'Post view count reset.', 'advanced-reading-progress-view-counter' ) } );
				} )
				.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
				.finally( () => setBusy( '' ) );
		};
		const onReport = () => {
			setBusy( 'report' );
			apiFetch( { path: '/arpvc/v1/tools/report', headers } )
				.then( ( data ) => downloadFile( 'arpvc-support-report.json', JSON.stringify( data, null, 2 ) ) )
				.catch( ( err ) => setNotice( { status: 'error', message: err.message } ) )
				.finally( () => setBusy( '' ) );
		};

		if ( loading ) {
			return h( 'div', { className: 'arpvc-loading' }, h( Spinner ) );
		}

		const tabs = [
			{ key: 'welcome', label: __( 'Welcome', 'advanced-reading-progress-view-counter' ) },
			{ key: 'progress', label: __( 'Progress Indicator', 'advanced-reading-progress-view-counter' ) },
			{ key: 'counter', label: __( 'View Counter', 'advanced-reading-progress-view-counter' ) },
			{ key: 'tools', label: __( 'Tools', 'advanced-reading-progress-view-counter' ) }
		];

		return h( 'div', { className: 'arpvc-shell' },
			h( 'div', { className: 'arpvc-page-head' },
				h( 'div', { className: 'arpvc-page-head__inner' },
					h( 'div', { className: 'arpvc-head-row' },
						h( 'div', null,
							h( 'h1', null, __( 'Advanced Reading Progress & View Counter', 'advanced-reading-progress-view-counter' ), h( 'span', { className: 'arpvc-by' }, __( 'by Teckut', 'advanced-reading-progress-view-counter' ) ) ),
							h( 'p', { className: 'arpvc-subtitle' }, __( 'Set up the reading progress indicator and post view counter. See every change in the preview before saving.', 'advanced-reading-progress-view-counter' ) )
						),
						h( 'div', { className: 'arpvc-help-links' },
							h( 'a', { href: links.docs || '#', target: '_blank', rel: 'noopener noreferrer' }, __( 'Documentation', 'advanced-reading-progress-view-counter' ) ),
							h( 'a', { href: links.support || '#', target: '_blank', rel: 'noopener noreferrer' }, __( 'Support', 'advanced-reading-progress-view-counter' ) ),
							h( 'a', { href: links.pluginPage || '#', target: '_blank', rel: 'noopener noreferrer' }, __( 'WordPress.org', 'advanced-reading-progress-view-counter' ) )
						)
					),
					h( 'div', { className: 'arpvc-tabs', role: 'tablist' }, tabs.map( ( t ) =>
						h( 'button', {
							type: 'button',
							key: t.key,
							role: 'tab',
							'aria-selected': tab === t.key ? 'true' : 'false',
							className: 'arpvc-tab' + ( tab === t.key ? ' is-active' : '' ),
							onClick: () => go( t.key )
						}, h( Icon, { name: t.key } ), t.label )
					) )
				)
			),
			notice && h( 'div', {
				className: 'arpvc-notice arpvc-notice--' + ( 'error' === notice.status ? 'error' : 'success' ),
				role: 'error' === notice.status ? 'alert' : 'status'
			},
				h( 'span', { className: 'arpvc-notice__text' }, notice.message ),
				h( 'button', {
					type: 'button',
					className: 'arpvc-notice__close',
					'aria-label': __( 'Dismiss notice', 'advanced-reading-progress-view-counter' ),
					onClick: () => setNotice( null )
				}, '×' )
			),
			h( 'div', { className: 'arpvc-grid' },
				h( Preview, {
					settings,
					tab,
					scroll,
					setScroll,
					device,
					setDevice,
					activePreset,
					setPreset,
					badgePreset,
					setBadgePreset: applyBadgePreset,
					enableMissing,
					go
				} ),
				h( 'div', { className: 'arpvc-panels' },
					'welcome' === tab && h( WelcomePanel, { settings, go, enableCounter, dirty } ),
					'progress' === tab && h( ProgressPanel, { settings, set, postTypes: config.postTypes, resetTab } ),
					'counter' === tab && h( CounterPanel, { settings, set, copyShortcode, resetTab } ),
					'tools' === tab && h( ToolsPanel, { status, busy, onExport, onImport, onReset, onResetCount, onReport } )
				)
			),
			h( 'div', { className: 'arpvc-savebar' },
				h( 'div', { className: 'arpvc-savebar__inner' },
					h( 'span', { className: 'arpvc-save-status' + ( dirty ? ' is-dirty' : '' ) }, dirty ? __( 'You have unsaved changes', 'advanced-reading-progress-view-counter' ) : __( 'All changes saved', 'advanced-reading-progress-view-counter' ) ),
					h( 'div', { className: 'arpvc-save-actions' },
						dirty && h( Button, { variant: 'secondary', onClick: discard }, __( 'Discard changes', 'advanced-reading-progress-view-counter' ) ),
						h( Button, { variant: 'primary', onClick: save, isBusy: saving, disabled: saving }, __( 'Save settings', 'advanced-reading-progress-view-counter' ) )
					)
				)
			)
		);
	}

	const mount = document.getElementById( 'arpvc-admin-app' );
	if ( mount ) {
		render( h( App ), mount );
	}
}( window.wp ) );
