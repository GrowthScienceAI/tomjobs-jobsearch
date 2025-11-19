import { describe, expect, it } from "vitest";
import { searchJSearch } from "./jobSearchService";

describe("JSearch API Integration", () => {
  it("should successfully fetch jobs from JSearch API", async () => {
    const apiKey = process.env.JSEARCH_API_KEY;
    
    if (!apiKey) {
      throw new Error("JSEARCH_API_KEY environment variable is not set");
    }

    const result = await searchJSearch(
      {
        query: "software developer",
        location: "New York",
        page: 1,
      },
      apiKey
    );

    // Verify we got results
    expect(result).toBeDefined();
    expect(result.jobs).toBeDefined();
    expect(Array.isArray(result.jobs)).toBe(true);
    
    // Verify we got at least some jobs
    expect(result.jobs.length).toBeGreaterThan(0);
    
    // Verify each job has required fields including application URL
    result.jobs.forEach((job) => {
      expect(job.externalId).toBeDefined();
      expect(job.title).toBeDefined();
      expect(job.company).toBeDefined();
      expect(job.applicationUrl).toBeDefined();
      expect(job.applicationUrl).toMatch(/^https?:\/\//); // Must be a valid URL
      expect(job.sourceBoard).toBeDefined();
    });

    console.log(`✓ JSearch API returned ${result.jobs.length} jobs`);
    console.log(`✓ First job: ${result.jobs[0]?.title} at ${result.jobs[0]?.company}`);
    console.log(`✓ Application URL: ${result.jobs[0]?.applicationUrl}`);
    console.log(`✓ Source: ${result.jobs[0]?.sourceBoard}`);
  }, 15000); // 15 second timeout for API call
});
