import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { hashPassword } from "./auth.js";

// Repository layer with two adapters:
// 1) Local JSON file (data/db.json, gitignored) for development.
// 2) Private Vercel Blob JSON document when BLOB_READ_WRITE_TOKEN is set.
//    Private only: the DB holds password hashes, so it must never sit
//    behind a public URL. Schema maps cleanly to MongoDB/MySQL later.

const BLOB_NAME = "quotecraft-db.json";
let queue = Promise.resolve();
export const id = (prefix = "id") => `${prefix}_${crypto.randomBytes(8).toString("hex")}`;

function seed() {
  const now = new Date().toISOString();
  return {
    version: 1,
    users: [{
      id: "demo-user", name: "Demo Freelancer", email: "demo@quotecraft.demo",
      passwordHash: hashPassword("Demo1234!"), plan: "pro", demo: true,
      paddleCustomerId: null, paddleSubscriptionId: null, planExpiresAt: null,
      resetTokenHash: null, resetExpiresAt: null, createdAt: now,
    }],
    quotes: [{
      id: "demo-cloud-quote", userId: "demo-user",
      quote: {
        id: "demo-cloud-quote", quoteNumber: "QC-DEMO-001", status: "Sent",
        businessName: "Demo Studio", businessEmail: "demo@quotecraft.demo", businessPhone: "", businessLogo: "",
        clientName: "Bright Dental Clinic", projectTitle: "Website redesign & online booking",
        currency: "USD", issueDate: now.slice(0, 10), validUntil: "", paymentTerms: "50% advance to book the project, balance on launch",
        notes: "Seeded demo quote so the dashboard is not empty.", discountPercent: 10, taxPercent: 0, advancePercent: 50,
        items: [{ id: "demo-item-1", service: "Website design", description: "Homepage + 5 inner pages", quantity: 1, rate: 800 }],
      },
      createdAt: now, updatedAt: now,
    }],
    messages: [], paymentEvents: [], emailLog: [],
  };
}

async function localPath() {
  const dir = path.join(process.cwd(), "data");
  try { await fs.mkdir(dir, { recursive: true }); return path.join(dir, "db.json"); }
  catch { return path.join(os.tmpdir(), "quotecraft-db.json"); }
}
async function loadLocal() {
  const file = await localPath();
  try {
    const db = JSON.parse(await fs.readFile(file, "utf8"));
    if (!db.users) throw new Error("bad db");
    return db;
  } catch { const db = seed(); await saveLocal(db); return db; }
}
async function saveLocal(db) {
  const file = await localPath();
  await fs.writeFile(`${file}.tmp`, JSON.stringify(db, null, 2));
  await fs.rename(`${file}.tmp`, file);
}
async function loadBlob() {
  const { get } = await import("@vercel/blob");
  try {
    const result = await get(BLOB_NAME, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    return JSON.parse(await new Response(result.stream).text());
  } catch { return null; }
}
async function saveBlob(db) {
  const { put } = await import("@vercel/blob");
  await put(BLOB_NAME, JSON.stringify(db), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
}
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function ensureShape(db) {
  db.users ||= []; db.quotes ||= []; db.messages ||= []; db.paymentEvents ||= []; db.emailLog ||= [];
  return db;
}
export async function loadDb() {
  if (!useBlob()) return ensureShape(await loadLocal());
  const db = await loadBlob();
  if (db?.users) return ensureShape(db);
  const fresh = seed(); await saveBlob(fresh); return fresh;
}
async function saveDb(db) {
  db.version = (db.version || 0) + 1;
  if (useBlob()) await saveBlob(db); else await saveLocal(db);
}
// Serialised read-modify-write; for Blob, re-check version and retry once.
export function mutate(fn) {
  const run = async () => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const db = await loadDb();
      const version = db.version;
      const result = await fn(db);
      if (useBlob() && attempt === 0) {
        const current = await loadBlob();
        if (current && current.version !== version) continue;
      }
      await saveDb(db);
      return result;
    }
    throw new Error("Database busy, please retry.");
  };
  queue = queue.then(run, run);
  return queue;
}
export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, resetTokenHash, resetExpiresAt, ...rest } = user;
  return rest;
}
export function isPlatformAdmin(user, env = process.env) {
  const email = String(env.PLATFORM_ADMIN_EMAIL || "").trim().toLowerCase();
  return Boolean(email && user?.email && user.email.toLowerCase() === email);
}
