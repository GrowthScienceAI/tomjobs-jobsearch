import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

export const appRouter = router({
  system: systemRouter,

  // Job search - public, no authentication required
  jobs: router({
    search: publicProcedure
      .input((val: unknown) => {
        const input = val as any;
        return {
          query: input.query as string,
          location: input.location as string | undefined,
          category: input.category as string | undefined,
          experienceLevel: input.experienceLevel as string | undefined,
          workArrangement: input.workArrangement as string | undefined,
          salaryMin: input.salaryMin as number | undefined,
          salaryMax: input.salaryMax as number | undefined,
          postedWithin: input.postedWithin as string | undefined,
          page: input.page as number | undefined,
        };
      })
      .query(async ({ input }) => {
        const { searchJobs } = await import('./jobSearchService');
        
        // Get API keys from environment
        const adzunaAppId = process.env.ADZUNA_APP_ID;
        const adzunaAppKey = process.env.ADZUNA_APP_KEY;
        const jsearchApiKey = process.env.JSEARCH_API_KEY;

        const result = await searchJobs(
          input,
          adzunaAppId,
          adzunaAppKey,
          jsearchApiKey
        );

        return result;
      }),

    getById: publicProcedure
      .input((val: unknown) => {
        const input = val as any;
        return { jobId: input.jobId as number };
      })
      .query(async ({ input }) => {
        const { getJobById } = await import('./db');
        return await getJobById(input.jobId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
