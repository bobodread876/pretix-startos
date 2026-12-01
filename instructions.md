# pretix

## Documentation

- [pretix documentation](https://docs.pretix.eu/) covers organizers, ticket shops, admission, and administration.
- [Small-scale deployment](https://docs.pretix.eu/self-hosting/installation/docker_smallscale/) explains the services pretix uses.
- [Backups and monitoring](https://docs.pretix.eu/self-hosting/maintenance/) describes the records to protect and the upstream health check.

## What you get on StartOS

Run ticket shops and the organizer dashboard on one web interface. StartOS manages the database, background ticket processing, scheduled jobs, and backups. Restore a StartOS backup to recover events, orders, tickets, and check-ins together.

## Getting set up

1. In **Actions & Config**, run **Set administrator password** and save the generated password. Start the service and wait for the health checks.
2. Open the pretix interface and visit `/control/`. Sign in with `admin@localhost` and the generated password. Set a real email address in your account.
3. Use **Set Primary URL** to choose the HTTPS address attendees and scanning devices can reach. Configure this before distributing ticket links.
4. Use **Configure SMTP** to select system or custom email delivery. Send a test ticket to an address you control before opening registration.
5. In the control panel, create an organizer, an event, an admission product, and a quota. Create a check-in list for your door staff.

Run **Set administrator password** again to replace the original administrator's password. The password takes effect when the service has applied the change and the shop is ready. Back up before an event and after the last check-in. A restore returns the admission list to the time of that backup.
