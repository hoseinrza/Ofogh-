<?php
/**
 * فروشگاه مدرن افق - Breadcrumbs Component
 * $breadcrumbs = [['title' => 'خانه', 'url' => '/index.php'], ['title' => 'محصولات', 'url' => '/products.php']];
 */
if (isset($breadcrumbs) && is_array($breadcrumbs)):
?>
<nav class="breadcrumbs" aria-label="مسیر راهنما">
  <?php foreach ($breadcrumbs as $index => $item): ?>
    <?php if ($index > 0): ?>
      <span class="breadcrumb-separator">/</span>
    <?php endif; ?>

    <div class="breadcrumb-item">
      <?php if (!empty($item['url']) && $index < count($breadcrumbs) - 1): ?>
        <a href="<?php echo htmlspecialchars($item['url']); ?>"><?php echo htmlspecialchars($item['title']); ?></a>
      <?php else: ?>
        <span style="color:var(--color-text-main); font-weight:600;"><?php echo htmlspecialchars($item['title']); ?></span>
      <?php endif; ?>
    </div>
  <?php endforeach; ?>
</nav>
<?php endif; ?>
