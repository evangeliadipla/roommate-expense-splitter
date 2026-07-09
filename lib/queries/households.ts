import { createClient } from "@/lib/supabase/server";

export async function getCurrentUserHousehold() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  // Get the first household the user belongs to
  const { data: memberData, error: memberError } = await supabase
    .from("household_members")
    .select(`
      household_id,
      role,
      households (
        id,
        name,
        currency,
        created_at
      )
    `)
    .eq("user_id", user.id)
    .limit(1);

  if (memberError || !memberData || memberData.length === 0) {
    return null;
  }

  const firstMember = memberData[0];
  const household = firstMember.households;
  
  if (!household) {
    return null;
  }

  // In case households returns as an array, unpack it
  const householdObj = Array.isArray(household) ? household[0] : household;

  return {
    id: householdObj.id,
    name: householdObj.name,
    currency: householdObj.currency,
    created_at: householdObj.created_at,
    role: firstMember.role,
  };
}
