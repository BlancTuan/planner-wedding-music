import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const objects = new Map<string, Buffer>();

vi.mock("@/server/storage/r2", () => ({
  r2Put: vi.fn(async (key: string, data: Buffer) => {
    objects.set(key, data);
  }),
  r2Get: vi.fn(async (key: string) => objects.get(key) ?? null),
  r2Exists: vi.fn(async (key: string) => objects.has(key)),
  r2Delete: vi.fn(async (key: string) => {
    objects.delete(key);
  }),
}));

import { ensureLocal, newNamedKey, publishStorage, readStorage, removeStorage, writeStorage } from "@/server/storage";

let root: string;
const saved = { driver: process.env.STORAGE_DRIVER, root: process.env.STORAGE_ROOT };

beforeAll(() => {
  root = mkdtempSync(path.join(tmpdir(), "wmp-r2-"));
  process.env.STORAGE_DRIVER = "r2";
  process.env.STORAGE_ROOT = root;
});

afterAll(() => {
  rmSync(root, { recursive: true, force: true });
  if (saved.driver === undefined) delete process.env.STORAGE_DRIVER;
  else process.env.STORAGE_DRIVER = saved.driver;
  if (saved.root === undefined) delete process.env.STORAGE_ROOT;
  else process.env.STORAGE_ROOT = saved.root;
});

beforeEach(() => objects.clear());

describe("R2 storage driver", () => {
  it("mirrors writes and deletes with the same key", async () => {
    await writeStorage("source-audio/a_b.mp3", Buffer.from("x"));
    expect(objects.has("source-audio/a_b.mp3")).toBe(true);
    await removeStorage("source-audio/a_b.mp3");
    expect(objects.size).toBe(0);
  });

  it("keeps temporary files out of R2", async () => {
    await writeStorage("temporary/abc.bin", Buffer.from("x"));
    expect(objects.size).toBe(0);
  });

  it("restores a missing local file from R2", async () => {
    await writeStorage("exports/a_b.mp3", Buffer.from("hello"));
    rmSync(path.join(root, "exports"), { recursive: true });
    expect((await readStorage("exports/a_b.mp3")).toString()).toBe("hello");
    rmSync(path.join(root, "exports"), { recursive: true });
    expect(await ensureLocal("exports/a_b.mp3")).toBe(path.join(root, "exports/a_b.mp3"));
  });

  it("uploads a locally rendered file with publishStorage", async () => {
    await writeStorage("exports/c_d.mp3", Buffer.from("v1"));
    objects.clear();
    await publishStorage("exports/c_d.mp3");
    expect(objects.get("exports/c_d.mp3")?.toString()).toBe("v1");
  });

  it("adds a unique suffix when the name exists only in R2", async () => {
    objects.set("source-audio/u_song.mp3", Buffer.from("remote"));
    const key = await newNamedKey("source-audio", "u_song.mp3");
    expect(key).toMatch(/^source-audio\/u_song-[0-9a-f]{8}\.mp3$/);
  });
});
