"use server";

import { createServiceRoleSupabase } from "@/lib/supabase/service-role";
import {
  ApplicationInputError,
  parseAplApplication,
} from "@/lib/applications/validation";

export type SubmitResult = { ok: true } | { ok: false; error: string };

const SAVE_FAILED = "신청을 저장하지 못했습니다. 잠시 후 다시 제출해 주세요. 같은 신청은 중복 저장되지 않습니다.";

function failure(error: unknown): SubmitResult {
  if (error instanceof ApplicationInputError) return { ok: false, error: error.message };
  console.error("[apply] submission failed", error);
  return { ok: false, error: SAVE_FAILED };
}

export async function submitAplApplication(input: unknown): Promise<SubmitResult> {
  try {
    const now = new Date();
    const application = parseAplApplication(input, now);
    const { error } = await createServiceRoleSupabase()
      .from("apl_applications")
      .upsert({
        id: application.id,
        application_type: application.type,
        school: application.school,
        leader_phone: application.phone,
        members: application.members,
        slots: application.slots,
        consented_at: now.toISOString(),
      }, { onConflict: "id", ignoreDuplicates: true });
    if (error) throw error;
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
