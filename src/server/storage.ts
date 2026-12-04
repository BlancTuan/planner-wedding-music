import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { AppError } from "@/server/errors";
import { getEnv } from "@/server/env";
import { withUniqueSuffix } from "@/server/storage/naming";
import { r2Delete, r2Exists, r2Get, r2Put } from "@/server/storage/r2";

const REMOTE_PREFIXES = ["source-audio/", "exports/", "waveforms/", "packages/"];

function isRemote(key: string): boolean {
  return getEnv().storageDriver === "r2" && REMOTE_PREFIXES.some((prefix) => key.startsWith(prefix));
}

function isMissingFile(error: unknown): boolean {
  return (error as { code?: string }).code === "ENOENT";
}

export function storageRoot(): string {
  return path.resolve(process.cwd(), getEnv().storageRoot);
}

export function safePath(key: string): string {
  if (!key || key.includes("..") || path.isAbsolute(key)) {
    throw new AppError(400, "BAD_KEY", "Khoá tệp không hợp lệ.");
  }
  const root = storageRoot();
  const full = path.resolve(root, key);
  if (!full.startsWith(`${root}${path.sep}`)) {
    throw new AppError(400, "BAD_KEY", "Khoá tệp không hợp lệ.");
  }
  return full;
}

export async function writeStorage(key: string, data: Buffer): Promise<void> {
  const full = safePath(key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
  if (isRemote(key)) await r2Put(key, data);
}

export async function readStorage(key: string): Promise<Buffer> {
  const full = safePath(key);
  try {
    return await readFile(full);
  } catch (error) {
    if (!isMissingFile(error) || !isRemote(key)) throw error;
    const remote = await r2Get(key);
    if (!remote) throw error;
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, remote);
    return remote;
  }
}

export async function ensureLocal(key: string): Promise<string> {
  const full = safePath(key);
  if (!isRemote(key)) return full;
  const local = await stat(full).catch(() => null);
  if (local && local.size > 0) return full;
  await readStorage(key);
  return full;
}

export async function publishStorage(key: string): Promise<void> {
  if (!isRemote(key)) return;
  await r2Put(key, await readFile(safePath(key)));
}

export async function removeStorage(key: string): Promise<void> {
  await rm(safePath(key), { force: true });
  if (isRemote(key)) await r2Delete(key);
}

const TEMP_SESSION_DIR = /^temporary-audio\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function removeTemporarySessionDir(sessionId: string): Promise<void> {
  const key = `temporary-audio/${sessionId}`;
  if (!TEMP_SESSION_DIR.test(key)) throw new AppError(400, "BAD_KEY", "Khoá tệp không hợp lệ.");
  await rm(safePath(key), { recursive: true, force: true });
}

export function newKey(folder: string, extension: string): string {
  return `${folder}/${randomUUID()}${extension}`;
}

async function reserveKey(key: string): Promise<boolean> {
  const full = safePath(key);
  await mkdir(path.dirname(full), { recursive: true });
  try {
    await writeFile(full, "", { flag: "wx" });
  } catch (error) {
    if ((error as { code?: string }).code === "EEXIST") return false;
    throw error;
  }
  if (!isRemote(key)) return true;
  let taken: boolean;
  try {
    taken = await r2Exists(key);
  } catch (error) {
    await rm(full, { force: true });
    throw error;
  }
  if (taken) await rm(full, { force: true });
  return !taken;
}

export async function newNamedKey(folder: string, fileName: string): Promise<string> {
  let name = fileName;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const key = `${folder}/${name}`;
    if (await reserveKey(key)) return key;
    name = withUniqueSuffix(fileName, randomUUID().slice(0, 8));
  }
  throw new AppError(500, "KEY_UNAVAILABLE", "Không tạo được tên tệp lưu trữ.");
}
