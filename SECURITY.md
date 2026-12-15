# Security Policy

## Supported Versions

| Version | Supported |
|---------|-----------|
| main    | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in Auru, please report it responsibly.

**Do not** open a public GitHub issue for security concerns. Instead, contact the maintainer directly.

When reporting, please include:

- A description of the vulnerability
- Steps to reproduce it
- The affected component(s) (frontend, backend, database, Docker setup)
- Any suggested fix or mitigation

## Important Security Notes

- **DOC_KEY** encrypts every stored document with AES-256-GCM. If `DOC_KEY` is lost or changed, existing documents cannot be decrypted. Back it up together with your database.
- The `.env` files contain secrets (`DATABASE_URL`, `JWT_SECRET`, `DOC_KEY`). Never commit them to version control. They are listed in `.gitignore`.
- The API and database ports (4000, 5432) must **not** be exposed publicly on AWS EC2. Only port 80 (frontend) should be open.
- Default demo credentials are OTP `1234` and password `1234`. Change these before any production use.

## Disclosure

We will acknowledge receipt of your report within 5 business days and provide a timeline for remediation.