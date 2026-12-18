# System Design Mastery

For GitHub Pages deployment and the Wandbox Java runner, see [DEPLOY.md](DEPLOY.md). The hosted runner sends code to Wandbox after authorization and requires no API key.

Install Node.js 18+ and run `node server.js` from this folder. Open http://localhost:3000. Set `PORT` to use another port. Study progress is saved in browser localStorage. Export it from Study Hub before clearing browser data.

Java execution requires Docker Desktop or Docker Engine with Linux containers. Pull the image with `docker pull eclipse-temurin:21-jdk-jammy`. The runner uses a read-only container, no network, a non-root user, resource limits and temporary storage. It refuses execution if Docker or the image is unavailable. Set `SDM_SANDBOX_IMAGE` to use another compatible JDK 21 image.

Run `node verify-app.cjs` with the server running for application and HTTP checks. Run `node verify.cjs` with JDK 21 installed for local reference checks. Run `node verify-sandbox.cjs` with Docker and the image available for isolated integration checks. Exit code 2 means the sandbox checks are blocked.

The capacity model is illustrative. Lecture metadata was checked, while regional playback and embedding availability can vary. See VERIFICATION.md for the evidence and remaining limitations.
