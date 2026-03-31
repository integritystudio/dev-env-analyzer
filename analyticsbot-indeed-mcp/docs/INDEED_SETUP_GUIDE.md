# Indeed Employer MCP Server Setup Guide

This guide will help you set up the Indeed Employer MCP Server to manage job postings on Indeed through AI assistants.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Getting Indeed API Credentials](#getting-indeed-api-credentials)
4. [Configuration](#configuration)
5. [Available Tools](#available-tools)
6. [Usage Examples](#usage-examples)
7. [Troubleshooting](#troubleshooting)

## Overview

The Indeed Employer MCP Server provides AI assistants with the ability to:

- **Create job postings** on Indeed
- **Update existing job postings**
- **Expire/remove job postings**
- **List active job postings**
- **Manage OAuth authentication** with automatic token refresh

This server uses Indeed's Job Sync GraphQL API and is designed for ATS (Applicant Tracking System) partners and recruiters.

## Prerequisites

### System Requirements

- Python 3.7 or higher
- Access to Indeed Partner Program (see below)
- Active internet connection

### Python Dependencies

The server requires the following Python packages (already in `requirements.txt`):

```bash
pip install requests>=2.28.0
```

### Indeed Partner Program Access

**IMPORTANT:** The Indeed Job Sync API is **only available to Indeed partners**, not direct employers.

- **ATS Partners**: Can use the Job Sync API
- **Direct Employers**: Must use XML feeds instead

To become an Indeed partner:

1. Visit the [Indeed Partner Program](https://partners.indeed.com/)
2. Apply for partnership
3. Once approved, you'll get access to Partner Console
4. In Partner Console, create an app to get OAuth credentials

## Getting Indeed API Credentials

### Step 1: Access Partner Console

1. Log in to [Indeed Partner Console](https://partners.indeed.com/)
2. Navigate to your app dashboard

### Step 2: Get OAuth Credentials

1. In Partner Console, find your app
2. Copy your **Client ID** and **Client Secret**
3. Keep these credentials secure

### Step 3: Set Source Name

The "source name" is an identifier for your integration. Choose a meaningful name like:
- Your company name: `"acme-recruiting"`
- Your ATS name: `"recruiter-pro"`
- Default: `"default"`

**Important:** Once you set a source name for a job posting, you must use the same source name for all future updates and when expiring that job.

## Configuration

### Option 1: Using Doppler (Recommended)

If you're already using Doppler for secrets management:

```bash
# Add Indeed credentials to Doppler
doppler secrets set INDEED_CLIENT_ID="your_client_id_here" --project integrity-studio --config dev
doppler secrets set INDEED_CLIENT_SECRET="your_client_secret_here" --project integrity-studio --config dev
doppler secrets set INDEED_SOURCE_NAME="your_source_name" --project integrity-studio --config dev

# Run with Doppler
doppler run -- python3 indeed_mcp_server.py
```

### Option 2: Using Environment Variables

Add to your `.env` file:

```bash
INDEED_CLIENT_ID=your_client_id_here
INDEED_CLIENT_SECRET=your_client_secret_here
INDEED_SOURCE_NAME=your_source_name
```

Then load it:

```bash
source .env
python3 indeed_mcp_server.py
```

### Option 3: Direct Export

```bash
export INDEED_CLIENT_ID="your_client_id_here"
export INDEED_CLIENT_SECRET="your_client_secret_here"
export INDEED_SOURCE_NAME="your_source_name"
python3 indeed_mcp_server.py
```

## Available Tools

The Indeed MCP Server provides the following tools:

### 1. create_job_posting

Create a new job posting on Indeed.

**Required Parameters:**
- `job_posting_id` (string): Unique ID in your system
- `title` (string): Job title
- `description` (string): Full job description (HTML allowed)
- `company_name` (string): Company name
- `location` (object): Job location with city, state, country, postal_code
- `job_url` (string): URL to job on your career site

**Optional Parameters:**
- `employment_type` (string): FULL_TIME, PART_TIME, CONTRACT, TEMPORARY, INTERNSHIP
- `salary` (object): min, max, currency
- `source_name` (string): Override default source name

**Example:**
```json
{
  "job_posting_id": "job-12345",
  "title": "Senior Software Engineer",
  "description": "<p>We're looking for an experienced software engineer...</p>",
  "company_name": "Acme Corp",
  "location": {
    "city": "Austin",
    "state": "TX",
    "country": "US",
    "postal_code": "78701"
  },
  "employment_type": "FULL_TIME",
  "salary": {
    "min": 120000,
    "max": 180000,
    "currency": "USD"
  },
  "job_url": "https://careers.acme.com/jobs/12345"
}
```

### 2. update_job_posting

Update an existing job posting. Uses the same parameters as `create_job_posting`.

**Important:** You must provide:
- Same `job_posting_id` as original
- Same `source_name` as original
- All required fields (even if unchanged)

### 3. expire_job_posting

Remove a job posting from Indeed.

**Required Parameters:**
- `job_posting_id` (string): ID of job to expire
- `source_name` (string): Must match original (optional if using default)

**Example:**
```json
{
  "job_posting_id": "job-12345"
}
```

### 4. list_job_postings

List active job postings.

**Optional Parameters:**
- `source_name` (string): Filter by source
- `limit` (integer): Max results (default: 50, max: 100)

**Returns:**
```json
{
  "success": true,
  "job_postings": [
    {
      "job_posting_id": "job-12345",
      "title": "Senior Software Engineer",
      "location": {...},
      "status": "ACTIVE",
      "created_at": "2025-10-21T10:00:00Z",
      "updated_at": "2025-10-21T10:00:00Z"
    }
  ],
  "has_next_page": false,
  "count": 1
}
```

### 5. health_check

Check if Indeed API credentials are configured and valid.

**Returns:**
```json
{
  "success": true,
  "health": {
    "configured": true,
    "client_id_set": true,
    "client_secret_set": true,
    "source_name": "default",
    "token_valid": true,
    "token_expires_at": "2025-10-21T11:00:00"
  }
}
```

## Usage Examples

### Using with Claude Code

Once configured in `.mcp.json`, you can use natural language with Claude:

**Example 1: Create a job posting**
```
"Create a job posting on Indeed for a Senior Data Scientist position at our company.
The job is in San Francisco, full-time, salary range $150k-$200k.
Use job ID 'ds-2025-001' and link to https://careers.mycompany.com/ds-2025-001"
```

**Example 2: Update a job**
```
"Update job posting ds-2025-001 on Indeed to change the salary range to $160k-$210k"
```

**Example 3: List jobs**
```
"Show me all our active job postings on Indeed"
```

**Example 4: Remove a job**
```
"The position ds-2025-001 has been filled, please remove it from Indeed"
```

### Direct API Testing

You can test the MCP server directly:

```bash
# Start the server
python3 indeed_mcp_server.py

# In another terminal, send test request
echo '{"jsonrpc":"2.0","method":"initialize","params":{},"id":1}' | python3 indeed_mcp_server.py
```

## Best Practices

### 1. Job Data Synchronization

- **Real-time updates**: Send changes to Indeed within 15 minutes of updates on your career site
- **Data consistency**: Ensure job data in API matches your career site exactly
- **URL validity**: Job URLs must link to valid landing pages with matching descriptions

### 2. Source Name Management

- Use a consistent source name across all job postings
- Don't change source names for existing jobs
- Consider using different source names for different clients (if ATS)

### 3. Job Posting IDs

- Use unique, stable IDs that don't change
- IDs should be unique within your system
- Indeed uses `job_posting_id` + `source_name` for deduplication

### 4. Error Handling

- Check API responses for errors
- Handle OAuth token expiration (automatic in this server)
- Retry failed requests after fixing issues

### 5. Compliance (2025 Requirements)

As of April 2025, all Indeed Apply integrations must include:
- **Screener Questions** capabilities
- **EEO questions** (for US employers)
- **Disposition Data** tracking

## Troubleshooting

### Common Issues

#### 1. "Indeed API not configured" Error

**Problem:** Environment variables not set

**Solution:**
```bash
# Check if variables are set
echo $INDEED_CLIENT_ID
echo $INDEED_CLIENT_SECRET

# Set them if missing
export INDEED_CLIENT_ID="your_id"
export INDEED_CLIENT_SECRET="your_secret"
```

#### 2. "OAuth authentication failed" Error

**Problem:** Invalid credentials or expired app

**Solution:**
- Verify credentials in Partner Console
- Ensure your app is active
- Check that you're using Client Credentials flow
- Verify your IP isn't blocked

#### 3. "GraphQL errors" Response

**Common GraphQL errors:**
- `INVALID_INPUT`: Missing required fields or invalid data
- `DUPLICATE`: Job already exists with same ID + source name
- `NOT_FOUND`: Job doesn't exist (for updates/expires)
- `UNAUTHORIZED`: Token invalid or expired

**Solution:**
- Read error message carefully
- Verify all required fields are present
- Check job_posting_id and source_name match original

#### 4. Token Expiration

**Problem:** Tokens expire after 1 hour

**Solution:** The server handles this automatically, but you can:
- Check token status with `health_check` tool
- Manually trigger refresh by making any API call

#### 5. "Job not found" When Updating

**Problem:** Trying to update with wrong source_name or job_posting_id

**Solution:**
- Use exact same `job_posting_id` as when created
- Use exact same `source_name` as when created
- Use `list_job_postings` to find correct IDs

### Debugging Tips

1. **Enable verbose logging:**
```bash
# Set log level to DEBUG
export LOG_LEVEL=DEBUG
python3 indeed_mcp_server.py
```

2. **Test OAuth separately:**
```python
from indeed_mcp_server import IndeedAuthManager

auth = IndeedAuthManager("client_id", "client_secret")
token = auth.get_access_token()
print(f"Token: {token}")
```

3. **Validate job data:**
- Ensure URLs are accessible
- Check HTML in descriptions is valid
- Verify location data is complete

## API Rate Limits

Indeed doesn't publish specific rate limits, but best practices:

- Don't exceed 10 requests per second
- Use batch operations when possible
- Implement exponential backoff for retries
- Cache job listing results when appropriate

## Additional Resources

- [Indeed Partner Documentation](https://docs.indeed.com/)
- [Job Sync API Guide](https://docs.indeed.com/job-sync-api/job-sync-api-guide)
- [GraphQL at Indeed](https://docs.indeed.com/getstarted/graphql-at-indeed)
- [Partner Console](https://partners.indeed.com/)

## Support

For issues with:

- **This MCP Server**: Open an issue in this repository
- **Indeed API**: Contact Indeed Partner Support
- **Partner Program**: Contact your Indeed Partner Manager

## License

This Indeed MCP Server is part of AnalyticsBot and follows the same license terms.
