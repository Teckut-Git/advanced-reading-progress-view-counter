=== Advanced Reading Progress & View Counter ===
Contributors: teckut
Tags: reading progress, progress bar, post views, view counter, reading indicator
Requires at least: 6.7
Tested up to: 7.1
Requires PHP: 7.4
WC tested up to: 11.3.1
WC requires at least: 6.5
Stable tag: 1.1.0
Donate link: https://teckut.com/
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Add beautiful reading progress bars and smart post view counters to improve engagement and user experience on your WordPress site.

== Description ==

Advanced Reading Progress & View Counter helps improve user engagement by showing visitors:

✔ How much content they have read
✔ Which posts are most popular
✔ A cleaner and more interactive reading experience

The plugin combines a customizable reading progress indicator with a lightweight post view counter that includes anti-refresh protection.

Perfect for:

* Blogs
* News websites
* Tutorial sites
* Documentation websites
* Magazine-style WordPress websites

= Why Use This Plugin? =

Many readers leave long articles before finishing them.

A reading progress bar encourages visitors to continue scrolling and improves content interaction. At the same time, the built-in view counter helps display content popularity and social proof.

This plugin is lightweight, easy to configure, and works without external tracking services.

= Reading Progress Features =

* Top or bottom reading progress bar
* Circular/radial progress indicator in any corner
* Fill, track, and optional gradient colors
* Custom bar thickness and sticky-header offset
* Measure the article only (100% before comments and footer)
* Optional custom article container selector
* Hide on small screens
* Color presets and a sticky live preview with Desktop/Mobile view
* Select supported post types
* Lightweight frontend assets

= Post View Counter Features =

* Cache-friendly counting (works with caching plugins and CDNs) or standard server-side counting
* Smart anti-refresh protection with a configurable cool-down period
* Visitor exclusions for bots, administrators, logged-in users, and specific IP addresses
* Custom prefix & suffix, badge colors, and font size
* Multiple display positions including manual shortcode placement
* Badge color presets
* Support for specific post IDs and hiding zero-view counts
* Export/import settings, single-post count reset, and a downloadable support report

= Easy Customization =

* Beginner-friendly settings with live preview before saving
* Clean WordPress admin UI
* No coding required
* Lightweight and performance-focused

= Support & Feedback =

* Feature requests and help: [WordPress.org support forum](https://wordpress.org/support/plugin/advanced-reading-progress-view-counter/)
* Technical bug reports: [GitHub Issues](https://github.com/Teckut-Git/advanced-reading-progress-view-counter/issues)
* Enjoying the plugin? [Leave a 5-star rating on WordPress.org](https://wordpress.org/support/plugin/advanced-reading-progress-view-counter/reviews/#new-post)

We follow the WordPress.org support forum most closely.

== Shortcodes ==

Display the counter anywhere manually:

`[arpvc_view_counter]`

Alias shortcode:

`[arpvc_read_count]`

Show views for a specific post:

`[arpvc_view_counter post_id="123"]`

Add custom text:

`[arpvc_view_counter prefix="Views:" suffix="Total"]`

Hide counter when views are zero:

`[arpvc_view_counter show_zero="0"]`

== Installation ==

1. Upload the plugin folder to `/wp-content/plugins/advanced-reading-progress-view-counter/`
2. Activate the plugin from the **Plugins** page in WordPress
3. Open **Reading Progress & Views** from the admin menu
4. Configure progress bar settings
5. Configure view counter settings
6. Save changes and start tracking engagement

== Screenshots ==

1. Reading progress bar displayed at the top of a blog post
2. Circular reading progress indicator example
3. Post view counter displayed on a single post
4. Reading Progress settings page
5. View Counter settings page

== Frequently Asked Questions ==

= How does the anti-refresh protection work? =

The plugin stores a temporary cooldown period per visitor and post.

Example:

If the lock window is set to `24 hours`, refreshing the same post multiple times within that period will not increase the view count.

= Can I disable the lock window? =

Yes.

Simply set the lock window value to `0`.

= Can I manually place the counter? =

Yes.

Set the counter position to `Shortcode Only` and place:

`[arpvc_view_counter]`

anywhere inside posts, pages, widgets, Elementor, Gutenberg blocks, or page builders.

= Does the plugin require external services? =

No.

Everything works directly inside WordPress without third-party APIs or tracking systems.

= Is the plugin lightweight? =

Yes.

The plugin is optimized for performance and loads only the required frontend assets.

== Development ==

Source code is available on GitHub:

https://github.com/Teckut-Git/advanced-reading-progress-view-counter

Production assets included in the plugin are generated using npm and Terser.

== Changelog ==

= 1.1.0 =

* Redesigned the settings screen with a clean WordPress-style layout, Welcome / Progress Indicator / View Counter / Tools tabs, and a sticky live preview with Desktop and Mobile views.
* Added progress color presets and badge color presets that never change your chosen position.
* Added article-only progress measurement, gradient fill, sticky-header offset, mobile hiding, and custom article container selector.
* Added cache-friendly view counting through REST so views are counted even when pages are served from a cache or CDN, alongside the standard server-side method.
* Added visitor exclusions for bots, administrators, logged-in users, and specific IP addresses, plus home, archive, and custom post type counting locations.
* Added settings export/import, reset, single-post view count reset, and a downloadable support report.
* Added hex and contrast validation, clear support links, and a request/rating section on the Welcome tab.

= 1.0.3 =

* Fixed a fatal error when view counter margin or padding settings contained fewer than four values.
* Fixed stale settings being used later in a request after an update.
* Improved view counting accuracy under concurrent requests and completed the anti-refresh lock before counting.
* Hardened the view-tracking cookie with an explicit SameSite attribute.
* Updated tested compatibility to WordPress 7.1 and WooCommerce 11.3.1.
* Added automated tests and CI checks to protect plugin stability.

= 1.0.2 =

* Added a WordPress Playground live preview demo with sample content.
* Added a preconfigured demo setup for the reading progress indicator and view counter.

= 1.0.1 =

* Improved WordPress.org plugin page content
* Enhanced plugin documentation and readability
* Improved shortcode explanations
* Updated compatibility for latest WordPress and WooCommerce versions
* UI and presentation improvements

= 1.0.0 =

* Initial release
* Reading progress indicator
* Circular progress display
* Post view counter
* Shortcode support
* Anti-refresh lock system

== Upgrade Notice ==

= 1.1.0 =
New beginner-friendly settings UI with live preview, cache-friendly view counting, and visitor exclusions. Existing settings are preserved.

= 1.0.3 =
Stability and compatibility update. Fixes a fatal error with short spacing values and improves view-count accuracy.

= 1.0.2 =
Added a WordPress Playground live preview demo with sample content and preconfigured plugin settings.

= 1.0.1 =
Improved plugin page readability, documentation, and latest compatibility updates.

= 1.0.0 =
Initial public release.
