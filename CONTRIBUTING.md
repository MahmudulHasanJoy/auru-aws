# Contributing to Auru

Thank you for wanting to contribute to Auru! This guide explains how to get started.

## How to contribute

1. **Open an issue first.** Describe the bug you found or the feature you'd like to add. Discuss it with the maintainers before writing code.
2. **Create a branch** from `main` named after your work (e.g. `fix/login-validation`, `feature/document-types-list`).
3. **Make your changes.** Do not modify existing UI behavior or break API contracts. Do not change anything that affects the AWS connection or Docker Compose deployment.
4. **Test locally.** Run the backend and frontend as described in [README.md](./README.md#quick-start---run-locally) and verify your changes work.
5. **Open a pull request.** Reference the issue it resolves. A maintainer will review and merge it.

## Code style

- Follow the existing file layout and naming conventions.
- Keep frontend changes inside `frontend/` and backend changes inside `backend/`.
- Do not touch `docker-compose.yml` environment variables or port mappings unless you are updating deployment documentation.
- Do not change UI colors, layouts, or component behavior.

## What not to change

- Authentication flow (JWT, OTP mock `1234`, face check "Verified")
- AES-256-GCM document encryption (`DOC_KEY`)
- AWS EC2 Docker Compose setup (`docker-compose.yml`, `backend/Dockerfile`, `frontend/Dockerfile`)
- Public API contracts (`/api/health`, `/api/public/catalog`, `/api/auth/*`, `/api/requests/*`, `/api/authority/*`, `/api/admin/*`)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.