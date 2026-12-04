import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GET as downloadPackage } from "@/app/api/plans/[planId]/handoff/[packageId]/file/route";
import { deleteAccount, openSession, type SessionUser } from "@/server/auth";
import { one, query } from "@/server/db";
import { buildHandoff, listPackages, readPackageFile } from "@/server/handoff";
import { createUpload, saveRevision } from "@/server/media/assets";
import { addCue, addStage, createPlan, updatePlan } from "@/server/plans";
import { safePath } from "@/server/storage";
import { exportNow } from "../helpers/exports";

let user: SessionUser;
let token: string;
let assetId: string;
const dir = mkdtempSync(path.join(tmpdir(), "wmp-handoff-versions-"));

async function exportedRevision(trimEndMs: number) {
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
  const exported = await exportNow(user.id, String(revision.id), `e-${randomUUID()}`);
  return { revisionId: String(revision.id), exportId: String(exported.id) };
}

async function planWithCue(revisionId: string) {
  const plan = await createPlan(user.id, { name: `Lễ ${randomUUID().slice(0, 6)}`, template: "EMPTY" });
  const staged = await addStage(user.id, plan.id, "Lối vào", plan.version);
  const cued = await addCue(user.id, plan.id, staged.stages[0].id, { revisionId, instruction: "Phát", version: staged.version });
  return { planId: plan.id, version: cued.version };
}

async function versions(planId: string) {
  return (await listPackages(user.id, planId)).map((item) => item.packageVersion);
}

beforeAll(async () => {
  const session = await openSession({ subject: `handoff-versions-${randomUUID()}`, displayName: "Phiên bản" });
  user = session.user;
  token = session.token;
  const wav = path.join(dir, "tone.wav");
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "sine=frequency=440:duration=3", "-ac", "1", wav]);
  const upload = await createUpload({ userId: user.id, filename: "tone.wav", bytes: readFileSync(wav), idempotencyKey: `u-${randomUUID()}` });
  assetId = String(upload.assetId);
});

afterAll(async () => {
  await deleteAccount(user, true, user.version);
});

describe("handoff package versions", () => {
  it("starts at 1 and grows by exactly 1 per package, whatever the plan version is", async () => {
    const { revisionId } = await exportedRevision(1500);
    const { planId, version } = await planWithCue(revisionId);
    expect(version).toBeGreaterThan(1);

    const first = await buildHandoff(user.id, planId);
    const second = await buildHandoff(user.id, planId);
    const edited = await updatePlan(user.id, planId, { notes: "Đổi loa", version });
    const third = await buildHandoff(user.id, planId);
    const fourth = await buildHandoff(user.id, planId);

    expect([first, second, third, fourth].map((item) => item.packageVersion)).toEqual([1, 2, 3, 4]);
    expect(third.planVersion).toBe(edited.version);
    expect(await versions(planId)).toEqual([4, 3, 2, 1]);
  });

  it("keeps the numbers after the data is read again from the database", async () => {
    const { revisionId } = await exportedRevision(1600);
    const { planId } = await planWithCue(revisionId);
    await buildHandoff(user.id, planId);
    await buildHandoff(user.id, planId);

    const stored = await query<{ packageVersion: number }>(
      `SELECT package_version AS "packageVersion" FROM handoff_packages WHERE plan_id = $1 ORDER BY package_version`,
      [planId],
    );
    const next = await buildHandoff(user.id, planId);

    expect(stored.map((row) => row.packageVersion)).toEqual([1, 2]);
    expect(next.packageVersion).toBe(3);
  });

  it("counts versions per plan", async () => {
    const { revisionId } = await exportedRevision(1700);
    const a = await planWithCue(revisionId);
    const b = await planWithCue(revisionId);

    await buildHandoff(user.id, a.planId);
    await buildHandoff(user.id, a.planId);
    const firstOfB = await buildHandoff(user.id, b.planId);

    expect(firstOfB.packageVersion).toBe(1);
  });

  it("does not use a version number when the build fails", async () => {
    const { revisionId, exportId } = await exportedRevision(1800);
    const { planId } = await planWithCue(revisionId);
    const first = await buildHandoff(user.id, planId);
    const row = await one<{ storageKey: string }>(`SELECT storage_key AS "storageKey" FROM export_artifacts WHERE id = $1`, [exportId]);
    const file = safePath(row!.storageKey);
    renameSync(file, `${file}.moved`);
    try {
      await expect(buildHandoff(user.id, planId)).rejects.toMatchObject({ status: 422, code: "INCOMPLETE_PACKAGE" });
      await expect(buildHandoff(user.id, planId)).rejects.toMatchObject({ status: 422 });
    } finally {
      renameSync(`${file}.moved`, file);
    }
    const next = await buildHandoff(user.id, planId);

    expect(first.packageVersion).toBe(1);
    expect(next.packageVersion).toBe(2);
    expect(await versions(planId)).toEqual([2, 1]);
  });

  it("gives concurrent builds distinct, consecutive versions", async () => {
    const { revisionId } = await exportedRevision(1900);
    const { planId } = await planWithCue(revisionId);

    const built = await Promise.all(Array.from({ length: 4 }, () => buildHandoff(user.id, planId)));

    expect(built.map((item) => item.packageVersion).sort()).toEqual([1, 2, 3, 4]);
    expect(await versions(planId)).toEqual([4, 3, 2, 1]);
  });

  it("names the ZIP file and its documents with the same version", async () => {
    const { revisionId } = await exportedRevision(2000);
    const { planId } = await planWithCue(revisionId);
    await buildHandoff(user.id, planId);
    const second = await buildHandoff(user.id, planId);

    const response = await downloadPackage(
      new Request("http://localhost/api", { headers: { cookie: `wmp_session=${token}` } }),
      { params: Promise.resolve({ planId, packageId: second.id }) },
    );
    const zipPath = path.join(dir, `${randomUUID()}.zip`);
    writeFileSync(zipPath, await readPackageFile(user.id, planId, second.id));
    const csv = execFileSync("unzip", ["-p", zipPath, "huong-dan.csv"], { encoding: "utf8" });

    expect(second.packageVersion).toBe(2);
    expect(response.headers.get("content-disposition")).toBe('attachment; filename="ban-giao-v2.zip"');
    expect(csv).toContain(`Phiên bản,"2"`);
  });
});
