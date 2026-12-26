import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import type {
  AnalyticsDaily,
  AuditLog,
  ConsultationLead,
  NewsletterSubscriber,
  UserProfile,
} from "@/types/database";

export async function recordAuditLog(input: {
  actorUid: string;
  actorEmail: string;
  actorName: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityLabel?: string;
  details?: string;
}): Promise<void> {
  try {
    const db = getAdminDb();
    if (!db) return;
    const ref = db.collection("auditLogs").doc();
    const log: AuditLog = {
      id: ref.id,
      ...input,
      createdAt: new Date().toISOString(),
    };
    await ref.set(log);
  } catch (error) {
    console.error("Audit log failed:", error);
  }
}

export async function incrementDailyAnalytics(
  metric: "pageViews" | "articleViews" | "calculatorRuns" | "aiQueries" | "newSubscribers"
): Promise<void> {
  try {
    const db = getAdminDb();
    if (!db) return;
    const today = new Date().toISOString().slice(0, 10);
    const ref = db.collection("analytics").doc(today);
    await ref.set(
      {
        id: today,
        date: today,
        [metric]: FieldValue.increment(1),
      },
      { merge: true }
    );
  } catch {
    // Non-blocking analytics
  }
}

export async function getAdminAnalyticsOverview(): Promise<{
  totalUsers: number;
  subscribersCount: number;
  leadsCount: number;
  dailySeries: AnalyticsDaily[];
  recentLogs: AuditLog[];
}> {
  const db = getAdminDb();
  if (!db) {
    return {
      totalUsers: 0,
      subscribersCount: 0,
      leadsCount: 0,
      dailySeries: [],
      recentLogs: [],
    };
  }

  const [usersSnap, subsSnap, leadsSnap, analyticsSnap, logsSnap] = await Promise.all([
    db.collection("users").get(),
    db.collection("newsletterSubscribers").get(),
    db.collection("consultationLeads").get(),
    db.collection("analytics").get(),
    db.collection("auditLogs").get(),
  ]);

  const dailySeries = analyticsSnap.docs
    .map((d) => d.data() as AnalyticsDaily)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  const recentLogs = logsSnap.docs
    .map((d) => d.data() as AuditLog)
    .sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
    )
    .slice(0, 30);

  return {
    totalUsers: usersSnap.size,
    subscribersCount: subsSnap.docs.filter(
      (d) => (d.data() as NewsletterSubscriber).status !== "unsubscribed"
    ).length,
    leadsCount: leadsSnap.size,
    dailySeries,
    recentLogs,
  };
}

function toIsoString(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object" && "toDate" in val && typeof (val as { toDate: () => Date }).toDate === "function") {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return String(val);
}

export async function getAdminUsers(): Promise<UserProfile[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("users").get();
  return snap.docs
    .map((d) => {
      const data = d.data() as Record<string, unknown>;
      const { password: _pw, _id: _legacyId, ...safe } = data;
      return {
        ...safe,
        uid: (data.uid as string) || d.id,
        displayName: (data.displayName as string) || (data.fullName as string) || "User",
        email: (data.email as string) || "",
        role: (data.role as UserProfile["role"]) || "user",
        active: data.active !== false,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
        lastLoginAt: data.lastLoginAt ? toIsoString(data.lastLoginAt) : undefined,
      } as UserProfile;
    })
    .sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
    );
}

export async function getAdminSubscribers(): Promise<NewsletterSubscriber[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("newsletterSubscribers").get();
  return snap.docs
    .map((d) => d.data() as NewsletterSubscriber)
    .sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
    );
}

export async function getAdminConsultationLeads(): Promise<ConsultationLead[]> {
  const db = getAdminDb();
  if (!db) return [];
  const snap = await db.collection("consultationLeads").get();
  return snap.docs
    .map((d) => d.data() as ConsultationLead)
    .sort((a, b) =>
      String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? ""))
    );
}
