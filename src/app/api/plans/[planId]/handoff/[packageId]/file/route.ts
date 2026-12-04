import { requireUser } from "@/server/auth";
import { errorResponse } from "@/server/http";
import { readPackage } from "@/server/handoff";
import { packageFileName } from "@/server/handoff/package";

export async function GET(request: Request, context: { params: Promise<{ planId: string; packageId: string }> }) {
  try {
    const user = await requireUser(request);
    const { planId, packageId } = await context.params;
    const { bytes, packageVersion } = await readPackage(user.id, planId, packageId);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="${packageFileName(packageVersion)}"`,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
