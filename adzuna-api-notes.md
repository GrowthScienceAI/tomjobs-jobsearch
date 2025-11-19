# Adzuna API Documentation Notes

## Base URL
https://api.adzuna.com/v1/api

## Authentication
- Requires `app_id` and `app_key` parameters in every request
- Need to register at https://developer.adzuna.com/register

## Job Search Endpoint
`GET /jobs/{country}/search/{page}`

Example:
```
https://api.adzuna.com/v1/api/jobs/gb/search/1?app_id={YOUR_APP_ID}&app_key={YOUR_APP_KEY}&results_per_page=20&what=javascript%20developer&content-type=application/json
```

## Key Parameters
- `what` - Keywords to search for
- `what_exclude` - Keywords to exclude
- `where` - Location filter
- `results_per_page` - Number of results (default 20)
- `salary_min` - Minimum salary filter
- `salary_max` - Maximum salary filter
- `full_time` - Filter for full-time positions (1 or 0)
- `permanent` - Filter for permanent positions (1 or 0)
- `sort_by` - Sort results (e.g., 'salary', 'date', 'relevance')
- `page` - Page number for pagination

## Response Format
```json
{
  "results": [
    {
      "id": "129698749",
      "title": "Javascript Developer",
      "company": {
        "display_name": "Company Name"
      },
      "location": {
        "display_name": "City, Region",
        "area": ["UK", "South East England", "Buckinghamshire", "Marlow"]
      },
      "description": "Job description snippet...",
      "created": "2013-11-08T18:07:39Z",
      "salary_min": 50000,
      "salary_max": 55000,
      "salary_is_predicted": 0,
      "redirect_url": "http://adzuna.co.uk/jobs/land/ad/129698749...",
      "contract_type": "permanent",
      "contract_time": "full_time",
      "category": {
        "label": "IT Jobs",
        "tag": "it-jobs"
      },
      "latitude": 51.571999,
      "longitude": -0.776902
    }
  ]
}
```

## Important Notes
- `redirect_url` is the direct link to apply for the job
- Description is a snippet, not full text
- Supports multiple countries (gb, us, etc.)
- Returns JSON by default
