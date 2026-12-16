# GEO audit tool provenance

- Upstream repository: https://github.com/seo-skills/geo-audit-skill
- Pinned upstream commit: `17fd0d29d41317c07e6d3b64daa99756ddcabc46`
- Upstream release / PyPI distribution: `seomator-geo-audit==1.2.1`
- License: MIT (copyright SEOmator, 2026); the package's license is distributed with the PyPI source distribution.
- Installed use: GitHub Actions installs the exact version with `uv tool install seomator-geo-audit==1.2.1`.
- Scope: the CLI is installed at workflow runtime. The repository does not vendor or modify upstream executable source.
- Local skills: `../.agents/skills/geo-search-audit/SKILL.md` and this Copilot skill provide LAUXIRIO-specific operating instructions. They do not claim to be upstream-authored skills.

The CLI performs a rate-limited, robots-aware public-site crawl and computes evidence-labelled SEO/GEO readiness findings. It does not guarantee rankings or AI citations. The optional assistant-query feature is excluded from routine use because it may consume third-party credits.
