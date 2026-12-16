# HB STUDIO account and cloud-save status

## Current status

HB STUDIO currently uses local browser storage for several features, including Project Vault, Learning Arena progress, Dashboard activity and other saved drafts. These records stay in the browser where they were created; they do not automatically sync between devices.

The earlier instructions in this file describing a completed Supabase connection were premature/outdated. The current frontend source does not contain a configured Supabase client or a verified authentication-to-Worker flow. Do not paste Supabase keys into frontend files based on the old instructions.

## What is needed before private cloud saves can be enabled

1. Choose and configure an authentication provider.
2. Verify signed-in user tokens in the Worker on every private API request.
3. Add user-owned database tables with ownership enforced by the server.
4. Add private file storage only if needed, with file size/type limits and access checks.
5. Connect Project Vault, Dashboard, Learning Arena and Creator Studio to those authenticated APIs.
6. Test that one user cannot read, change or delete another user's records.

A public browser key is not proof of identity. Never put a service-role key, database password, API token or other privileged secret in HTML, JavaScript, GitHub or a browser setting.

## Local saving

Until authenticated cloud sync is implemented, continue using the existing local save and export features. Export important work regularly so it can be backed up or moved to another device.

## Account and privacy review

A parent or guardian should supervise any account-provider setup and review provider age requirements, terms, privacy settings and any paid usage before the service is opened to visitors. Do not collect unnecessary personal information such as a home address, phone number, school details or private credentials.
