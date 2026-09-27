<?php
/**
 * فروشگاه مدرن افق - Header Template
 * این فایل بخش بالای سند HTML و برچسب‌های متای لازم را بارگذاری می‌کند.
 */
if (!isset($pageTitle)) {
    $pageTitle = 'فروشگاه مدرن افق | دیزاین و ملزومات مدرن';
}
if (!isset($metaDescription)) {
    $metaDescription = 'فروشگاه اینترنتی افق؛ ارائه‌دهنده ملزومات ارگونومیک، نورپردازی تخصصی و لایف‌استایل مینیمال.';
}
?>
<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?php echo htmlspecialchars($pageTitle); ?></title>
  <meta name="description" content="<?php echo htmlspecialchars($metaDescription); ?>">

  <!-- استایل‌های بهینه‌سازی‌شده فرانت‌اند -->
  <link rel="stylesheet" href="/assets/css/reset.css">
  <link rel="stylesheet" href="/assets/css/variables.css">
  <link rel="stylesheet" href="/assets/css/base.css">
  <link rel="stylesheet" href="/assets/css/layout.css">
  <link rel="stylesheet" href="/assets/css/components.css">
  <link rel="stylesheet" href="/assets/css/forms.css">
  <link rel="stylesheet" href="/assets/css/utilities.css">
  <link rel="stylesheet" href="/assets/css/responsive.css">
  <link rel="stylesheet" href="/assets/css/pages.css">
</head>
<body class="has-bottom-nav">
