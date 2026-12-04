import { z } from "zod";
import { requireUser } from "@/server/auth";
import { errorResponse, json, parseBody, readJson } from "@/server/http";
import { deleteRevision, getRevision, updateRevision } from "@/server/media/assets";
import { REVISION_NAME_MAX } from "@/server/media/revision-rules";

const updateSchema = z.object({
  trimStartMs: z.number().int(),
  trimEndMs: z.number().int(),
  fadeInMs: z.number().int(),
  fadeOutMs: z.number().int(),
  gainDb: z.number(),
  name: z.string().trim().min(1).max(REVISION_NAME_MAX).optional(),
});

export async function GET(request: Request, context: { params: Promise<{ revisionId: string }> }) {
  try {
    const user = await requireUser(request);
    const { revisionId } = await context.params;
    return json(await getRevision(user.id, revisionId));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ revisionId: string }> }) {
  try {
    const user = await requireUser(request);
    const { revisionId } = await context.params;
    const body = parseBody(updateSchema, await readJson(request));
    return json(await updateRevision({ userId: user.id, revisionId, ...body }));
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ revisionId: string }> }) {
  try {
    const user = await requireUser(request);
    const { revisionId } = await context.params;
    await deleteRevision(user.id, revisionId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
