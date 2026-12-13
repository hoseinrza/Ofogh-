use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

/// Kavenegar SMS panel settings.
#[derive(Debug, Clone, Section)]
pub struct Kavenegar {
    /// The API key from the Kavenegar console. Without it, codes are only logged.
    #[env("KAVENEGAR_API_KEY")]
    pub api_key: Option<String>,

    /// The sending line, such as 10004346.
    #[env("KAVENEGAR_SENDER", default = "")]
    pub sender: String,

    /// An approved Kavenegar verification template. Empty means a plain SMS.
    #[env("KAVENEGAR_TEMPLATE", default = "")]
    pub template: String,

    /// How long a login code stays valid, in seconds.
    #[env("OTP_TTL_SECONDS", default = 120)]
    pub ttl: i64,
}
