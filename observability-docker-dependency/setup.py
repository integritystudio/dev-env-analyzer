"""Setup configuration for observability_agent package."""

from setuptools import setup, find_packages

with open("README.md", "r", encoding="utf-8") as fh:
    long_description = fh.read()

with open("requirements.txt", "r", encoding="utf-8") as fh:
    requirements = [line.strip() for line in fh if line.strip() and not line.startswith("#")]

setup(
    name="observability-agent",
    version="0.1.0",
    author="Your Name",
    author_email="your.email@example.com",
    description="A GitHub monitoring agent with MCP server support",
    long_description=long_description,
    long_description_content_type="text/markdown",
    url="https://github.com/yourusername/observability-agent",
    package_dir={"": "src"},
    packages=find_packages(where="src"),
    classifiers=[
        "Development Status :: 3 - Alpha",
        "Intended Audience :: Developers",
        "Topic :: Software Development :: Libraries :: Python Modules",
        "Programming Language :: Python :: 3",
        "Programming Language :: Python :: 3.12",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
    ],
    python_requires=">=3.12",
    install_requires=requirements,
    extras_require={
        "dev": [
            "pytest>=9.0.2",
            "black>=26.3.1",
            "pylint>=4.0.5",
            "mypy>=1.19.1",
        ],
    },
)
