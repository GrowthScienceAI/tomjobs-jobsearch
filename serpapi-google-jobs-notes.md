# SerpApi Google Jobs API Documentation Notes

## Base URL
https://serpapi.com/search

## Authentication
- Requires `api_key` parameter in every request
- Need to register at https://serpapi.com/

## Google Jobs Search Endpoint
`GET /search?engine=google_jobs`

Example:
```
https://serpapi.com/search?engine=google_jobs&q=barista+new+york&api_key={YOUR_API_KEY}
```

## Key Parameters
- `engine` - Must be set to "google_jobs"
- `q` - Search query (required)
- `location` - Geographic location (optional, e.g., "New York, NY")
- `gl` - Country code (e.g., "us")
- `hl` - Language code (e.g., "en")
- `next_page_token` - For pagination (up to 10 results per page)
- `chips` - Additional query conditions (deprecated by Google)
- `lrad` - Search radius in kilometers (optional)
- `ltype` - Filter by work from home (deprecated by Google)
- `uds` - Filter parameter (optional)

## Response Format
The API returns JSON with the following structure:

```json
{
  "search_metadata": {
    "id": "...",
    "status": "Success",
    "google_jobs_url": "https://www.google.com/search?q=barista+new+york&udm=8",
    "raw_html_file": "...",
    "total_time_taken": 0.84
  },
  "search_parameters": {
    "q": "barista new york",
    "engine": "google_jobs",
    "google_domain": "google.com"
  },
  "filters": [
    {
      "name": "No degree",
      "link": "...",
      "serpapi_link": "...",
      "uds": "...",
      "q": "barista new york no degree"
    },
    {
      "name": "Date posted",
      "options": [
        {
          "name": "Yesterday",
          "link": "...",
          "serpapi_link": "...",
          "uds": "...",
          "q": "barista new york since yesterday"
        },
        {
          "name": "Last 3 days",
          "link": "...",
          "serpapi_link": "...",
          "uds": "...",
          "q": "barista new york in the last 3 days"
        }
      ]
    },
    {
      "name": "Job type",
      "options": [...]
    }
  ],
  "jobs_results": [
    {
      "title": "Barista",
      "company_name": "Caffe Vita",
      "location": "New York, NY",
      "via": "via ZipRecruiter",
      "description": "Job description...",
      "job_highlights": [...],
      "related_links": [...],
      "extensions": ["23 days ago", "Full-time", "No degree mentioned", "Health insurance", "Dental insurance"],
      "detected_extensions": {
        "posted_at": "23 days ago",
        "schedule_type": "Full-time",
        "qualifications": ["No degree mentioned"],
        "benefits": ["Health insurance", "Dental insurance"]
      },
      "apply_options": [
        {
          "title": "ZipRecruiter",
          "link": "https://www.ziprecruiter.com/..."
        }
      ],
      "job_id": "..."
    }
  ]
}
```

## Important Notes
- `apply_options` array contains the direct links to apply for jobs
- Each job has a `link` field that points to the Google Jobs detail page
- The `apply_options[].link` field contains the actual application URL
- Returns up to 10 results per page
- Use `next_page_token` from `serpapi_pagination` for pagination
- Job data includes: title, company, location, description, salary (if available), posted date, job type
- The `via` field shows the source board (e.g., "via LinkedIn", "via Indeed")

## Key Differences from Adzuna
- Returns Google's aggregated job results from multiple sources
- Provides `apply_options` array with multiple application links
- Has filters for date posted, job type, etc.
- Maximum 10 results per page (vs Adzuna's 20)
- More structured job highlights and extensions
