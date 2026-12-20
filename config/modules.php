<?php

return [
    // Version used by module compatibility checks in a framework source checkout.
    // Installed applications use Composer's installed package metadata when available.
    'framework_version' => null,

    // Local module workspace directories. Composer-installed packages are
    // discovered automatically under vendor/ when they contain the manifest.
    'paths' => [
        'modules',
    ],

    // Override when Composer uses a non-standard vendor-dir.
    'vendor_path' => 'vendor',

    // Modules can also be enabled with: php pixel module:enable vendor/package
    'enabled' => [
    ],

    // Persisted activation and install-lifecycle state are maintained separately.
    'state_path' => 'storage/cache/modules.php',
    'lifecycle_state_path' => 'storage/cache/modules/lifecycle.php',

    // Public directory and inventory used by module:assets:publish/unpublish.
    'asset_path' => 'public/vendor',
    'asset_manifest_path' => 'storage/cache/modules/assets',

    // Stable PixelFix/host contracts available through ModuleContext::shared().
    // Add host-owned interfaces here as: App\\Contracts\\Directory::class => App\\Services\\Directory::class.
    'shared_services' => [],

    // Per-module defaults are loaded from each enabled package's resources.config.
    // Application overrides belong under the matching alias in this array.
    'settings' => [],
];
