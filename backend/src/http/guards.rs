use laravel::auth::RequestGuard;
use laravel::container::singleton;
use laravel::prelude::*;
use sha2::{Digest, Sha256};

use crate::models::{ApiToken, User};

/// The SHA-256 hash that the `api_tokens` table stores for a plain-text token.
pub fn token_hash(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

/// The httpOnly session cookie that carries the bearer token in the browser.
pub const SESSION_COOKIE: &str = "ps_session";

/// Resolves the user from an `Authorization: Bearer <token>` header or the session cookie.
#[singleton]
pub struct ApiTokens;

impl RequestGuard for ApiTokens {
    type User = User;

    async fn user(&self, request: &Request) -> laravel::Result<Option<User>> {
        let token = match request.bearer_token() {
            Some(token) => token.to_string(),
            None => request.cookie(SESSION_COOKIE).unwrap_or_default(),
        };

        if token.is_empty() {
            return Ok(None);
        }

        let record = ApiToken::query()
            .filter(ApiToken::token_hash.eq(token_hash(&token)))
            .get()
            .await?
            .into_iter()
            .next();

        match record {
            Some(record) => User::find(record.user_id).await,
            None => Ok(None),
        }
    }
}
