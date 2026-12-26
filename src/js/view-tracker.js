/**
 * ARPVC Frontend — cache-friendly view reporting.
 *
 * Posts the current post ID to the public REST endpoint so page caches and
 * CDNs cannot prevent a view from being counted.
 */
( function () {
	'use strict';

	var config = window.ARPVC_VIEW || {};
	var postId = parseInt( config.postId, 10 ) || 0;

	if ( ! config.endpoint || postId < 1 || typeof window.fetch !== 'function' ) {
		return;
	}

	function reportView() {
		window.fetch( config.endpoint, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			credentials: 'same-origin',
			keepalive: true,
			body: JSON.stringify( { post_id: postId } )
		} ).catch( function () {
			// Counting is best-effort; never disrupt the reading experience.
		} );
	}

	if ( 'complete' === document.readyState || 'interactive' === document.readyState ) {
		reportView();
	} else {
		document.addEventListener( 'DOMContentLoaded', reportView );
	}
}() );
