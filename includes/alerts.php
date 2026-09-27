<?php
/**
 * فروشگاه مدرن افق - Alerts Component
 * نمایش پیام‌های سشن PHP (Flash Messages)
 */
if (session_status() === PHP_SESSION_NONE) {
    // در صورت نیاز به بررسی سشن
}

if (!empty($_SESSION['flash_success'])) {
    echo '<div class="alert alert-success">' . htmlspecialchars($_SESSION['flash_success']) . '<button type="button" class="alert-close" onclick="this.parentElement.remove()">✕</button></div>';
    unset($_SESSION['flash_success']);
}

if (!empty($_SESSION['flash_error'])) {
    echo '<div class="alert alert-danger">' . htmlspecialchars($_SESSION['flash_error']) . '<button type="button" class="alert-close" onclick="this.parentElement.remove()">✕</button></div>';
    unset($_SESSION['flash_error']);
}

if (!empty($_SESSION['flash_info'])) {
    echo '<div class="alert alert-info">' . htmlspecialchars($_SESSION['flash_info']) . '<button type="button" class="alert-close" onclick="this.parentElement.remove()">✕</button></div>';
    unset($_SESSION['flash_info']);
}
?>
