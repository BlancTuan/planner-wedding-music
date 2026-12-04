import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { deleteAccount, openSession, type SessionUser } from "@/server/auth";
import { createUpload, saveRevision } from "@/server/media/assets";
import { addCue, addStage, createPlan, exportChecksForPlan, getPlan, updateCue } from "@/server/plans";
import { exportNow } from "../helpers/exports";

let user: SessionUser;
let assetId: string;

async function newRevision(trimEndMs: number) {
  const revision = await saveRevision({
    userId: user.id,
    assetId,
    idempotencyKey: `r-${randomUUID()}`,
    trimStartMs: 0,
    trimEndMs,
    fadeInMs: 0,
    fadeOutMs: 0,
    gainDb: 0,
  });
  return String(revision.id);
}

async function planWithCue(revisionId: string) {
  const plan = await createPlan(user.id, { name: `Kế hoạch ${randomUUID().slice(0, 6)}`, template: "EMPTY" });
  const staged = await addStage(user.id, plan.id, "Lối vào cô dâu", plan.version);
  const cued = await addCue(user.id, plan.id, staged.stages[0].id, { revisionId, instruction: "Khi MC mời", version: staged.version });
  return { planId: plan.id, cueId: cued.stages[0].cues[0].id, version: cued.version };
}

beforeAll(async () => {
  const session = await openSession({ subject: `readiness-${randomUUID()}`, displayName: "Sẵn" });
  user = session.user;
  const dir = mkdtempSync(path.join(tmpdir(), "wmp-ready-"));
  const wav = path.join(dir, "tone.wav");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=3", "-ac", "1", wav]);
  const upload = await createUpload({ userId: user.id, filename: "tone.wav", bytes: readFileSync(wav), idempotencyKey: `u-${randomUUID()}` });
  assetId = String(upload.assetId);
});

afterAll(async () => {
  await deleteAccount(user, true, user.version);
});

describe("export checks", () => {
  it("reports a cue whose revision has no MP3 export", async () => {
    const { planId } = await planWithCue(await newRevision(1200));

    const report = await exportChecksForPlan(user.id, planId);

    expect(report.checks.map((check) => check.code)).toEqual(["MISSING_EXPORT"]);
  });

  it("passes once the export is completed without any listening confirmation", async () => {
    const revisionId = await newRevision(1300);
    await exportNow(user.id, revisionId, `e-${randomUUID()}`);
    const { planId } = await planWithCue(revisionId);

    const report = await exportChecksForPlan(user.id, planId);

    expect(report.checks).toEqual([]);
  });

  it("returns cue display details so the page does not show raw ids", async () => {
    const revisionId = await newRevision(1400);
    const { planId } = await planWithCue(revisionId);

    const plan = await getPlan(user.id, planId);

    const cue = plan.stages[0].cues[0];
    expect(cue.assetFilename).toBe("tone.wav");
    expect(cue.assetId).toBe(assetId);
    expect(cue.trimEndMs - cue.trimStartMs).toBe(1400);
    expect(cue.exportState).toBe("NONE");
  });
});

describe("cue edits", () => {
  it("replaces the revision of a cue", async () => {
    const first = await newRevision(1500);
    const second = await newRevision(1600);
    const { planId, cueId, version } = await planWithCue(first);

    const replaced = await updateCue(user.id, planId, cueId, { revisionId: second, version });

    expect(replaced.stages[0].cues[0].revisionId).toBe(second);
  });

  it("bumps the plan version when the responsible person changes and rejects a stale version", async () => {
    const { planId, cueId, version } = await planWithCue(await newRevision(1700));

    const assigned = await updateCue(user.id, planId, cueId, { responsiblePerson: "DJ Nam", version });
    expect(assigned.version).toBe(version + 1);

    await expect(updateCue(user.id, planId, cueId, { responsiblePerson: "DJ Hoa", version })).rejects.toMatchObject({ status: 409 });
  });
});
