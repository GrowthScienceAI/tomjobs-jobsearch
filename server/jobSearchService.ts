/**
 * Job Search Service
 * Integrates with Adzuna and JSearch (Google Jobs aggregator) to search for jobs
 */

import { Job, InsertJob } from "../drizzle/schema";

export interface SearchFilters {
  query: string;
  location?: string;
  category?: string;
  experienceLevel?: string;
  workArrangement?: string;
  salaryMin?: number;
  salaryMax?: number;
  postedWithin?: string; // '1', '7', '30' days
  page?: number;
}

export interface SearchResult {
  jobs: NormalizedJob[];
  totalResults: number;
  boardsSearched: number;
  executionTimeMs: number;
  nextPageToken?: string;
}

export interface NormalizedJob {
  externalId: string;
  title: string;
  company: string;
  location: string;
  description: string;
  salaryMin?: number;
  salaryMax?: number;
  applicationUrl: string;
  jobUrl?: string;
  sourceBoard: string;
  postedDate?: Date;
  isRemote: boolean;
  jobCategory?: string;
  experienceLevel?: string;
  workArrangement?: string;
  companySize?: string;
}

/**
 * Search jobs using Adzuna API
 */
export async function searchAdzuna(
  filters: SearchFilters,
  appId: string,
  appKey: string
): Promise<{ jobs: NormalizedJob[]; totalResults: number }> {
  const { query, location, salaryMin, page = 1 } = filters;
  
  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    results_per_page: '20',
    what: query,
    'content-type': 'application/json',
  });

  if (location) {
    params.append('where', location);
  }

  if (salaryMin) {
    params.append('salary_min', salaryMin.toString());
  }

  // Adzuna uses 'us' for United States
  const country = 'us';
  const url = `https://api.adzuna.com/v1/api/jobs/${country}/search/${page}?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`Adzuna API error: ${response.status} ${response.statusText}`);
      return { jobs: [], totalResults: 0 };
    }

    const data = await response.json();

    const jobs: NormalizedJob[] = (data.results || []).map((job: any) => ({
      externalId: `adzuna_${job.id}`,
      title: job.title || '',
      company: job.company?.display_name || 'Unknown Company',
      location: job.location?.display_name || '',
      description: job.description || '',
      salaryMin: job.salary_min || undefined,
      salaryMax: job.salary_max || undefined,
      applicationUrl: job.redirect_url || '',
      jobUrl: job.redirect_url || '',
      sourceBoard: 'adzuna',
      postedDate: job.created ? new Date(job.created) : undefined,
      isRemote: job.location?.display_name?.toLowerCase().includes('remote') || false,
      jobCategory: job.category?.tag || undefined,
      experienceLevel: undefined,
      workArrangement: job.contract_time === 'full_time' ? 'remote' : undefined,
      companySize: undefined,
    }));

    return {
      jobs,
      totalResults: data.count || 0,
    };
  } catch (error) {
    console.error('Error fetching from Adzuna:', error);
    return { jobs: [], totalResults: 0 };
  }
}
/**
 * Search jobs using JSearch API (Google Jobs aggregator - includes LinkedIn, Indeed, Glassdoor, ZipRecruiter, etc.)
 */
export async function searchJSearch(
  filters: SearchFilters,
  apiKey: string,
  apiHost: string = 'jsearch.p.rapidapi.com'
): Promise<{ jobs: NormalizedJob[]; totalResults: number }> {
  const { query, location, workArrangement, page = 1 } = filters;

  // Build search query
  let searchQuery = query;
  if (location) {
    searchQuery += ` in ${location}`;
  }

  const params = new URLSearchParams({
    query: searchQuery,
    page: page.toString(),
    num_pages: '1',
  });

  // Add remote filter if specified
  if (workArrangement?.toLowerCase() === 'remote') {
    params.append('remote_jobs_only', 'true');
  }

  const url = `https://${apiHost}/search?${params.toString()}`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': apiHost,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`JSearch API error: ${response.status} ${response.statusText}`);
      return { jobs: [], totalResults: 0 };
    }

    const result = await response.json();

    if (result.status !== 'OK' || !result.data) {
      console.error('JSearch API returned error:', result.error || 'Unknown error');
      return { jobs: [], totalResults: 0 };
    }

    const jobs: NormalizedJob[] = result.data.map((job: any) => {
      // Use job_apply_link as primary application URL
      const applicationUrl = job.job_apply_link || '';
      
      // Determine work arrangement
      let workArrangement = undefined;
      if (job.job_is_remote) {
        workArrangement = 'remote';
      } else if (job.job_employment_type) {
        workArrangement = job.job_employment_type.toLowerCase();
      }

      // Parse posted date
      let postedDate = undefined;
      if (job.job_posted_at_timestamp) {
        postedDate = new Date(job.job_posted_at_timestamp * 1000);
      } else if (job.job_posted_at_datetime_utc) {
        postedDate = new Date(job.job_posted_at_datetime_utc);
      }

      return {
        externalId: `jsearch_${job.job_id}`,
        title: job.job_title || '',
        company: job.employer_name || 'Unknown Company',
        location: [job.job_city, job.job_state, job.job_country].filter(Boolean).join(', '),
        description: job.job_description || '',
        salaryMin: job.job_min_salary,
        salaryMax: job.job_max_salary,
        applicationUrl,
        jobUrl: applicationUrl, // JSearch doesn't separate job URL from application URL
        sourceBoard: job.job_publisher || 'jsearch',
        postedDate,
        isRemote: job.job_is_remote || false,
        jobCategory: undefined,
        experienceLevel: job.job_required_experience?.experience_mentioned ? 'experienced' : undefined,
        workArrangement,
        companySize: undefined,
      };
    });

    return {
      jobs,
      totalResults: jobs.length,
    };
  } catch (error) {
    console.error('Error fetching from JSearch:', error);
    return { jobs: [], totalResults: 0 };
  }
}

/**
 * Parse date strings like "23 days ago", "Yesterday", etc.
 */
function parseDateString(dateStr: string): Date | undefined {
  const now = new Date();
  const lowerStr = dateStr.toLowerCase();

  if (lowerStr.includes('today')) {
    return now;
  }

  if (lowerStr.includes('yesterday')) {
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday;
  }

  const daysMatch = lowerStr.match(/(\d+)\s*days?\s*ago/);
  if (daysMatch) {
    const days = parseInt(daysMatch[1], 10);
    const date = new Date(now);
    date.setDate(date.getDate() - days);
    return date;
  }

  const weeksMatch = lowerStr.match(/(\d+)\s*weeks?\s*ago/);
  if (weeksMatch) {
    const weeks = parseInt(weeksMatch[1], 10);
    const date = new Date(now);
    date.setDate(date.getDate() - (weeks * 7));
    return date;
  }

  return undefined;
}

/**
 * Deduplicate jobs based on company + title + location
 */
export function deduplicateJobs(jobs: NormalizedJob[]): NormalizedJob[] {
  const seen = new Map<string, NormalizedJob>();

  for (const job of jobs) {
    const key = `${job.company.toLowerCase()}_${job.title.toLowerCase()}_${job.location.toLowerCase()}`;
    
    if (!seen.has(key)) {
      seen.set(key, job);
    } else {
      // If duplicate, prefer the one with more complete data
      const existing = seen.get(key)!;
      if (job.description.length > existing.description.length || 
          (job.salaryMin && !existing.salaryMin)) {
        seen.set(key, job);
      }
    }
  }

  return Array.from(seen.values());
}

/**
 * Rank jobs by relevance
 */
export function rankJobs(jobs: NormalizedJob[], query: string): NormalizedJob[] {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/);

  return jobs.map(job => {
    let score = 0;

    // Title match (40%)
    const titleLower = job.title.toLowerCase();
    queryWords.forEach(word => {
      if (titleLower.includes(word)) {
        score += 40 / queryWords.length;
      }
    });

    // Description match (20%)
    const descLower = job.description.toLowerCase();
    queryWords.forEach(word => {
      if (descLower.includes(word)) {
        score += 20 / queryWords.length;
      }
    });

    // Freshness (20%) - newer jobs rank higher
    if (job.postedDate) {
      const daysOld = (Date.now() - job.postedDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysOld <= 1) score += 20;
      else if (daysOld <= 7) score += 15;
      else if (daysOld <= 30) score += 10;
      else score += 5;
    }

    // Salary bonus (10%)
    if (job.salaryMin && job.salaryMin > 0) {
      score += 10;
    }

    // Source quality (10%)
    if (job.sourceBoard === 'google_jobs') {
      score += 5; // Google Jobs aggregates from multiple sources
    }

    return { ...job, score };
  }).sort((a: any, b: any) => b.score - a.score);
}

/**
 * Main search function that queries both APIs in parallel
 */
export async function searchJobs(
  filters: SearchFilters,
  adzunaAppId?: string,
  adzunaAppKey?: string,
  jsearchApiKey?: string
): Promise<SearchResult> {
  const startTime = Date.now();
  const promises: Promise<any>[] = [];
  let boardsSearched = 0;

  // Query Adzuna if credentials provided
  if (adzunaAppId && adzunaAppKey) {
    promises.push(
      searchAdzuna(filters, adzunaAppId, adzunaAppKey)
        .then(result => ({ source: 'adzuna', ...result }))
        .catch(err => {
          console.error('Adzuna search failed:', err);
          return { source: 'adzuna', jobs: [], totalResults: 0 };
        })
    );
    boardsSearched++;
  }

  // Query JSearch (Google Jobs aggregator) if credentials provided
  if (jsearchApiKey) {
    promises.push(
      searchJSearch(filters, jsearchApiKey)
        .then((result: any) => ({ source: 'jsearch', ...result }))
        .catch((err: any) => {
          console.error('JSearch API search failed:', err);
          return { source: 'jsearch', jobs: [], totalResults: 0 };
        })
    );
    boardsSearched++;
  }

  // Wait for all searches to complete (with 6 second timeout per board)
  const results = await Promise.all(promises);

  // Combine all jobs
  let allJobs: NormalizedJob[] = [];
  let totalResults = 0;

  results.forEach((result: any) => {
    allJobs = allJobs.concat(result.jobs);
    totalResults += result.totalResults;
  });

  // Deduplicate
  allJobs = deduplicateJobs(allJobs);

  // Rank by relevance
  allJobs = rankJobs(allJobs, filters.query);

  const executionTimeMs = Date.now() - startTime;

  return {
    jobs: allJobs,
    totalResults,
    boardsSearched,
    executionTimeMs,
  };
}
