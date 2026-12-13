use laravel::auth::RequestGuard;
use laravel::container::singleton;
use laravel::prelude::*;
use sha2::{Digest, Sha256};

use crate::models::{ApiToken, User};

/// The SHA-256 hash that the `api_tokens` table stores for a plain-text token.
pub fn token_hash(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

/// Resolves the user from an `Authorization: Bearer <token>` header.
#[singleton]
pub struct ApiTokens;

impl RequestGuard for ApiTokens {
    type User = User;

    async fn user(&self, request: &Request) -> laravel::Result<Option<User>> {
        let Some(token) = request.bearer_token() else {
            return Ok(None);
        };

        let record = ApiToken::query()
            .filter(ApiToken::token_hash.eq(token_hash(token)))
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
