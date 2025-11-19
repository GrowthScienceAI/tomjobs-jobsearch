import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  jobs, 
  InsertJob,
  savedJobs,
  InsertSavedJob,
  jobApplications,
  InsertJobApplication,
  searchHistory,
  InsertSearchHistory,
  savedSearches,
  InsertSavedSearch
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Job operations
export async function createJob(job: InsertJob) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Try to insert, if duplicate exists, get the existing job
  const result = await db.insert(jobs).values(job).onDuplicateKeyUpdate({
    set: {
      updatedAt: new Date(),
    },
  });
  
  // If insertId is 0, it means the job already existed, so we need to fetch it
  if (result[0].insertId === 0) {
    const existingJob = await db.select().from(jobs).where(eq(jobs.externalId, job.externalId)).limit(1);
    if (existingJob.length > 0) {
      return { insertId: existingJob[0].id };
    }
  }
  
  return result[0];
}

export async function getJobById(jobId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
  return result[0];
}

export async function getJobsByIds(jobIds: number[]) {
  const db = await getDb();
  if (!db) return [];
  const { inArray } = await import("drizzle-orm");
  return db.select().from(jobs).where(inArray(jobs.id, jobIds));
}

// Saved jobs operations
export async function saveJobForUser(userId: number, jobId: number, notes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(savedJobs).values({ userId, jobId, notes });
  return result;
}

export async function unsaveJobForUser(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { and } = await import("drizzle-orm");
  await db.delete(savedJobs).where(
    and(eq(savedJobs.userId, userId), eq(savedJobs.jobId, jobId))
  );
}

export async function getSavedJobsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(savedJobs).where(eq(savedJobs.userId, userId));
}

export async function isJobSavedByUser(userId: number, jobId: number) {
  const db = await getDb();
  if (!db) return false;
  const { and } = await import("drizzle-orm");
  const result = await db.select().from(savedJobs).where(
    and(eq(savedJobs.userId, userId), eq(savedJobs.jobId, jobId))
  ).limit(1);
  return result.length > 0;
}

// Job applications operations
export async function createJobApplication(application: InsertJobApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(jobApplications).values(application);
  return result;
}

export async function getJobApplicationsForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobApplications).where(eq(jobApplications.userId, userId));
}

export async function updateJobApplicationStatus(
  applicationId: number,
  status: string,
  notes?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(jobApplications)
    .set({ status, notes, updatedAt: new Date() })
    .where(eq(jobApplications.id, applicationId));
}

// Search history operations
export async function createSearchHistory(search: InsertSearchHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(searchHistory).values(search);
  return result;
}

export async function getSearchHistoryForUser(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  const { desc } = await import("drizzle-orm");
  return db.select().from(searchHistory)
    .where(eq(searchHistory.userId, userId))
    .orderBy(desc(searchHistory.createdAt))
    .limit(limit);
}

// Saved searches operations
export async function createSavedSearch(search: InsertSavedSearch) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(savedSearches).values(search);
  return result;
}

export async function getSavedSearchesForUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(savedSearches).where(eq(savedSearches.userId, userId));
}

export async function deleteSavedSearch(searchId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const { and } = await import("drizzle-orm");
  await db.delete(savedSearches).where(
    and(eq(savedSearches.id, searchId), eq(savedSearches.userId, userId))
  );
}
