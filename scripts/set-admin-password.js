// scripts/set-admin-password.js
// Change an existing admin user's password: node scripts/set-admin-password.js
const { neon } = require("@neondatabase/serverless");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
const readline = require("readline/promises");

const MIN_PASSWORD_LENGTH = 12;

const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");
  const sql = neon(process.env.DATABASE_URL);

  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (question) => {
    process.stdout.write(question);
    return (await lines.next()).value ?? "";
  };
  const email = (await ask("Admin email: ")).trim().toLowerCase();
  const password = await ask(`New password (at least ${MIN_PASSWORD_LENGTH} characters): `);
  rl.close();

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  }

  await sql.query("ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS sessions_from TIMESTAMPTZ");
  const updated = await sql.query(
    "UPDATE admin_users SET password_hash = $1, sessions_from = NOW(), updated_at = NOW() WHERE LOWER(email) = $2 RETURNING id",
    [await bcrypt.hash(password, 10), email]
  );
  if (updated.length === 0) throw new Error("No admin user has that email.");
  console.log("Password updated. Existing sessions are signed out.");
}

main().catch((err) => {
  console.error("ERROR:", err.message);
  process.exit(1);
});
