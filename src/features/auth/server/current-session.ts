import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "./cookies";
import { findActiveAppSession } from "./session-store";
import { findKakaoUserById } from "./user-store";

export async function getCurrentUser(): Promise<{
  userId: string;
  nickname: string | null;
} | null> {
  // DB 오류는 로그아웃으로 오해하지 않도록 null로 바꾸지 않고 그대로 던진다.
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await findActiveAppSession(token);
  if (!session) return null;
  const user = await findKakaoUserById(session.userId);
  return { userId: session.userId, nickname: user?.nickname ?? null };
}
