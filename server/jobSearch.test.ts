import { describe, expect, it } from "vitest";
import { searchAdzuna, searchGoogleJobs } from "./jobSearchService";

describe("Job Search API Integration", () => {
  it("validates Adzuna API credentials with a simple search", async () => {
    const adzunaAppId = process.env.ADZUNA_APP_ID;
    const adzunaAppKey = process.env.ADZUNA_APP_KEY;

    expect(adzunaAppId).toBeDefined();
    expect(adzunaAppKey).toBeDefined();

    const result = await searchAdzuna(
      { query: "developer", location: "New York" },
      adzunaAppId!,
      adzunaAppKey!
    );

    // Should return some results or at least not error
    expect(result).toBeDefined();
    expect(result.jobs).toBeDefined();
    expect(Array.isArray(result.jobs)).toBe(true);
    
    // If we get results, verify they have required fields
    if (result.jobs.length > 0) {
      const job = result.jobs[0];
      expect(job).toHaveProperty('title');
      expect(job).toHaveProperty('company');
      expect(job).toHaveProperty('applicationUrl');
      expect(job.applicationUrl).toBeTruthy();
    }
  }, 15000); // 15 second timeout

  it("validates SerpApi credentials with a simple search", async () => {
    const serpApiKey = process.env.SERPAPI_KEY;

    expect(serpApiKey).toBeDefined();

    const result = await searchGoogleJobs(
      { query: "software engineer", location: "San Francisco" },
      serpApiKey!
    );

    // Should return some results or at least not error
    expect(result).toBeDefined();
    expect(result.jobs).toBeDefined();
    expect(Array.isArray(result.jobs)).toBe(true);
    
    // If we get results, verify they have required fields
    if (result.jobs.length > 0) {
      const job = result.jobs[0];
      expect(job).toHaveProperty('title');
      expect(job).toHaveProperty('company');
      expect(job).toHaveProperty('applicationUrl');
      expect(job.applicationUrl).toBeTruthy();
    }
  }, 15000); // 15 second timeout
});
