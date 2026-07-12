# Security Policy

## Supported versions

BuggyRunner is a static, client-side browser game with **no backend and no user
accounts**. All data (settings, high scores) is stored locally in the browser's
`localStorage`. There is no server component to attack and no personal data is
transmitted or collected.

| Version | Supported |
| ------- | --------- |
| latest  | ✅        |
| < latest | ❌       |

## Reporting a vulnerability

If you discover a security issue (for example, a dependency vulnerability or an
XSS vector in how content is rendered), please report it privately:

1. Use GitHub's **Report a vulnerability** button under the repository's
   **Security** tab (private advisories), **or**
2. Open a minimal issue that does **not** disclose exploit details and ask a
   maintainer to make contact.

Please do **not** open a public issue containing a working exploit.

We aim to acknowledge reports within **5 business days** and to ship a fix or
mitigation for confirmed high-severity issues promptly.

## Automated measures

- Dependabot keeps dependencies patched (see `.github/dependabot.yml`).
- CI runs `npm audit` on every push and pull request.
- A strict, self-contained asset pipeline (no runtime third-party requests).
