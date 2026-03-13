# Mission: Migrate JSON Compare to Next.js with Docker

This project is currently a Python/Flask application. We will migrate it to a Next.js application provided in `jsc.zip`. Since Node.js is not installed on the host, we will use Docker to build and run the application. We will also maintain a Python virtual environment as per project guidelines.

## Proposed Changes

### Environment Setup
- Ensure `venv` is active and `requirements.txt` is updated.

### Migration
- [NEW] Move all contents from `nextjs-temp` to the root directory.
- [DELETE] Remove or archive old Python files: `main.py`, `static/`, `requirements.txt`.

### Dockerization
- [NEW] `Dockerfile`: A multi-stage Dockerfile to build and serve the Next.js application.
- [NEW] `docker-compose.yml`: To manage the containerized application.

## Verification Plan

### Automated Tests
- Run `docker-compose build` to ensure the build environment is correctly configured.

### Manual Verification
- Run `docker-compose up`.
- Open a browser at `http://localhost:3000`.
- Verify the JSON comparison functionality by uploading or pasting two JSON snippets.
