# JSearch API Response Structure

**Source:** https://www.openwebninja.com/api/jsearch

## Key Fields for Our Integration

### Application URL Fields
- **`job_apply_link`** - Primary application link (string)
- **`apply_options`** - Array of alternative application links with publishers
  - Each option contains:
    - `publisher` - Job board name (LinkedIn, Monster, ZipRecruiter, etc.)
    - `apply_link` - Direct URL to apply
    - `is_direct` - Boolean indicating if it's a direct application

### Job Information Fields
- `job_id` - Unique identifier
- `job_title` - Job title
- `job_description` - Full job description
- `employer_name` - Company name
- `employer_logo` - Company logo URL
- `employer_website` - Company website
- `job_publisher` - Original job board (LinkedIn, Indeed, etc.)

### Location Fields
- `job_city` - City
- `job_state` - State code
- `job_country` - Country code
- `job_latitude` - Latitude coordinate
- `job_longitude` - Longitude coordinate
- `job_is_remote` - Boolean for remote work

### Employment Details
- `job_employment_type` - FULLTIME, PARTTIME, CONTRACTOR, INTERN
- `job_posted_at_timestamp` - Unix timestamp
- `job_posted_at_datetime_utc` - ISO datetime string
- `job_offer_expiration_datetime_utc` - Expiration date
- `job_required_experience` - Object with experience requirements
- `job_required_education` - Object with education requirements
- `job_highlights` - Object with Qualifications, Responsibilities, Benefits

### Salary Information
- `job_min_salary` - Minimum salary (if available)
- `job_max_salary` - Maximum salary (if available)
- `job_salary_currency` - Currency code
- `job_salary_period` - YEAR, MONTH, HOUR

## Example Response Structure
```json
{
    "status": "OK",
    "request_id": "...",
    "data": [
        {
            "job_id": "t-AKAI-wU29Jup6MAAAAAA==",
            "employer_name": "Intetics",
            "job_title": "Senior Node.js Developer",
            "job_apply_link": "https://www.linkedin.com/jobs/view/...",
            "apply_options": [
                {
                    "publisher": "LinkedIn",
                    "apply_link": "https://www.linkedin.com/jobs/view/...",
                    "is_direct": false
                },
                {
                    "publisher": "Monster",
                    "apply_link": "https://www.monster.com/job-openings/...",
                    "is_direct": true
                }
            ],
            "job_description": "...",
            "job_is_remote": false,
            "job_city": "New York",
            "job_state": "NY",
            "job_country": "US"
        }
    ]
}
```

## API Endpoint
**Base URL:** `https://jsearch.p.rapidapi.com`
**Search Endpoint:** `GET /search`

### Query Parameters
- `query` (required) - Search query (e.g., "Node.js developer in New York")
- `page` - Page number (default: 1)
- `num_pages` - Number of pages to return (default: 1, max: 20)
- `date_posted` - Filter by posting date (all, today, 3days, week, month)
- `remote_jobs_only` - Boolean to filter remote jobs
- `employment_types` - Comma-separated list (FULLTIME, CONTRACTOR, PARTTIME, INTERN)
- `job_requirements` - Comma-separated list (under_3_years_experience, more_than_3_years_experience, no_experience, no_degree)

## Integration Notes
1. Use `job_apply_link` as the primary application URL
2. Can display `apply_options` to give users multiple application choices
3. `job_publisher` shows which job board originally posted the job (LinkedIn, Indeed, etc.)
4. Response includes comprehensive job data (40+ fields)
5. All application links are direct URLs to job postings
