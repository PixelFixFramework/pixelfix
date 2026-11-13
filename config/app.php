<?php

return [

    'name' => env(
        'APP_NAME',
        'PixelFix'
    ),

    'env' => env(
        'APP_ENV',
        'production'
    ),

    'debug' => env(
        'APP_DEBUG',
        false
    ),

    'url' => env(
        'APP_URL',
        'http://localhost'
    ),

    'https' => filter_var(
        env(
            'APP_HTTPS',
            str_starts_with(
                strtolower((string) env('APP_URL', 'http://localhost')),
                'https://'
            )
        ),
        FILTER_VALIDATE_BOOL
    ),

    'base_path' => env(
        'APP_BASE_PATH',
        '/'
    ),

    'timezone' => env(
        'TIMEZONE',
        'UTC'
    ),

];
