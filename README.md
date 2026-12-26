# Advanced Reading Progress & View Counter

A lightweight WordPress plugin that shows a reading progress indicator and counts post views — with a friendly settings screen, live preview, and cache-friendly counting.

## Features

- **Reading progress indicator**: bar (top or bottom) or circular indicator in any corner
- **Colors and style**: fill, track, optional gradient, thickness, sticky-header offset, color presets
- **Article-only measurement**: reach 100% at the end of the article, before comments and footer
- **Live preview**: sticky preview with Desktop/Mobile toggle, scroll slider, and hex/contrast warnings
- **View counter**: cache-friendly (REST) or standard (server-side) counting with a configurable cool-down
- **Visitor exclusions**: bots, administrators, logged-in users, and specific IP addresses
- **Badge customization**: prefix, suffix, badge colors, font size, position, and badge color presets
- **Tools**: export/import settings, reset settings, reset a single post's count, support report
- **Privacy-friendly**: everything is stored on your own WordPress site; no external tracking

## Installation

### From WordPress.org
1. Go to **Plugins → Add New**
2. Search for "Advanced Reading Progress & View Counter"
3. Click **Install Now** → **Activate**

### Manual Installation
1. Download the latest release
2. Upload `advanced-reading-progress-view-counter` folder to `/wp-content/plugins/`
3. Activate via **Plugins** → **Installed Plugins**

## Requirements

- WordPress 6.7+
- PHP 7.4+
- WooCommerce 6.5+ (for WC compatibility features)

## Configuration

Open **Reading Progress & Views** in the WordPress admin menu. The screen has four tabs:

- **Welcome**: current status, getting started, support channels, and rating link
- **Progress Indicator**: enable/disable, bar or circular style, colors, thickness, position, article-only tracking, and advanced display rules
- **View Counter**: enable/disable, counting method, cool-down, badge placement and colors, where to count, visitor exclusions, and manual placement
- **Tools**: settings export/import/reset, single-post count reset, and status report

Settings are applied when you click **Save settings**.

## Shortcodes

Display the view counter manually (choose "Only where I place it" as the badge position, or use it in any post, page, or widget):

```
[arpvc_view_counter]
```

Supported parameters:

```
[arpvc_view_counter post_id="123" prefix="Views:" suffix="total" show_zero="0"]
```

Alias: `[arpvc_read_count]`

## REST API

- `GET /wp-json/arpvc/v1/settings` and `POST /wp-json/arpvc/v1/settings` — read/update settings (requires `manage_options`); the legacy `/prb/v1/settings` route remains available
- `POST /wp-json/arpvc/v1/views` — public cache-friendly view report (`post_id`)
- `GET /wp-json/arpvc/v1/tools/export`, `POST /wp-json/arpvc/v1/tools/import`, `/tools/reset`, `/tools/reset-post-count`, `GET /tools/report` — admin tools

## Development

### Setup
```bash
# Clone repository
git clone https://github.com/Teckut-Git/advanced-reading-progress-view-counter.git

# Install PHP test/lint dependencies
composer install

# Install Node build dependency
npm ci

# Build and verify the shipped assets
npm run build

# Run tests
composer run test

# Lint and static analysis
composer run lint
composer run phpstan
```

> `src/` holds the readable source files. `npm run build` compiles them with Terser and copies CSS into `build/`, which is the canonical WP.org-shipped asset directory. Commit both `src/` and `build/` when changing UI or frontend behaviour.

### Project Structure
```
├── advanced-reading-progress-view-counter.php  # Main plugin file
├── readme.txt                                   # WordPress.org readme
├── composer.json                                # PHP dependencies and scripts
├── package.json                                 # Build script
├── build/                                       # Shipped assets (canonical)
│   ├── css/
│   └── js/
├── src/                                         # Readable source for build/
│   ├── css/
│   └── js/
├── scripts/verify-assets.js                     # Builds and verifies shipped assets
├── languages/                                   # Translation files
├── .github/
│   ├── workflows/                               # GitHub Actions CI/CD
│   ├── ISSUE_TEMPLATE/                          # Issue templates
│   └── PULL_REQUEST_TEMPLATE.md                 # PR template
└── tests/                                       # PHPUnit tests + WP stubs
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Changelog

See [readme.txt](readme.txt) for the full changelog.

## Support

- [WordPress.org Support Forum](https://wordpress.org/support/plugin/advanced-reading-progress-view-counter/) (most active — feature requests and help)
- [GitHub Issues](https://github.com/Teckut-Git/advanced-reading-progress-view-counter/issues) (technical bug reports)
- [Rate the plugin on WordPress.org](https://wordpress.org/support/plugin/advanced-reading-progress-view-counter/reviews/#new-post)

## License

GPL-2.0-or-later © [Teckut](https://github.com/Teckut-Git)
