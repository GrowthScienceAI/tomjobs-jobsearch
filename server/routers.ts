import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Job search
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
      .query(async ({ input, ctx }) => {
        const { searchJobs } = await import('./jobSearchService');
        const { createSearchHistory } = await import('./db');
        
        // Get API keys from environment
        const adzunaAppId = process.env.ADZUNA_APP_ID;
        const adzunaAppKey = process.env.ADZUNA_APP_KEY;
        const serpApiKey = process.env.SERPAPI_KEY;

        const result = await searchJobs(
          input,
          adzunaAppId,
          adzunaAppKey,
          serpApiKey
        );

        // Track search history if user is authenticated
        if (ctx.user) {
          await createSearchHistory({
            userId: ctx.user.id,
            query: input.query,
            filters: JSON.stringify(input),
            resultCount: result.jobs.length,
            executionTimeMs: result.executionTimeMs,
            boardsSearched: result.boardsSearched,
          });
        }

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

  // Saved jobs management
  savedJobs: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getSavedJobsForUser, getJobsByIds } = await import('./db');
      const savedJobs = await getSavedJobsForUser(ctx.user.id);
      const jobIds = savedJobs.map(sj => sj.jobId);
      const jobs = await getJobsByIds(jobIds);
      
      return savedJobs.map(sj => ({
        ...sj,
        job: jobs.find(j => j.id === sj.jobId),
      }));
    }),

    save: protectedProcedure
      .input((val: unknown) => {
        const input = val as any;
        return {
          jobData: input.jobData as any,
          notes: input.notes as string | undefined,
        };
      })
      .mutation(async ({ input, ctx }) => {
        const { createJob, saveJobForUser, isJobSavedByUser } = await import('./db');
        
        // First, check if job already exists in our database
        // If not, create it
        const jobResult = await createJob({
          externalId: input.jobData.externalId,
          title: input.jobData.title,
          company: input.jobData.company,
          location: input.jobData.location,
          description: input.jobData.description,
          salaryMin: input.jobData.salaryMin,
          salaryMax: input.jobData.salaryMax,
          applicationUrl: input.jobData.applicationUrl,
          jobUrl: input.jobData.jobUrl,
          sourceBoard: input.jobData.sourceBoard,
          postedDate: input.jobData.postedDate ? new Date(input.jobData.postedDate) : undefined,
          isRemote: input.jobData.isRemote ? 1 : 0,
          jobCategory: input.jobData.jobCategory,
          experienceLevel: input.jobData.experienceLevel,
          workArrangement: input.jobData.workArrangement,
          companySize: input.jobData.companySize,
        });

        const jobId = (jobResult as any).insertId as number;

        // Check if already saved
        const alreadySaved = await isJobSavedByUser(ctx.user.id, jobId);
        if (alreadySaved) {
          return { success: true, alreadySaved: true };
        }

        // Save the job for the user
        await saveJobForUser(ctx.user.id, jobId, input.notes);

        return { success: true, alreadySaved: false };
      }),

    unsave: protectedProcedure
      .input((val: unknown) => {
        const input = val as any;
        return { jobId: input.jobId as number };
      })
      .mutation(async ({ input, ctx }) => {
        const { unsaveJobForUser } = await import('./db');
        await unsaveJobForUser(ctx.user.id, input.jobId);
        return { success: true };
      }),
  }),

  // Job applications tracking
  applications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getJobApplicationsForUser, getJobsByIds } = await import('./db');
      const applications = await getJobApplicationsForUser(ctx.user.id);
      const jobIds = applications.map(app => app.jobId);
      const jobs = await getJobsByIds(jobIds);
      
      return applications.map(app => ({
        ...app,
        job: jobs.find(j => j.id === app.jobId),
      }));
    }),

    create: protectedProcedure
      .input((val: unknown) => {
        const input = val as any;
        return {
          jobData: input.jobData as any,
          status: input.status as string | undefined,
          notes: input.notes as string | undefined,
        };
      })
      .mutation(async ({ input, ctx }) => {
        const { createJob, createJobApplication } = await import('./db');
        
        // Create job if it doesn't exist
        const jobResult = await createJob({
          externalId: input.jobData.externalId,
          title: input.jobData.title,
          company: input.jobData.company,
          location: input.jobData.location,
          description: input.jobData.description,
          salaryMin: input.jobData.salaryMin,
          salaryMax: input.jobData.salaryMax,
          applicationUrl: input.jobData.applicationUrl,
          jobUrl: input.jobData.jobUrl,
          sourceBoard: input.jobData.sourceBoard,
          postedDate: input.jobData.postedDate ? new Date(input.jobData.postedDate) : undefined,
          isRemote: input.jobData.isRemote ? 1 : 0,
          jobCategory: input.jobData.jobCategory,
          experienceLevel: input.jobData.experienceLevel,
          workArrangement: input.jobData.workArrangement,
          companySize: input.jobData.companySize,
        });

        const jobId = (jobResult as any).insertId as number;

        // Create application record
        await createJobApplication({
          userId: ctx.user.id,
          jobId,
          status: input.status || 'applied',
          notes: input.notes,
        });

        return { success: true };
      }),

    updateStatus: protectedProcedure
      .input((val: unknown) => {
        const input = val as any;
        return {
          applicationId: input.applicationId as number,
          status: input.status as string,
          notes: input.notes as string | undefined,
        };
      })
      .mutation(async ({ input }) => {
        const { updateJobApplicationStatus } = await import('./db');
        await updateJobApplicationStatus(
          input.applicationId,
          input.status,
          input.notes
        );
        return { success: true };
      }),
  }),

  // Search history
  searchHistory: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getSearchHistoryForUser } = await import('./db');
      return await getSearchHistoryForUser(ctx.user.id);
    }),
  }),

  // Saved searches
  savedSearches: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const { getSavedSearchesForUser } = await import('./db');
      return await getSavedSearchesForUser(ctx.user.id);
    }),

    create: protectedProcedure
      .input((val: unknown) => {
        const input = val as any;
        return {
          name: input.name as string,
          query: input.query as string,
          filters: input.filters as any,
        };
      })
      .mutation(async ({ input, ctx }) => {
        const { createSavedSearch } = await import('./db');
        await createSavedSearch({
          userId: ctx.user.id,
          name: input.name,
          query: input.query,
          filters: JSON.stringify(input.filters),
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input((val: unknown) => {
        const input = val as any;
        return { searchId: input.searchId as number };
      })
      .mutation(async ({ input, ctx }) => {
        const { deleteSavedSearch } = await import('./db');
        await deleteSavedSearch(input.searchId, ctx.user.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
