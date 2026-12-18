import { useStore } from "@/store/useStore";

export function useAuth() {
  const isEmailAuthenticated = useStore((s) => s.isEmailAuthenticated);
  const setEmailAuthenticated = useStore((s) => s.setEmailAuthenticated);

  // Read user info written by EmailLoginForm / EmailSignupForm
  const emailUser =
    typeof window !== "undefined" && isEmailAuthenticated
      ? {
          email: localStorage.getItem("emailAuthEmail") ?? "",
          name: localStorage.getItem("emailAuthName") ?? "",
        }
      : null;

  const logout = () => {
    localStorage.removeItem("emailAuthToken");
    localStorage.removeItem("emailAuthEmail");
    localStorage.removeItem("emailAuthName");
    setEmailAuthenticated(false);
  };

  return {
    isLoggedIn: isEmailAuthenticated,
    emailUser,
    logout,
    // kept for compatibility — empty for email-only auth
    principalText: "",
    isAdmin: false,
  };
}

export function formatPrincipal(principal: string, maxLen = 12): string {
  if (principal.length <= maxLen) return principal;
  return `${principal.slice(0, 6)}…${principal.slice(-5)}`;
}

// ---------------------------------------------------------------------------
// Admin session utilities (30-minute localStorage token)
// ---------------------------------------------------------------------------

const ADMIN_SESSION_KEY = "byteshop_admin_session";
const ADMIN_SESSION_DURATION_MS = 30 * 60 * 1000; // 30 minutes

export interface StoredAdminSession {
  token: string;
  expiresAt: number;
  principal: string;
}

export function saveAdminSession(token: string, principal: string): void {
  const session: StoredAdminSession = {
    token,
    principal,
    expiresAt: Date.now() + ADMIN_SESSION_DURATION_MS,
  };
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
}

export function getAdminSession(): StoredAdminSession | null {
  try {
    const raw = localStorage.getItem(ADMIN_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredAdminSession;
  } catch {
    return null;
  }
}

export function clearAdminSession(): void {
  localStorage.removeItem(ADMIN_SESSION_KEY);
}

export function isAdminSessionValid(): boolean {
  const session = getAdminSession();
  if (!session) return false;
  return Date.now() < session.expiresAt;
}

// ---------------------------------------------------------------------------
// Email auth token utilities
// ---------------------------------------------------------------------------

const EMAIL_AUTH_KEY = "emailAuthToken";

export function getEmailAuthToken(): string | null {
  try {
    return localStorage.getItem(EMAIL_AUTH_KEY);
  } catch {
    return null;
  }
}

export function clearEmailAuthToken(): void {
  try {
    localStorage.removeItem(EMAIL_AUTH_KEY);
  } catch {
    // noop
  }
}

export function isEmailAuthenticated(): boolean {
  const token = getEmailAuthToken();
  return !!token;
}

// ---------------------------------------------------------------------------
// Admin username + password login (local credential check)
// Credentials: username ALOK / password Alok@1234
// ---------------------------------------------------------------------------

const ADMIN_USERNAME = "ALOK";
const ADMIN_PASSWORD = "Alok@1234";

/**
 * Verifies admin credentials locally and, on success, persists an admin
 * session to localStorage using the same key as the Internet Identity flow.
 * Returns true on success, false on bad credentials.
 */
export function verifyAdminUsernamePassword(
  username: string,
  password: string,
): boolean {
  if (username.trim() === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    saveAdminSession(`admin-upw-${Date.now()}`, username);
    return true;
  }
  return false;
}
