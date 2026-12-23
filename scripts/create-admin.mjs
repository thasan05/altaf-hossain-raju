// Create the first admin user: npm run admin:create
// Asks for a name, email and password. Reads DATABASE_URL from the environment or .env.local.
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import readline from "node:readline/promises";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set."); process.exit(1); }

const sql = neon(process.env.DATABASE_URL);
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const name = (await rl.question("Name: ")).trim();
const email = (await rl.question("Email: ")).trim().toLowerCase();
const password = await rl.question("Password (at least 12 characters): ");
rl.close();
if (!name || !email.includes("@") || password.length < 12) { console.error("Enter a name, an email, and a password of at least 12 characters."); process.exit(1); }

await sql.query(`CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, name TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'superadmin',
  created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW(), last_login_at TIMESTAMPTZ)`);
const rows = await sql.query(
  "INSERT INTO admin_users (id, email, name, password_hash) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING RETURNING id",
  [randomUUID(), email, name, await bcrypt.hash(password, 10)]);
console.log(rows.length ? "Admin user created. Sign in at /admin." : "That email already has an account. Use npm run admin:password to change its password.");
