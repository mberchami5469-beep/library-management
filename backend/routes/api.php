
<?php

use Illuminate\Support\Facades\Route;

Route::get('/bonjour', function () {
    return response()->json([
        'message' => 'Bonjour depuis notre API Laravel'
    ]);
});

require __DIR__ . '/api/livres.php';
