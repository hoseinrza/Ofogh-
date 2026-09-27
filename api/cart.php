<?php
/**
 * فروشگاه مدرن افق - API اندپوینت سبد خرید
 * متد GET: دریافت سبد خرید از سشن
 * متد POST: افزودن یا تغییر تعداد کالاها در سشن
 */

session_start();
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['cart'])) {
    $_SESSION['cart'] = [];
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    echo json_encode([
        'success' => true,
        'data' => $_SESSION['cart']
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = isset($input['action']) ? $input['action'] : 'add';
    $productId = isset($input['productId']) ? (int)$input['productId'] : 0;
    $quantity = isset($input['quantity']) ? (int)$input['quantity'] : 1;

    if ($action === 'add') {
        $found = false;
        foreach ($_SESSION['cart'] as &$item) {
            if ($item['id'] === $productId) {
                $item['quantity'] += $quantity;
                $found = true;
                break;
            }
        }
        if (!$found) {
            $_SESSION['cart'][] = ['id' => $productId, 'quantity' => $quantity];
        }
    } elseif ($action === 'update') {
        if ($quantity <= 0) {
            $_SESSION['cart'] = array_filter($_SESSION['cart'], fn($i) => $i['id'] !== $productId);
        } else {
            foreach ($_SESSION['cart'] as &$item) {
                if ($item['id'] === $productId) {
                    $item['quantity'] = $quantity;
                    break;
                }
            }
        }
    }

    echo json_encode([
        'success' => true,
        'message' => 'سبد خرید به‌روزرسانی شد',
        'data' => array_values($_SESSION['cart'])
    ], JSON_UNESCAPED_UNICODE);
    exit;
}
