import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Run from the repository root regardless of the caller's working directory.
const root = fileURLToPath(new URL("../../", import.meta.url));
const env = {
  ...process.env,
  NODE_ENV: "production",
  BASE_PATH: "/",
  // Vite requires a valid port even when only building static files. This is
  // build-time only; the Express process uses Render's runtime PORT.
  PORT: "10000",
};

for (const args of [
  ["run", "typecheck:libs"],
  ["--filter", "@workspace/api-server", "run", "typecheck"],
  ["--filter", "@workspace/llama", "run", "typecheck"],
  ["--filter", "@workspace/llama", "run", "build"],
  ["--filter", "@workspace/api-server", "run", "build"],
]) {
  const result = spawnSync("pnpm", args, { cwd: root, env, stdio: "inherit" });
  if (result.error) {
    // Do not dump environment variables or other process configuration.
    process.stderr.write("Unable to run pnpm. Install the version specified in package.json.\n");
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}
