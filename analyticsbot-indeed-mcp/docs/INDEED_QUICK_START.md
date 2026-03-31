# Indeed MCP Server - Quick Start

Quick reference for getting started with the Indeed Employer MCP Server.

## 🚀 Quick Setup (5 minutes)

### 1. Get Indeed API Credentials

You need to be an **Indeed Partner** to use this API.

1. Apply at: https://partners.indeed.com/
2. Once approved, log in to Partner Console
3. Copy your **Client ID** and **Client Secret**

**Note:** Direct employers must use XML feeds, not this API.

### 2. Add Credentials to Doppler

```bash
# Add to Doppler (recommended)
doppler secrets set INDEED_CLIENT_ID="your_client_id" --project integrity-studio --config dev
doppler secrets set INDEED_CLIENT_SECRET="your_secret" --project integrity-studio --config dev
doppler secrets set INDEED_SOURCE_NAME="your_company_name" --project integrity-studio --config dev
```

Or add to `.env` file:
```bash
INDEED_CLIENT_ID=your_client_id
INDEED_CLIENT_SECRET=your_secret
INDEED_SOURCE_NAME=your_company_name
```

### 3. Test the Server

```bash
# Activate venv and test
source venv/bin/activate
python3 test_indeed_mcp.py
```

### 4. Use with Claude Code

The server is already configured in `.mcp.json` and ready to use!

Just ask Claude naturally:
```
"Create a job posting on Indeed for a Senior Engineer role in Austin, TX"
```

## 📝 Quick Commands

```bash
# Start the server manually
./start_indeed_mcp.sh

# Test the server
python3 test_indeed_mcp.py

# Check credentials
doppler secrets --project integrity-studio --config dev | grep INDEED
```

## 🔧 Available Tools

1. **create_job_posting** - Post a new job
2. **update_job_posting** - Update existing job
3. **expire_job_posting** - Remove a job
4. **list_job_postings** - List all your jobs
5. **health_check** - Verify credentials

## 💡 Common Use Cases

### Post a Job
```
"Post a job on Indeed: Software Engineer, Full-time,
Austin TX, $120k-$180k, job ID: eng-001,
URL: https://careers.mycompany.com/eng-001"
```

### Update a Job
```
"Update job eng-001 on Indeed to change salary to $130k-$190k"
```

### List Jobs
```
"Show me all our active Indeed job postings"
```

### Remove a Job
```
"Remove job eng-001 from Indeed, position has been filled"
```

## ⚠️ Important Notes

### Must-Know Rules

1. **Same IDs Required**: When updating/expiring, use the exact same `job_posting_id` and `source_name` as when created

2. **Real-time Sync**: Update Indeed within 15 minutes of changes on your career site

3. **Data Consistency**: Job data must match your career site exactly

4. **Valid URLs**: Job URLs must link to actual landing pages

5. **2025 Compliance**: Must include Screener Questions and Disposition Data (April 2025 requirement)

### Token Management

- Tokens auto-refresh every hour
- No manual intervention needed
- Use `health_check` to verify token status

## 🐛 Troubleshooting

### "Indeed API not configured"
→ Set environment variables (see step 2 above)

### "OAuth authentication failed"
→ Verify credentials in Partner Console

### "GraphQL errors: DUPLICATE"
→ Job with same ID+source already exists, use update instead

### "GraphQL errors: NOT_FOUND"
→ Job doesn't exist, check ID and source name match

## 📚 Full Documentation

See `INDEED_SETUP_GUIDE.md` for complete documentation including:
- Detailed API reference
- All parameters and options
- Error handling
- Best practices
- Troubleshooting guide

## 🆘 Need Help?

1. Check `INDEED_SETUP_GUIDE.md`
2. Run `python3 test_indeed_mcp.py` for diagnostics
3. Check Indeed Partner Documentation: https://docs.indeed.com/
4. Contact Indeed Partner Support

## 📊 Health Check Example

```bash
# Quick health check
source venv/bin/activate
python3 -c "
from indeed_mcp_server import IndeedMCPServer
server = IndeedMCPServer()
import json
print(json.dumps(server.call_tool('health_check', {}), indent=2))
"
```

Expected output when configured:
```json
{
  "success": true,
  "health": {
    "configured": true,
    "client_id_set": true,
    "client_secret_set": true,
    "source_name": "your_company_name",
    "token_valid": true,
    "token_expires_at": "2025-10-21T20:00:00"
  }
}
```

## 🎯 Next Steps

1. ✅ Set up credentials (see step 2)
2. ✅ Test with `test_indeed_mcp.py`
3. ✅ Try creating a test job
4. ✅ Use with Claude Code for real job postings
5. ✅ Set up monitoring for job sync status

Happy recruiting! 🎉
