import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { deleteAccount, openSession, type SessionUser } from "@/server/auth";
import { one, query } from "@/server/db";
import { createUpload, drainUserExports, exportDownload, queueExport, saveRevision } from "@/server/media/assets";
import { safePath } from "@/server/storage";

let member: SessionUser;
let admin: SessionUser;
let wav: Buffer;
const adminSubject = `naming-admin-${randomUUID()}`;
const previousAdmins = process.env.ADMIN_GOOGLE_SUBS;
const tag = randomUUID().slice(0, 6);

async function upload(user: SessionUser, filename: string) {
  const job = (await createUpload({
    userId: user.id,
    filename,
    bytes: wav,
    idempotencyKey: randomUUID(),
  })) as { assetId: string | null; state: string };
  expect(job.state).toBe("READY");
  const row = await one<{ storageKey: string }>(
    `SELECT storage_key AS "storageKey" FROM audio_assets WHERE id = $1`,
    [job.assetId],
  );
  return { assetId: String(job.assetId), key: String(row?.storageKey) };
}

beforeAll(async () => {
  process.env.ADMIN_GOOGLE_SUBS = [previousAdmins, adminSubject].filter(Boolean).join(",");
  member = (await openSession({ subject: `naming-member-${randomUUID()}`, displayName: `Tuấn Phan ${tag}` })).user;
  admin = (await openSession({ subject: adminSubject, displayName: `Quản Trị ${tag}` })).user;
  const dir = mkdtempSync(path.join(tmpdir(), "wmp-naming-"));
  const file = path.join(dir, "tone.wav");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=3", "-ac", "1", file]);
  wav = readFileSync(file);
});

afterAll(async () => {
  await deleteAccount(member, true, member.version);
  await deleteAccount(admin, true, admin.version);
  if (previousAdmins === undefined) delete process.env.ADMIN_GOOGLE_SUBS;
  else process.env.ADMIN_GOOGLE_SUBS = previousAdmins;
});

describe("human-readable storage names", () => {
  it("names a member upload {username}_{song-name}", async () => {
    const { key } = await upload(member, "Cỏ Nhạc Đẹp!.wav");
    expect(key).toBe(`source-audio/tuan-phan-${tag}_co-nhac-dep.wav`);
    expect(existsSync(safePath(key))).toBe(true);
  });

  it("names an admin upload {username}_admin_{song-name}", async () => {
    const { key } = await upload(admin, "Nhạc không lời.wav");
    expect(key).toBe(`source-audio/quan-tri-${tag}_admin_nhac-khong-loi.wav`);
  });

  it("appends a unique id for a duplicate name and keeps both files", async () => {
    const first = await upload(member, "trung ten.wav");
    const second = await upload(member, "trung ten.wav");
    expect(first.key).toBe(`source-audio/tuan-phan-${tag}_trung-ten.wav`);
    expect(second.key).toMatch(new RegExp(`^source-audio/tuan-phan-${tag}_trung-ten-[0-9a-f]{8}\\.wav$`));
    expect(existsSync(safePath(first.key))).toBe(true);
    expect(existsSync(safePath(second.key))).toBe(true);
  });

  it("serves a named export download and still serves legacy uuid keys", async () => {
    const { assetId } = await upload(member, "ban xuat.wav");
    const revision = await saveRevision({
      userId: member.id,
      assetId,
      idempotencyKey: randomUUID(),
      trimStartMs: 0,
      trimEndMs: 2000,
      fadeInMs: 0,
      fadeOutMs: 0,
      gainDb: 0,
      name: "Bản Hay",
    });
    const queued = await queueExport(member.id, String(revision.id), randomUUID());
    await drainUserExports(member.id);
    const file = await exportDownload(member.id, String(queued.id));
    expect(file.fileName).toBe(`tuan-phan-${tag}_ban-hay.mp3`);
    expect(file.bytes.byteLength).toBeGreaterThan(0);

    const legacyKey = `exports/${randomUUID()}.mp3`;
    await query(`UPDATE export_artifacts SET storage_key = $2 WHERE id = $1`, [queued.id, legacyKey]);
    await mkdir(path.dirname(safePath(legacyKey)), { recursive: true });
    await writeFile(safePath(legacyKey), file.bytes);
    const legacy = await exportDownload(member.id, String(queued.id));
    expect(legacy.fileName).toBe(`ban-nhac-${queued.id}.mp3`);
    expect(legacy.bytes.byteLength).toBe(file.bytes.byteLength);
  });
});
