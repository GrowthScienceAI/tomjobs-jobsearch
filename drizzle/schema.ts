import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Jobs table - stores job listings from various sources
 */
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  /** External job ID from the source board */
  externalId: varchar("externalId", { length: 255 }).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  description: text("description"),
  salaryMin: int("salaryMin"),
  salaryMax: int("salaryMax"),
  /** Direct URL to apply for the job */
  applicationUrl: text("applicationUrl").notNull(),
  /** URL to view the job details */
  jobUrl: text("jobUrl"),
  /** Source board name (e.g., 'adzuna', 'google_jobs') */
  sourceBoard: varchar("sourceBoard", { length: 100 }).notNull(),
  postedDate: timestamp("postedDate"),
  isRemote: int("isRemote").default(0),
  /** Job category: ai_consulting, product_management, marketing, general */
  jobCategory: varchar("jobCategory", { length: 50 }),
  /** Experience level: entry, mid, senior, executive */
  experienceLevel: varchar("experienceLevel", { length: 50 }),
  /** Work arrangement: remote, hybrid, onsite */
  workArrangement: varchar("workArrangement", { length: 50 }),
  /** Company size: startup, scaleup, midmarket, enterprise */
  companySize: varchar("companySize", { length: 50 }),
  /** Group ID for deduplication - same job from multiple sources */
  deduplicateGroupId: varchar("deduplicateGroupId", { length: 100 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;

/**
 * Saved jobs table - tracks jobs saved by users
 */
export const savedJobs = mysqlTable("savedJobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavedJob = typeof savedJobs.$inferSelect;
export type InsertSavedJob = typeof savedJobs.$inferInsert;

/**
 * Job applications table - tracks jobs user has applied to
 */
export const jobApplications = mysqlTable("jobApplications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  /** Status: applied, interviewing, rejected, offer */
  status: varchar("status", { length: 50 }).default("applied").notNull(),
  notes: text("notes"),
  appliedDate: timestamp("appliedDate").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobApplication = typeof jobApplications.$inferSelect;
export type InsertJobApplication = typeof jobApplications.$inferInsert;

/**
 * Search history table - tracks user searches
 */
export const searchHistory = mysqlTable("searchHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  query: varchar("query", { length: 500 }).notNull(),
  /** JSON string of filter parameters */
  filters: text("filters"),
  resultCount: int("resultCount"),
  executionTimeMs: int("executionTimeMs"),
  boardsSearched: int("boardsSearched"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SearchHistory = typeof searchHistory.$inferSelect;
export type InsertSearchHistory = typeof searchHistory.$inferInsert;

/**
 * Saved searches table - stores user's saved search configurations
 */
export const savedSearches = mysqlTable("savedSearches", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  query: varchar("query", { length: 500 }).notNull(),
  /** JSON string of filter parameters */
  filters: text("filters"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SavedSearch = typeof savedSearches.$inferSelect;
export type InsertSavedSearch = typeof savedSearches.$inferInsert;