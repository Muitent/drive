"use client";

import {
  api,
  getAuthorizationIssue,
  type AuthorizationIssue,
} from "@/libs/api";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type ProfileInfo = {
  authenticated?: boolean;
  userId?: string;
  name?: string;
  email?: string;
  createdAt?: string;
};

type ProfileContextValue = {
  profile: ProfileInfo | null;
  loading: boolean;
  error: string;
  authorizationIssue: AuthorizationIssue | null;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseProfile(data: unknown): ProfileInfo | null {
  let value = data;
  while (isRecord(value)) {
    if ("user" in value && isRecord(value.user)) {
      value = value.user;
      continue;
    }
    if ("profile" in value && isRecord(value.profile)) {
      value = value.profile;
      continue;
    }
    if ("data" in value && isRecord(value.data)) {
      value = value.data;
      continue;
    }
    break;
  }

  if (!isRecord(value)) {
    return null;
  }

  const userId = value.userId ?? value.id ?? value._id;
  const { name, email, createdAt, authenticated } = value;
  if (
    (userId !== undefined && typeof userId !== "string") ||
    (name !== undefined && typeof name !== "string") ||
    (email !== undefined && typeof email !== "string") ||
    (createdAt !== undefined && typeof createdAt !== "string") ||
    (authenticated !== undefined && typeof authenticated !== "boolean")
  ) {
    return null;
  }

  if (
    typeof userId !== "string" &&
    typeof name !== "string" &&
    typeof email !== "string" &&
    typeof createdAt !== "string" &&
    typeof authenticated !== "boolean"
  ) {
    return null;
  }

  return {
    ...(typeof authenticated === "boolean" ? { authenticated } : {}),
    ...(typeof userId === "string" ? { userId } : {}),
    ...(typeof name === "string" ? { name } : {}),
    ...(typeof email === "string" ? { email } : {}),
    ...(typeof createdAt === "string" ? { createdAt } : {}),
  };
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authorizationIssue, setAuthorizationIssue] =
    useState<AuthorizationIssue | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const response = await api<unknown>("/api/profileInfo", {
          method: "GET",
        });
        if (!active) return;

        if (response.error) {
          setAuthorizationIssue(getAuthorizationIssue(response));
          setError(response.error);
        } else {
          const parsedProfile = parseProfile(response.data);
          if (!parsedProfile) {
            setError("The server returned an unexpected profile response.");
          } else if (parsedProfile.authenticated === false) {
            setAuthorizationIssue("session-expired");
            setError("Your session could not be verified. Please sign in.");
          } else {
            setProfile(parsedProfile);
            setError("");
            setAuthorizationIssue(null);
          }
        }
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load your profile. Please try again.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  return (
    <ProfileContext.Provider
      value={{ profile, loading, error, authorizationIssue }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within a ProfileProvider.");
  }
  return context;
}
