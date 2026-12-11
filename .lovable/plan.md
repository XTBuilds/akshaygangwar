# Telegram Security, Control and Mahiru Logging

## Goal
Harden the existing Telegram bot and Mahiru chat, change the Telegram owner ID, improve the bot’s `/start` menu and private control screen, restart the receiver, and add Mahiru-to-group updates using the privacy choice you select.

## Build
- Keep website control-room access restricted to signed-in site admins and keep Telegram owner checks tied to the exact numeric Telegram ID. Change the configured Telegram owner to `8017642813`, remove the owner-ID disclosure in private `/start` replies, make failed role checks deny access, and add authorization tests.
- Harden public Mahiru requests by validating message roles and text, rejecting caller-supplied system/developer instructions, and limiting request size and work per turn. Add the repeated-request protection you select; if you choose no added limit, explain the remaining usage risk.
- Improve `/start` with a clear public command menu and safe inline actions; keep privileged settings actions owner-only. Reorganize the Telegram control screen with clearer status, section navigation, and responsive settings, filters, and activity views while retaining current controls.
- Send completed Mahiru exchanges to the configured Telegram group only according to your selected privacy option. Add a visible notice in Mahiru before sharing message content; keep bot credentials server-only and make Telegram delivery failures non-blocking.
- Re-register the existing Telegram webhook after the updates and verify that Telegram reports it online.
- Run the existing Telegram authorization tests and add tests for the owner ID and Mahiru request validation.

## Technical details
- Reuse the current TanStack Start webhook, server-only Telegram bot helper, Mahiru route, and protected control-room functions; do not create a new public admin endpoint.
- Preserve the existing separation between the Telegram owner ID and the website’s authenticated admin role. Never expose the bot token or webhook secret to browser code or public responses.
- The quick database security scan found no issues. The deep scan found two Mahiru warnings: anonymous requests can consume paid AI usage and invoke the existing contact tool, and unvalidated caller-supplied message roles can change the model instructions. Both are included above.
