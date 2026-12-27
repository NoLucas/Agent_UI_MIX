# Security Policy

## Supported Versions

Security fixes are applied to the latest release on the `main` branch of `NoLucas/Agent_UI_MIX` as well as the hosted web registry and Remote MCP service at `agentuimix.dev` and `mcp.agentuimix.dev`.

| Version / Surface | Supported |
| --- | --- |
| `main` (`3.x` Open-Source MIT components & MCP server) | Yes |
| Hosted Remote MCP (`https://mcp.agentuimix.dev/mcp`) | Yes |
| Hosted Registry & Docs (`https://agentuimix.dev`) | Yes |
| Older snapshots (`< 3.0`) | No |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, discussions, or pull requests.

Instead, please report them privately using one of the following methods:

1. **GitHub Private Vulnerability Reporting**: Open a private advisory in the **Security → Advisories** tab of [NoLucas/Agent_UI_MIX](https://github.com/NoLucas/Agent_UI_MIX/security).
2. **Direct Maintainer Report**: Contact the maintainers via [agentuimix.dev](https://agentuimix.dev) with `[SECURITY]` in your message.

Please include as much of the following information as possible to help us reproduce and resolve the issue quickly:

- Type of issue (e.g. XSS, supply-chain dependency issue, MCP server injection, license verification flaw)
- Affected file paths, component IDs, or endpoints (`agentuimix.dev`, `mcp.agentuimix.dev`)
- Step-by-step reproduction instructions or proof-of-concept payload
- Potential impact and any suggested remediation

## Response Timeline

- **Acknowledgement**: Within 48 hours of receipt
- **Triage & Assessment**: Within 5 business days
- **Fix & Coordinated Disclosure**: As soon as a verified patch is ready and deployed

We appreciate responsible disclosure and will credit reporters in release notes if desired.
