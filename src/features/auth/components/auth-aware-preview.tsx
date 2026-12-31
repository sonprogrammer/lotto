import { LottoNumberPreview } from "@/features/preview/components/lotto-number-preview";
import { getKakaoConfig, getMongoConfig } from "@/features/auth/server/config";
import { getCurrentUser } from "@/features/auth/server/current-session";
import { getKstDateKey } from "@/features/daily-saju/lib/get-kst-date-key";
import { DailySajuHome } from "@/features/daily-saju";

export async function AuthAwarePreview() {
  let isConfigured = false;

  try {
    getKakaoConfig();
    getMongoConfig();
    isConfigured = true;
  } catch {
    isConfigured = false;
  }

  const currentUser = isConfigured ? await getCurrentUser() : null;
  const isSignedIn = Boolean(currentUser);
  const displayName = currentUser?.nickname ?? undefined;
  const userId = currentUser?.userId;

  if (isSignedIn && userId) {
    return (
      <DailySajuHome
        displayName={displayName}
        userId={userId}
        dateKey={getKstDateKey(new Date())}
        isConfigured={isConfigured}
      />
    );
  }

  return (
    <LottoNumberPreview
      displayName={displayName}
      userId={userId}
      isConfigured={isConfigured}
      isSignedIn={isSignedIn}
    />
  );
}
