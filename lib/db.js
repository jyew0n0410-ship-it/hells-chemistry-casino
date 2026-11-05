
import { sql } from "@vercel/postgres";
import crypto from "crypto";
let initialized = false;
export async function ensureSchema() {
  if (initialized) return;
  await sql`CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, token TEXT NOT NULL UNIQUE, alias TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS scores (player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, game INT NOT NULL CHECK (game BETWEEN 1 AND 4), score INT NOT NULL CHECK (score BETWEEN 0 AND 2), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_by TEXT NOT NULL, PRIMARY KEY (player_id, game))`;
  await sql`CREATE TABLE IF NOT EXISTS rewards (player_id TEXT PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE, status TEXT NOT NULL DEFAULT 'pending', updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_by TEXT NOT NULL)`;
  await sql`CREATE TABLE IF NOT EXISTS audit_log (id BIGSERIAL PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, player_id TEXT, detail JSONB NOT NULL DEFAULT '{}'::jsonb, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  initialized = true;
}
export function makeToken(){return crypto.randomBytes(18).toString("base64url");}
export function grade(total){if(total<=2)return "견습생";if(total<=5)return "선임 연구원";return "실험실 구원자";}
export async function log(actor,action,playerId,detail={}){await sql`INSERT INTO audit_log (actor,action,player_id,detail) VALUES (${actor},${action},${playerId},${JSON.stringify(detail)})`;}
