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

  it("should return valid job results with application URLs", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.jobs.search({
      query: "software developer",
      location: "Austin",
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
    
    // Verify all jobs have application URLs
    if (result.jobs.length > 0) {
      result.jobs.forEach(job => {
        expect(job.applicationUrl).toBeTruthy();
        expect(job.applicationUrl).toMatch(/^https?:\/\//);
      });
    }
  }, 20000);
});


