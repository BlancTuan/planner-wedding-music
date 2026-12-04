import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PATCH as patchRevision } from "@/app/api/revisions/[revisionId]/route";
import { deleteAccount, openSession, type SessionUser } from "@/server/auth";
import { one, query } from "@/server/db";
import { createUpload, exportFile, getExport, getRevision, latestExport, queueExport, revisionUsage, saveRevision } from "@/server/media/assets";
import { addCue, addStage, createPlan, getPlan } from "@/server/plans";
import { safePath } from "@/server/storage";
import { exportNow } from "../helpers/exports";

let user: SessionUser;
let token: string;
let stranger: SessionUser;
let strangerToken: string;
let assetId: string;

const settings = { trimStartMs: 0, trimEndMs: 1500, fadeInMs: 0, fadeOutMs: 0, gainDb: 0 };

async function newRevision(trimEndMs = 2000, name = "Bản gốc") {
  const revision = await saveRevision({ userId: user.id, assetId, idempotencyKey: `r-${randomUUID()}`, ...settings, trimEndMs, name });
  return String(revision.id);
}

async function planWithCue(revisionId: string) {
  const plan = await createPlan(user.id, { name: `Kế hoạch ${randomUUID().slice(0, 6)}`, template: "EMPTY" });
  const staged = await addStage(user.id, plan.id, "Lối vào cô dâu", plan.version);
  const cued = await addCue(user.id, plan.id, staged.stages[0].id, { revisionId, instruction: "Khi MC mời", version: staged.version });
  return { planId: plan.id, cueId: cued.stages[0].cues[0].id };
}

function patch(revisionId: string, body: unknown, cookie = token) {
  return patchRevision(
    new Request("http://localhost/api", {
      method: "PATCH",
      headers: { cookie: `wmp_session=${cookie}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ revisionId }) },
  );
}

async function revisionCount() {
  const row = await one<{ count: string }>("SELECT count(*)::text AS count FROM audio_revisions WHERE owner_user_id = $1", [user.id]);
  return Number(row?.count ?? 0);
}

async function exportCount(revisionId: string) {
  const row = await one<{ count: string }>("SELECT count(*)::text AS count FROM export_artifacts WHERE revision_id = $1", [revisionId]);
  return Number(row?.count ?? 0);
}

beforeAll(async () => {
  const session = await openSession({ subject: `rev-update-${randomUUID()}`, displayName: "Sửa bản cắt" });
  user = session.user;
  token = session.token;
  const other = await openSession({ subject: `rev-update-other-${randomUUID()}`, displayName: "Người lạ" });
  stranger = other.user;
  strangerToken = other.token;
  const dir = mkdtempSync(path.join(tmpdir(), "wmp-rev-update-"));
  const wav = path.join(dir, "tone.wav");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=6", "-ac", "1", wav]);
  const upload = await createUpload({ userId: user.id, filename: "tone.wav", bytes: readFileSync(wav), idempotencyKey: `u-${randomUUID()}` });
  assetId = String(upload.assetId);
});

afterAll(async () => {
  await deleteAccount(user, true, user.version);
  await deleteAccount(stranger, true, stranger.version);
});

describe("updating an existing revision", () => {
  it("keeps the same id and record count, applies new settings and the planning cue sees them", async () => {
    const revisionId = await newRevision(2000);
    const { planId } = await planWithCue(revisionId);
    const before = await revisionCount();

    const response = await patch(revisionId, { ...settings, trimStartMs: 500, trimEndMs: 3500, fadeInMs: 200, fadeOutMs: 300, gainDb: -3, name: "Bản mới" });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.revision.id).toBe(revisionId);
    expect(await revisionCount()).toBe(before);
    const stored = await getRevision(user.id, revisionId);
    expect(stored).toMatchObject({ id: revisionId, name: "Bản mới", trimStartMs: 500, trimEndMs: 3500, fadeInMs: 200, fadeOutMs: 300 });
    expect(Number(stored.gainDb)).toBe(-3);
    const plan = await getPlan(user.id, planId);
    const cue = plan.stages[0].cues[0];
    expect(cue.revisionId).toBe(revisionId);
    expect(cue.trimEndMs - cue.trimStartMs).toBe(3000);
    expect(cue.revisionName).toBe("Bản mới");
  });

  it("replaces the completed MP3 with a new one, removes the obsolete file and keeps quota accurate", async () => {
    const revisionId = await newRevision(2000);
    const oldExport = await exportNow(user.id, revisionId, `e-${randomUUID()}`);
    const oldRow = await one<{ storageKey: string }>("SELECT storage_key AS \"storageKey\" FROM export_artifacts WHERE id = $1", [oldExport.id]);
    expect(oldRow && existsSync(safePath(oldRow.storageKey))).toBe(true);
    const oldBytes = Number((await one<{ size: string }>("SELECT byte_size::text AS size FROM export_artifacts WHERE id = $1", [oldExport.id]))?.size);
    const usedBefore = await one<{ used: string }>("SELECT storage_used_bytes::text AS used FROM users WHERE id = $1", [user.id]);

    const response = await patch(revisionId, { ...settings, trimEndMs: 4000 });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.export.state).toBe("COMPLETED");
    expect(body.export.id).not.toBe(oldExport.id);
    expect(await exportCount(revisionId)).toBe(1);
    expect(existsSync(safePath(oldRow!.storageKey))).toBe(false);
    const latest = await latestExport(user.id, revisionId);
    expect(latest?.id).toBe(body.export.id);
    expect(Math.abs((latest?.durationMs ?? 0) - 4000)).toBeLessThanOrEqual(200);
    expect((await exportFile(user.id, body.export.id)).byteLength).toBeGreaterThan(0);
    const newRow = await one<{ byteSize: string }>("SELECT byte_size::text AS \"byteSize\" FROM export_artifacts WHERE id = $1", [body.export.id]);
    const usedAfter = await one<{ used: string }>("SELECT storage_used_bytes::text AS used FROM users WHERE id = $1", [user.id]);
    expect(Number(usedAfter?.used) - Number(usedBefore?.used)).toBe(Number(newRow?.byteSize) - oldBytes);
  });

  it("does not create an export when the revision never had one", async () => {
    const revisionId = await newRevision(2000);

    const response = await patch(revisionId, { ...settings, trimEndMs: 2500 });
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.export).toBeNull();
    expect(await exportCount(revisionId)).toBe(0);
  });

  it("rejects invalid boundaries and leaves the saved cut and MP3 untouched", async () => {
    const revisionId = await newRevision(2000);
    const exported = await exportNow(user.id, revisionId, `e-${randomUUID()}`);

    const tooLong = await patch(revisionId, { ...settings, trimEndMs: 999_990 });
    const tooShort = await patch(revisionId, { ...settings, trimStartMs: 100, trimEndMs: 600 });
    const badFade = await patch(revisionId, { ...settings, trimEndMs: 2000, fadeInMs: 1500, fadeOutMs: 1500 });

    expect(tooLong.status).toBe(422);
    expect(tooShort.status).toBe(422);
    expect(badFade.status).toBe(422);
    expect(await getRevision(user.id, revisionId)).toMatchObject({ trimStartMs: 0, trimEndMs: 2000, fadeInMs: 0 });
    expect((await latestExport(user.id, revisionId))?.id).toBe(exported.id);
    expect((await exportFile(user.id, String(exported.id))).byteLength).toBeGreaterThan(0);
  });

  it("keeps the previous version intact when the new MP3 cannot be stored", async () => {
    const revisionId = await newRevision(2000);
    const exported = await exportNow(user.id, revisionId, `e-${randomUUID()}`);
    const before = await query<{ key: string }>("SELECT storage_key AS key FROM export_artifacts WHERE revision_id = $1", [revisionId]);
    const original = await one<{ quota: string }>("SELECT storage_quota_bytes::text AS quota FROM users WHERE id = $1", [user.id]);
    await query("UPDATE users SET storage_quota_bytes = storage_used_bytes WHERE id = $1", [user.id]);
    try {
      const response = await patch(revisionId, { ...settings, trimEndMs: 5000 });
      expect(response.status).toBe(413);
    } finally {
      await query("UPDATE users SET storage_quota_bytes = $2 WHERE id = $1", [user.id, original?.quota]);
    }

    expect(await getRevision(user.id, revisionId)).toMatchObject({ trimEndMs: 2000 });
    expect((await latestExport(user.id, revisionId))?.id).toBe(exported.id);
    expect(existsSync(safePath(before[0].key))).toBe(true);
    const files = await query<{ key: string }>("SELECT storage_key AS key FROM export_artifacts WHERE revision_id = $1", [revisionId]);
    expect(files).toEqual(before);
  });

  it("blocks the update while an export is running", async () => {
    const revisionId = await newRevision(2000);
    const queued = await queueExport(user.id, revisionId, `e-${randomUUID()}`);
    await query("UPDATE export_artifacts SET state = 'PROCESSING' WHERE id = $1", [queued.id]);

    const response = await patch(revisionId, { ...settings, trimEndMs: 2500 });

    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe("EXPORT_IN_PROGRESS");
    expect((await getRevision(user.id, revisionId)).trimEndMs).toBe(2000);
    await query("UPDATE export_artifacts SET state = 'CANCELLED' WHERE id = $1", [queued.id]);
    expect((await getExport(user.id, String(queued.id))).state).toBe("CANCELLED");
  });

  it("refuses another user and unknown ids", async () => {
    const revisionId = await newRevision(2000);

    const foreign = await patch(revisionId, { ...settings }, strangerToken);
    const unknown = await patch(randomUUID(), { ...settings });
    const anonymous = await patchRevision(
      new Request("http://localhost/api", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(settings) }),
      { params: Promise.resolve({ revisionId }) },
    );

    expect(foreign.status).toBe(404);
    expect(unknown.status).toBe(404);
    expect(anonymous.status).toBe(401);
    expect((await getRevision(user.id, revisionId)).trimEndMs).toBe(2000);
  });

  it("updates every plan that shares the revision but leaves unrelated plans alone", async () => {
    const shared = await newRevision(2000);
    const unrelated = await newRevision(2200);
    const first = await planWithCue(shared);
    const second = await planWithCue(shared);
    const other = await planWithCue(unrelated);
    const versions = async () => ({
      first: (await getPlan(user.id, first.planId)).version,
      second: (await getPlan(user.id, second.planId)).version,
      other: (await getPlan(user.id, other.planId)).version,
    });
    const before = await versions();
    const usage = await revisionUsage(user.id, shared);
    expect(usage.uses).toBe(2);
    expect(usage.plans.length).toBe(2);

    const response = await patch(shared, { ...settings, trimEndMs: 3000 });

    expect(response.status).toBe(200);
    const after = await versions();
    expect(after.first).toBe(before.first + 1);
    expect(after.second).toBe(before.second + 1);
    expect(after.other).toBe(before.other);
    expect((await getPlan(user.id, first.planId)).stages[0].cues[0].trimEndMs).toBe(3000);
    expect((await getPlan(user.id, second.planId)).stages[0].cues[0].trimEndMs).toBe(3000);
    expect((await getPlan(user.id, other.planId)).stages[0].cues[0].trimEndMs).toBe(2200);
    expect((await getRevision(user.id, unrelated)).trimEndMs).toBe(2200);
  });
});
