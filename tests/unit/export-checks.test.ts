import { describe, expect, it } from "vitest";
import { evaluateExportChecks } from "@/server/handoff/checks";

describe("export checks", () => {
  it("names a required stage that has no cue", () => {
    const checks = evaluateExportChecks([
      { id: "stage-1", name: "Lối vào cô dâu", status: "MUSIC_REQUIRED", cues: [] },
    ]);
    expect(checks.map((check) => check.code)).toContain("STAGE_MISSING_CUES");
    expect(checks[0].message).toContain("Lối vào cô dâu");
  });

  it("does not require a listening confirmation once the export is completed", () => {
    const checks = evaluateExportChecks([
      {
        id: "stage-1",
        name: "Nâng ly",
        status: "MUSIC_REQUIRED",
        cues: [
          {
            id: "cue-1",
            revisionId: "rev-1",
            assetStatus: "READY",
            exportState: "COMPLETED",
            permission: "PREVIEW_ALLOWED",
            durationDeltaMs: 0,
          },
        ],
      },
    ]);
    expect(checks).toEqual([]);
  });

  it("names a cue that has no export or only a cancelled one", () => {
    const cue = {
      revisionId: "rev-1",
      assetStatus: "READY" as const,
      permission: "PREVIEW_ALLOWED" as const,
      durationDeltaMs: null,
    };
    const checks = evaluateExportChecks([
      {
        id: "stage-1",
        name: "Cắt bánh",
        status: "MUSIC_REQUIRED",
        cues: [
          { ...cue, id: "cue-1", exportState: "NONE" },
          { ...cue, id: "cue-2", exportState: "CANCELLED" },
        ],
      },
    ]);
    expect(checks.map((check) => [check.code, check.cueId])).toEqual([
      ["MISSING_EXPORT", "cue-1"],
      ["MISSING_EXPORT", "cue-2"],
    ]);
  });
});
