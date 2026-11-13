<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Additional fields excluded from validation old input
    |--------------------------------------------------------------------------
    |
    | PixelFix automatically excludes credentials and common sensitive fields
    | such as passwords, tokens, secrets, API keys, PINs and card verification
    | values. Add application-specific field names here. These exclusions are
    | applied recursively, including inside nested request arrays.
    |
    */

    'excluded_old_input' => [
        // 'national_identifier',
        // 'security_answer',
    ],

];
