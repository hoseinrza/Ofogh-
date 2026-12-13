mod handle_inertia_requests;

use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::User;

pub use handle_inertia_requests::HandleInertiaRequests;

#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}

/// Lets only administrators through. Run it after `Authenticate::via`.
#[middleware]
pub async fn ensure_admin(
    auth: Auth<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    let allowed = auth
        .user()
        .await?
        .is_some_and(|user| user.is_admin());

    if !allowed {
        return Err(laravel::abort!(
            403,
            "این بخش فقط برای مدیر فروشگاه است."
        ));
    }

    Ok(next.run(request).await)
}
