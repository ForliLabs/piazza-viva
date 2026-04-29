import { getCurrentUser } from "@/lib/auth";
import { getUserOnboardingState, getAnonymousOnboardingState, getProfileCompletionPercentage, getFeatureGates } from "@/lib/onboarding";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const anonViews = parseInt(searchParams.get("views") || "0");
  const anonInterests = searchParams.get("interests")?.split(",").filter(Boolean) || [];

  const user = await getCurrentUser();

  if (user) {
    const state = await getUserOnboardingState(user.id);
    const completion = getProfileCompletionPercentage(user);
    const gates = getFeatureGates(user);
    return Response.json({ state, completion, gates, authenticated: true });
  }

  const state = getAnonymousOnboardingState(anonViews, anonInterests);
  return Response.json({ state, completion: 0, gates: {}, authenticated: false });
}
