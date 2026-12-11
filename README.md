<p align="center"><img src="icon.svg" alt="pretix" width="21%"></p>

# pretix on StartOS

pretix Community Edition runs ticket shops, reservations, registration, and admission for event organizers. This package uses the upstream application and the StartOS interface for its local services. See [user instructions](instructions.md) and the [upstream project](https://github.com/pretix/pretix).

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

The package pins pretix/standalone 2026.10.1, PostgreSQL 17.12, and Redis 7.4.12. The upstream pretix image supplies nginx, Gunicorn, and Celery. Two web workers and two worker processes handle a small installation. A separate process runs the upstream periodic command every five minutes. On startup the package runs database migrations before opening the web interface.

## Volume and Data Layout

| Volume   | Contents                                                                                                                 |
| -------- | ------------------------------------------------------------------------------------------------------------------------ |
| startos  | Protected application settings, credentials, primary URL, and mail configuration                                         |
| database | PostgreSQL data under /var/lib/postgresql/data                                                                           |
| data     | The upstream /data directory, including generated and uploaded media, logs, and the original administrator's internal ID |

Redis provides cache and task transport on loopback. Its contents are temporary.

## File Models

The package stores its settings in startos/settings.json using the SDK file model. The initial Django signing secret and database password are unique to the installation. Keep the configuration and database together when restoring.

## Dependencies

PostgreSQL and Redis are included. Configure SMTP through StartOS or supply custom SMTP credentials to send ticket email.

## Network Access and Interfaces

The Ticket shop interface forwards HTTP port 80 through StartOS. Use the primary HTTPS address for the organizer dashboard at /control/ and all attendee links. PostgreSQL and Redis accept only local package connections. Outbound mail uses the configured SMTP server.

## Installation and First-Run Flow

Generate the operator password in StartOS. On the first start, the bootstrap process runs migrations and replaces the upstream setup account's password before the web and background processes start. It remembers the internal account ID so a later rotation still works after the operator edits their email. Routine restarts preserve password changes made inside pretix.

## Actions

**Set administrator password** generates a replacement and shows it as a masked result. The account initially uses admin@localhost. **Set Primary URL** chooses the address for links. **Configure SMTP** offers system, custom, and disabled settings.

## Tasks

StartOS presents the administrator-password task when the first password has yet to be set.

## Health Checks

PostgreSQL and Redis report their own readiness. The web check requests /healthcheck/. A Celery control ping verifies the ticket worker responds. Scheduled jobs report freshness after a successful run.

## Backups and Restore

StartOS stops the service, takes a PostgreSQL logical dump, and copies the data and startos volumes. Restore recovers event and order records, ticket secrets, check-in history, media, and configuration. An outstanding job in the transient queue can require attention after recovery. Verify the primary address and email delivery on a replacement server.

## Limitations and Differences

The published upstream standalone image used here targets x86_64. Each installation serves one configured primary URL. Public access, email delivery, and scanner connectivity depend on the addresses and SMTP service selected by the operator. Preserve upstream's license notices and “powered by pretix” attribution. See [LICENSE](LICENSE).

## Quick Reference for AI Consumers

The package ID is pretix. Inspect startos/manifest/index.ts for image pins, startos/main.ts for health checks and process ordering, startos/backups.ts for recovery, and startos/actions/ for credentials, email and URL settings. Run `make x86` in a StartOS packaging workspace.
