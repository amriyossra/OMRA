<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie', '*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'http://localhost:8100',
        'http://localhost:8101',
        'http://localhost:8102',
        'http://localhost:4200',
        'http://127.0.0.1:8100',
        'http://127.0.0.1:8101',
        'https://localhost:8100',
        'https://localhost:8101',
        'capacitor://localhost',
        'ionic://localhost',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,  // ← IMPORTANT: mettre à true

];