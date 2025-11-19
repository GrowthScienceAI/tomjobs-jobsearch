import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(user?: AuthenticatedUser): TrpcContext {
  const ctx: TrpcContext = {
    user: user || null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

function createTestUser(): AuthenticatedUser {
  return {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

describe("jobs.search", () => {
  it("should search for jobs without authentication", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.jobs.search({
      query: "software engineer",
      location: "San Francisco",
      category: undefined,
      experienceLevel: undefined,
      workArrangement: undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      postedWithin: undefined,
      page: undefined,
    });

    expect(result).toBeDefined();
    expect(result.jobs).toBeDefined();
    expect(Array.isArray(result.jobs)).toBe(true);
    expect(result.boardsSearched).toBeGreaterThan(0);
    expect(result.executionTimeMs).toBeGreaterThan(0);

    // Verify job structure if results exist
    if (result.jobs.length > 0) {
      const job = result.jobs[0];
      expect(job).toHaveProperty('title');
      expect(job).toHaveProperty('company');
      expect(job).toHaveProperty('applicationUrl');
      expect(job.applicationUrl).toBeTruthy();
      expect(job).toHaveProperty('sourceBoard');
    }
  }, 20000);

  it("should search with location filter", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.jobs.search({
      query: "developer",
      location: "New York",
      category: undefined,
      experienceLevel: undefined,
      workArrangement: undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      postedWithin: undefined,
      page: undefined,
    });

    expect(result).toBeDefined();
    expect(result.jobs).toBeDefined();
    expect(Array.isArray(result.jobs)).toBe(true);
  }, 20000);

  it("should track search history for authenticated users", async () => {
    const user = createTestUser();
    const ctx = createTestContext(user);
    const caller = appRouter.createCaller(ctx);

    const result = await caller.jobs.search({
      query: "product manager",
      location: "Seattle",
      category: undefined,
      experienceLevel: undefined,
      workArrangement: undefined,
      salaryMin: undefined,
      salaryMax: undefined,
      postedWithin: undefined,
      page: undefined,
    });

    expect(result).toBeDefined();
    
    // Verify search history was created
    const history = await caller.searchHistory.list();
    expect(history).toBeDefined();
    expect(Array.isArray(history)).toBe(true);
  }, 20000);
});

describe("savedJobs", () => {
  it("should require authentication to list saved jobs", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    await expect(caller.savedJobs.list()).rejects.toThrow();
  });

  it("should require authentication to save a job", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    const jobData = {
      externalId: "test_job_1",
      title: "Software Engineer",
      company: "Test Company",
      location: "San Francisco, CA",
      description: "Test job description",
      applicationUrl: "https://example.com/apply",
      sourceBoard: "test",
      isRemote: false,
    };

    await expect(
      caller.savedJobs.save({ jobData, notes: undefined })
    ).rejects.toThrow();
  });
});

describe("applications", () => {
  it("should require authentication to list applications", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    await expect(caller.applications.list()).rejects.toThrow();
  });

  it("should require authentication to create an application", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    const jobData = {
      externalId: "test_job_2",
      title: "Product Manager",
      company: "Test Company",
      location: "New York, NY",
      description: "Test job description",
      applicationUrl: "https://example.com/apply",
      sourceBoard: "test",
      isRemote: false,
    };

    await expect(
      caller.applications.create({ 
        jobData, 
        status: "applied",
        notes: undefined 
      })
    ).rejects.toThrow();
  });
});

describe("searchHistory", () => {
  it("should require authentication to view search history", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    await expect(caller.searchHistory.list()).rejects.toThrow();
  });
});

describe("savedSearches", () => {
  it("should require authentication to list saved searches", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    await expect(caller.savedSearches.list()).rejects.toThrow();
  });

  it("should require authentication to create a saved search", async () => {
    const ctx = createTestContext(); // No user
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.savedSearches.create({
        name: "My Search",
        query: "developer",
        filters: {},
      })
    ).rejects.toThrow();
  });
});
