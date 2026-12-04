export type ExportCheckCue = {
  id: string;
  revisionId: string | null;
  assetStatus: "READY" | "FAILED" | "MISSING";
  exportState: "NONE" | "QUEUED" | "PROCESSING" | "VERIFYING" | "COMPLETED" | "FAILED" | "CANCELLED";
  permission: "PREVIEW_ALLOWED" | "METADATA_ONLY" | "RESTRICTED";
  durationDeltaMs: number | null;
};

export type ExportCheckStage = {
  id: string;
  name: string;
  status: "MUSIC_REQUIRED" | "NO_MUSIC" | "SKIPPED";
  cues: ExportCheckCue[];
};

export type ExportCheck = {
  code: string;
  message: string;
  stageId: string;
  cueId?: string;
};

export function evaluateExportChecks(stages: ExportCheckStage[]): ExportCheck[] {
  const checks: ExportCheck[] = [];
  for (const stage of stages) {
    if (stage.status !== "MUSIC_REQUIRED") continue;
    if (stage.cues.length === 0) {
      checks.push({
        code: "STAGE_MISSING_CUES",
        stageId: stage.id,
        message: `Phần "${stage.name}" cần nhạc nhưng chưa có bài.`,
      });
      continue;
    }
    for (const cue of stage.cues) {
      if (!cue.revisionId || cue.assetStatus === "MISSING") {
        checks.push({
          code: "MISSING_SOURCE",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" thiếu nguồn nhạc.`,
        });
      } else if (cue.assetStatus !== "READY") {
        checks.push({
          code: "UNAVAILABLE_MEDIA",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" có nguồn nhạc chưa sẵn sàng.`,
        });
      }
      if (cue.permission === "RESTRICTED") {
        checks.push({
          code: "PERMISSION_PROBLEM",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" dùng bản nhạc không được phép.`,
        });
      }
      if (cue.exportState === "FAILED") {
        checks.push({
          code: "FAILED_EXPORT",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" có bản xuất MP3 thất bại.`,
        });
      } else if (cue.exportState === "NONE" || cue.exportState === "CANCELLED") {
        checks.push({
          code: "MISSING_EXPORT",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" chưa có bản MP3 đã xuất.`,
        });
      } else if (cue.exportState === "QUEUED" || cue.exportState === "PROCESSING" || cue.exportState === "VERIFYING") {
        checks.push({
          code: "UNFINISHED_EXPORT",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" chưa xuất xong MP3.`,
        });
      }
      if (cue.durationDeltaMs !== null && Math.abs(cue.durationDeltaMs) > 200) {
        checks.push({
          code: "DURATION_MISMATCH",
          stageId: stage.id,
          cueId: cue.id,
          message: `Phần "${stage.name}" có độ dài file lệch so với đoạn đã chọn.`,
        });
      }
    }
  }
  return checks;
}
