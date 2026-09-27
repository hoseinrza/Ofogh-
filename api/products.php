<?php
/**
 * فروشگاه مدرن افق - API اندپوینت محصولات
 * GET /api/products.php?category=audio&search=هدفون&sort=price-asc
 * این فایل نمونه کامل پاسخ JSON به متدهای فرانت‌اند است.
 */

header('Content-Type: application/json; charset=utf-8');

// پارامترهای ارسالی از فرانت‌اند
$category = isset($_GET['category']) ? $_GET['category'] : 'all';
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
$sort = isset($_GET['sort']) ? $_GET['sort'] : 'default';

// پاسخ اولیه تستی با ساختار استاندارد
$sampleProducts = [
    [
        'id' => 1,
        'name' => 'هدفون استودیویی مانیتورینگ افق مدل سایلنت Pro',
        'category' => 'audio',
        'categoryName' => 'هدفون و تجهیزات صوتی',
        'price' => 4850000,
        'oldPrice' => 5400000,
        'rating' => 4.8,
        'stock' => 12,
        'image' => '/assets/images/product_minimal_headphones_1790508999251.jpg'
    ],
    [
        'id' => 2,
        'name' => 'آباژور رومیزی سرامیکی دست‌ساز کورا با شید پلیسه',
        'category' => 'lighting',
        'categoryName' => 'روشنایی و آباژور',
        'price' => 2150000,
        'oldPrice' => null,
        'rating' => 4.9,
        'stock' => 7,
        'image' => '/assets/images/product_ceramic_lamp_1790509008980.jpg'
    ]
];

echo json_encode([
    'success' => true,
    'total' => count($sampleProducts),
    'data' => $sampleProducts
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
