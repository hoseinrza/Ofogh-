use laravel::db::Transaction;

/// Rebuilds the users table so the email column is optional (nullable).
pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.query(
        "CREATE TABLE `users_new` (`id` integer primary key autoincrement not null, `name` varchar not null, `email` varchar null, `phone` varchar null, `role` varchar not null default 'customer', `email_verified_at` datetime null, `password` varchar not null, `remember_token` varchar null, `created_at` datetime null, `updated_at` datetime null)",
    )
    .unprepared()
    .await?;

    tx.query(
        "INSERT INTO `users_new` (`id`, `name`, `email`, `phone`, `role`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) SELECT `id`, `name`, CASE WHEN `email` LIKE '%@phone.ofogh.ir' OR `email` LIKE '%@phone.pspasha.ir' THEN NULL ELSE NULLIF(`email`, '') END, `phone`, `role`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at` FROM `users`",
    )
    .unprepared()
    .await?;

    tx.query("DROP TABLE `users`").unprepared().await?;
    tx.query("ALTER TABLE `users_new` RENAME TO `users`").unprepared().await?;
    tx.query("CREATE UNIQUE INDEX `users_email_unique` on `users` (`email`)")
        .unprepared()
        .await?;

    Ok(())
}
