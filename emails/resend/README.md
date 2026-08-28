# JobStack Resend email templates

Paste-ready HTML for the [Resend Templates](https://resend.com/templates) dashboard.

**These files are generated from `src/lib/email/templates.ts`.** Do not edit them by hand — change the TypeScript source, then run:

```bash
npm run emails:export-resend
```

That keeps app-sent emails and Resend dashboard HTML identical.

## Files

| File | Use for | Suggested subject |
| --- | --- | --- |
| `verify-email.html` | Signup email verification | `Verify your JobStack email` |
| `reset-password.html` | Password reset | `Reset your JobStack password` |

## How to add in Resend

1. Open [resend.com/templates](https://resend.com/templates) → **Create template** (or edit an existing one).
2. Set the **subject** from the table above.
3. Paste the full contents of the matching `.html` file into the HTML editor.
4. Create these variables (Resend uses triple braces `{{{NAME}}}`):

| Variable | Type | Fallback (optional) | Purpose |
| --- | --- | --- | --- |
| `NAME` | string | `there` | Recipient display name |
| `ACTION_URL` | string | _(required)_ | Verification or reset link |
| `LOGO_URL` | string | see below | Absolute logo URL |

5. **Publish** the template.

### Logo URL

Use a public HTTPS URL (email clients cannot load localhost):

```text
https://YOUR_PRODUCTION_DOMAIN/icons/icon-192.png
```

## Note on Resend’s editor

Resend may restyle or strip some attributes in its visual editor. Prefer the **HTML / code** view when pasting, and send a test email to confirm the final look. The source of truth for branding remains `src/lib/email/templates.ts`.
