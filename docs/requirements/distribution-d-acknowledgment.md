# Technical Publications Navigator — Distribution D access acknowledgment
Application-specific requirement approved for development; not a portfolio-wide requirement. Draft notice v1.0-demo is not approved operational language.
- Gate both viewer entry points and every technical-data API, including assets, CGM, search, publications and SI research. No client-only bypass.
- Acknowledge or decline explicitly. Record decision before releasing data; deny on audit failure. Record version, notice SHA-256, event UUID, server UTC, principal, environment, application and session correlation ID. Never log session bearer tokens.
- Use an opaque server-managed cookie, HttpOnly, SameSite=Strict, Secure behind HTTPS, short absolute lifetime. Refresh retains valid acknowledgment. Restart/expiry or notice change requires a fresh acknowledgment.
- Synthetic test mode explicitly enabled only for Sample with development marking; its identity is a synthetic local principal, never a verified ICAM user. Local audit file is test evidence only, not production audit storage.
- Production remains fail-closed until approved notice, trusted Databricks authenticated-session integration, authorization rules, protected Unity Catalog audit writer, retention and session lifecycle validation are implemented and approved. Do not mistake a proxy display identity for proven session binding.
- Preserve original document distribution markings, including existing application Distribution C attribution separately.
