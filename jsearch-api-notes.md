# JSearch API Research Notes

**Source:** https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch

## Overview
JSearch by OpenWeb Ninja is a comprehensive jobs API that aggregates job postings from Google for Jobs, which includes:
- **LinkedIn**
- **Indeed**
- **Glassdoor**
- **ZipRecruiter**
- **Monster**
- All other public job sites on the web

## Key Features
- Real-time job postings and salary data from Google for Jobs (largest job aggregate)
- 40+ job data points per posting including:
  - Job title, description
  - Required experience, education, skills
  - Job location, expiration
  - **Application links**
- Extensive filtering support (posting date, job title, location, remote jobs, requirements, employer, etc.)

## Pricing Plans
- **BASIC**: $0.00/mo - 200 free monthly requests (hard-limited, no credit card)
- **PRO**: $25.00/mo
- **ULTRA**: $75.00/mo
- **MEGA**: $150.00/mo

Note: Free plans are rate limited to 1000 requests per hour (RapidAPI requirement)

## Endpoints
1. **GET /search** - Search for jobs across all public job sites
2. **GET /job-details** - Get full job details by ID (includes employer reviews, additional application links, estimated salaries)
3. **GET /estimated-salary** - Get salary estimates for job title + location
4. **GET /company-job-salary** - Get salary in specific company per job title

## Authentication
- Uses RapidAPI headers:
  - `X-RapidAPI-Host: jsearch.p.rapidapi.com`
  - `X-RapidAPI-Key: [your-api-key]`

## Response Structure
```json
{
    "status": "OK",
    "request_id": "...",
    "data": {...}
}
```

## Advantages for Our Use Case
1. **Includes LinkedIn and Indeed** - Major sources we wanted to add
2. **Free tier available** - 200 requests/month to test
3. **Direct application links** - Meets requirement for real job posting URLs
4. **Aggregates Google for Jobs** - Already includes data from 60+ job boards
5. **Well-maintained** - 43,873 subscribers, 9.9 popularity rating

## Integration Considerations
- Would replace or complement existing Adzuna + SerpApi setup
- Since JSearch uses Google for Jobs (same as our SerpApi integration), we might get duplicate results
- Could potentially replace both current APIs with just JSearch
- Need to test if JSearch provides better coverage than our current setup

## Next Steps
1. Sign up for free BASIC plan
2. Test the /search endpoint to see response format
3. Compare results with current Adzuna + SerpApi results
4. Check if application URLs are consistently provided
5. Evaluate if it's worth adding as third source or replacing existing sources
