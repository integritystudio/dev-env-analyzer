#!/usr/bin/env python3
"""
Basic automated tests for Indeed MCP Server
"""

import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../..'))

from indeed_mcp import IndeedMCPServer


def test_server_initialization():
    """Test that server initializes without credentials"""
    print("Testing server initialization...")
    server = IndeedMCPServer()
    assert server is not None
    print("✓ Server initialized")
    return True


def test_get_tools():
    """Test getting tool definitions"""
    print("Testing get_tools()...")
    server = IndeedMCPServer()
    tools = server.get_tools()

    assert len(tools) == 5
    tool_names = [t['name'] for t in tools]

    expected_tools = [
        'create_job_posting',
        'update_job_posting',
        'expire_job_posting',
        'list_job_postings',
        'health_check'
    ]

    for expected in expected_tools:
        assert expected in tool_names, f"Missing tool: {expected}"

    print(f"✓ Found all {len(tools)} expected tools")
    return True


def test_health_check():
    """Test health check without credentials"""
    print("Testing health_check...")
    server = IndeedMCPServer()
    result = server.call_tool('health_check', {})

    assert result['success'] is True
    assert 'health' in result
    assert result['health']['configured'] is False  # No credentials

    print("✓ Health check works (no credentials configured)")
    return True


def test_tool_call_without_credentials():
    """Test that tools fail gracefully without credentials"""
    print("Testing tool calls without credentials...")
    server = IndeedMCPServer()

    result = server.call_tool('list_job_postings', {})
    assert result['success'] is False
    assert 'not configured' in result['error'].lower()

    print("✓ Tools fail gracefully without credentials")
    return True


def run_all_tests():
    """Run all tests"""
    print("\n" + "="*80)
    print("Indeed MCP Server - Basic Tests")
    print("="*80 + "\n")

    tests = [
        test_server_initialization,
        test_get_tools,
        test_health_check,
        test_tool_call_without_credentials
    ]

    passed = 0
    failed = 0

    for test in tests:
        try:
            if test():
                passed += 1
            print()
        except Exception as e:
            failed += 1
            print(f"✗ Test failed: {e}\n")

    print("="*80)
    print(f"Results: {passed} passed, {failed} failed")
    print("="*80)

    return failed == 0


if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)
