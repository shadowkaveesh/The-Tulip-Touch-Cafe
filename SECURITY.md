# Security notes

This project is a static front-end preview. It does not collect, transmit, or persist payment details, customer accounts, contact-form entries, or order history.

The `_headers` file supplies a restrictive Content Security Policy and standard browser hardening headers on hosts that support this format. Deploy behind HTTPS only.

Before enabling real ordering, add a server-side application that:

- creates payment sessions exclusively through a PCI-compliant provider such as Razorpay or Stripe;
- validates prices, item identifiers, quantities, delivery eligibility, and order state on the server;
- protects account and admin routes with rate limiting, MFA for administrators, CSRF protection, secure HttpOnly cookies, and server-side authorization checks;
- stores no card data, and encrypts any necessary personal data at rest;
- validates and encodes all user input, applies request-size limits, logs security events without secrets, and uses audited dependencies.

Do not place payment keys, database credentials, or admin tokens in browser code or static hosting environment variables exposed to the client.
