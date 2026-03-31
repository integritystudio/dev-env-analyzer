#!/usr/bin/env python3
"""
Test script for Indeed MCP Server

This script helps you test the Indeed MCP Server without needing to integrate
it with an MCP client first.
"""

import json
import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))

from indeed_mcp import IndeedMCPServer


def print_separator():
    print("\n" + "="*80 + "\n")


def test_health_check(server):
    """Test the health check endpoint"""
    print("Testing health_check...")
    result = server.call_tool("health_check", {})
    print(json.dumps(result, indent=2))
    return result.get("success", False)


def test_list_tools(server):
    """Test listing available tools"""
    print("Testing tools/list...")
    tools = server.get_tools()
    print(f"Found {len(tools)} tools:")
    for tool in tools:
        print(f"  - {tool['name']}: {tool['description']}")
    return True


def test_create_job_posting(server):
    """Test creating a job posting (dry run - requires real credentials)"""
    print("Testing create_job_posting (requires valid credentials)...")

    test_job = {
        "job_posting_id": "test-job-001",
        "title": "Senior Software Engineer",
        "description": "<p>We're looking for an experienced software engineer to join our team.</p>",
        "company_name": "Test Company Inc",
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
        "job_url": "https://example.com/jobs/test-001"
    }

    result = server.call_tool("create_job_posting", test_job)
    print(json.dumps(result, indent=2))
    return result.get("success", False)


def test_list_job_postings(server):
    """Test listing job postings (requires valid credentials)"""
    print("Testing list_job_postings (requires valid credentials)...")

    result = server.call_tool("list_job_postings", {"limit": 10})
    print(json.dumps(result, indent=2))
    return result.get("success", False)


def interactive_menu(server):
    """Interactive test menu"""
    while True:
        print_separator()
        print("Indeed MCP Server Test Menu")
        print_separator()
        print("1. Health Check")
        print("2. List Available Tools")
        print("3. List Job Postings")
        print("4. Create Test Job Posting")
        print("5. Expire Job Posting")
        print("6. Run All Tests")
        print("0. Exit")
        print_separator()

        choice = input("Enter your choice: ").strip()

        print_separator()

        if choice == "0":
            print("Exiting...")
            break
        elif choice == "1":
            test_health_check(server)
        elif choice == "2":
            test_list_tools(server)
        elif choice == "3":
            test_list_job_postings(server)
        elif choice == "4":
            test_create_job_posting(server)
        elif choice == "5":
            job_id = input("Enter job_posting_id to expire: ").strip()
            result = server.call_tool("expire_job_posting", {"job_posting_id": job_id})
            print(json.dumps(result, indent=2))
        elif choice == "6":
            print("Running all tests...\n")
            test_list_tools(server)
            print_separator()
            test_health_check(server)
            print_separator()
            if input("Do you want to test live API calls? (y/n): ").lower() == 'y':
                test_list_job_postings(server)
        else:
            print("Invalid choice. Please try again.")


def main():
    """Main test function"""
    print_separator()
    print("Indeed MCP Server Test Suite")
    print_separator()

    # Check for credentials
    client_id = os.getenv('INDEED_CLIENT_ID')
    client_secret = os.getenv('INDEED_CLIENT_SECRET')

    if not client_id or not client_secret:
        print("⚠️  WARNING: Indeed credentials not found in environment variables")
        print("Some tests will fail without valid credentials.")
        print("\nTo set credentials:")
        print("  export INDEED_CLIENT_ID='your_client_id'")
        print("  export INDEED_CLIENT_SECRET='your_client_secret'")
        print("  export INDEED_SOURCE_NAME='your_source_name'")
        print_separator()

        if input("Continue anyway? (y/n): ").lower() != 'y':
            print("Exiting...")
            return

    # Initialize server
    print("\nInitializing Indeed MCP Server...")
    server = IndeedMCPServer()
    print("Server initialized successfully!")

    # Run interactive menu
    interactive_menu(server)


if __name__ == "__main__":
    main()
