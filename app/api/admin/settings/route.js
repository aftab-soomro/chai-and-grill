import { handleError, ok, readJson } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getSettings, serializeSettings } from "@/lib/settings";
import { settingsUpdateSchema } from "@/lib/validators";
import Settings from "@/models/Settings";

// GET /api/admin/settings
export async function GET() {
  try {
    await requireAdmin();
    return ok({ settings: await getSettings() });
  } catch (error) {
    return handleError(error);
  }
}

// PATCH /api/admin/settings — update any subset of the restaurant settings.
export async function PATCH(request) {
  try {
    await requireAdmin();
    const data = settingsUpdateSchema.parse(await readJson(request));
    await connectDB();
    const settings = await Settings.findOneAndUpdate(
      { key: "main" },
      { $set: data },
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    return ok({ settings: serializeSettings(settings) });
  } catch (error) {
    return handleError(error);
  }
}
