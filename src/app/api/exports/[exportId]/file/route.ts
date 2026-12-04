import { requireUser } from "@/server/auth";
import { errorResponse } from "@/server/http";
import { exportDownload } from "@/server/media/assets";

export async function GET(request: Request, context: { params: Promise<{ exportId: string }> }) {
  try {
    const user = await requireUser(request);
    const { exportId } = await context.params;
    const { bytes, fileName } = await exportDownload(user.id, exportId);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "content-type": "audio/mpeg",
        "content-disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
