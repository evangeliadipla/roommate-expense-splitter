import { createClient } from "@/lib/supabase/server";

function logQueryFailure(operation: string, error: { code?: string } | null) {
  console.error(`${operation} failed.`, { code: error?.code ?? "unknown" });
}

export async function getCurrentUserHousehold() {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    logQueryFailure("Household authentication lookup", userError);
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    return null;
  }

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
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (memberError) {
    logQueryFailure("Current household lookup", memberError);
    throw new Error("Unable to load the current household.");
  }

  if (!memberData) {
    return null;
  }

  const household = memberData.households;

  if (!household) {
    console.error("Current household lookup returned a missing relationship.");
    throw new Error("Unable to load the current household.");
  }

  // In case households returns as an array, unpack it
  const householdObj = Array.isArray(household) ? household[0] : household;

  if (!householdObj) {
    console.error("Current household lookup returned an empty relationship.");
    throw new Error("Unable to load the current household.");
  }

  return {
    id: householdObj.id,
    name: householdObj.name,
    currency: householdObj.currency,
    created_at: householdObj.created_at,
    role: memberData.role,
  };
}

export async function getHouseholdMembers(householdId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("household_members")
    .select(`
      user_id,
      role,
      profiles (
        id,
        full_name,
        avatar_url
      )
    `)
    .eq("household_id", householdId)
    .order("created_at", { ascending: true });

  if (error) {
    logQueryFailure("Household members lookup", error);
    throw new Error("Unable to load household members.");
  }

  if (!data) {
    throw new Error("Household members lookup returned no result.");
  }

  return data.map((m) => {
    const profile = Array.isArray(m.profiles) ? m.profiles[0] : m.profiles;
    return {
      user_id: m.user_id,
      role: m.role,
      full_name: profile?.full_name || "Unknown User",
      avatar_url: profile?.avatar_url || null,
    };
  });
}
