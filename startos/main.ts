import { T } from '@start9labs/start-sdk'
import { i18n } from './i18n'
import { sdk } from './sdk'
import { store } from './fileModels/store'
import { primaryUrl } from './utils'

export const main = sdk.setupMain(async ({ effects }) => {
  const settings = await store.read().const(effects)
  if (!settings?.adminPassword || !settings.adminRevision) {
    throw new Error(
      i18n('Set the administrator password before starting pretix.'),
    )
  }
  const address = await primaryUrl.bestUsable(effects).const()
  if (!address) throw new Error(i18n('Choose an address for your ticket shop.'))
  let mail: T.SmtpValue | null = null
  if (settings.smtp.selection === 'system') {
    mail = await sdk.getSystemSmtp(effects).const()
    if (mail && settings.smtp.value.customFrom)
      mail = { ...mail, from: settings.smtp.value.customFrom }
  } else if (settings.smtp.selection === 'custom') {
    const { host, from, username, password, security } =
      settings.smtp.value.provider.value
    mail = {
      host,
      from,
      username,
      password: password ?? null,
      security: security.selection,
      port: Number(security.value.port),
    }
  }
  const env = {
    DJANGO_SETTINGS_MODULE: 'production_settings',
    PRETIX_PRETIX_DATADIR: '/data',
    PRETIX_PRETIX_URL: new URL(address).origin,
    PRETIX_PRETIX_INSTANCE_NAME: 'pretix',
    PRETIX_PRETIX_TRUST_X_FORWARDED_PROTO: 'true',
    PRETIX_DJANGO_SECRET: settings.secret,
    PRETIX_DATABASE_BACKEND: 'postgresql',
    PRETIX_DATABASE_HOST: '127.0.0.1',
    PRETIX_DATABASE_NAME: 'pretix',
    PRETIX_DATABASE_USER: 'pretix',
    PRETIX_DATABASE_PASSWORD: settings.dbPassword,
    PRETIX_REDIS_LOCATION: 'redis://127.0.0.1:6379/0',
    PRETIX_CELERY_BROKER: 'redis://127.0.0.1:6379/1',
    PRETIX_CELERY_BACKEND: 'redis://127.0.0.1:6379/2',
    PRETIX_MAIL_HOST: mail?.host ?? '127.0.0.1',
    PRETIX_MAIL_PORT: String(mail?.port ?? 1),
    PRETIX_MAIL_FROM: mail?.from ?? 'pretix@localhost',
    PRETIX_MAIL_USER: mail?.username ?? '',
    PRETIX_MAIL_PASSWORD: mail?.password ?? '',
    PRETIX_MAIL_SSL: String(mail?.security === 'tls'),
    PRETIX_MAIL_TLS: String(mail?.security === 'starttls'),
    NUM_WORKERS: '2',
    AUTOMIGRATE: 'skip',
  }
  const pg = sdk.SubContainer.of(
    effects,
    { imageId: 'postgres' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'database',
      subpath: null,
      mountpoint: '/var/lib/postgresql',
      readonly: false,
    }),
    'database',
  )
  const redis = sdk.SubContainer.of(
    effects,
    { imageId: 'redis' },
    sdk.Mounts.of(),
    'queue',
  )
  const mounts = sdk.Mounts.of()
    .mountVolume({
      volumeId: 'data',
      subpath: null,
      mountpoint: '/data',
      readonly: false,
    })
    .mountAssets({ subpath: null, mountpoint: '/opt/startos' })
  const app = sdk.SubContainer.of(
    effects,
    { imageId: 'pretix' },
    mounts,
    'pretix',
  )
  return sdk.Daemons.of(effects)
    .addDaemon('postgres', {
      subcontainer: pg,
      exec: {
        command: sdk.useEntrypoint([
          'postgres',
          '-c',
          'listen_addresses=127.0.0.1',
        ]),
        runAsInit: true,
        env: {
          POSTGRES_DB: 'pretix',
          POSTGRES_USER: 'pretix',
          POSTGRES_PASSWORD: settings.dbPassword,
          PGDATA: '/var/lib/postgresql/data',
        },
      },
      ready: {
        display: 'PostgreSQL',
        gracePeriod: 120000,
        fn: () =>
          sdk.healthCheck.runHealthScript(
            ['pg_isready', '-h', '127.0.0.1', '-U', 'pretix', '-d', 'pretix'],
            pg,
            {
              message: () => i18n('The database is ready.'),
              errorMessage: i18n('Waiting for the database.'),
            },
          ),
      },
      requires: [],
    })
    .addDaemon('redis', {
      subcontainer: redis,
      exec: {
        command: sdk.useEntrypoint([
          'redis-server',
          '--bind',
          '127.0.0.1',
          '--save',
          '',
          '--appendonly',
          'no',
        ]),
        runAsInit: true,
      },
      ready: {
        display: 'Redis',
        fn: () =>
          sdk.healthCheck.runHealthScript(['redis-cli', 'ping'], redis, {
            message: () => i18n('The queue is ready.'),
            errorMessage: i18n('Waiting for the queue.'),
          }),
      },
      requires: [],
    })
    .addOneshot('initialize', {
      subcontainer: app,
      exec: {
        command: ['python3', '/opt/startos/bootstrap.py'],
        user: 'root',
        env: {
          ...env,
          STARTOS_ADMIN_PASSWORD: settings.adminPassword,
          STARTOS_ADMIN_REVISION: settings.adminRevision,
        },
      },
      requires: ['postgres', 'redis'],
    })
    .addDaemon('web', {
      subcontainer: app,
      exec: {
        command: [
          '/usr/bin/supervisord',
          '-n',
          '-c',
          '/etc/supervisord.web.conf',
        ],
        user: 'root',
        env,
      },
      ready: {
        display: i18n('Ticket shop'),
        gracePeriod: 300000,
        fn: () =>
          sdk.healthCheck.runHealthScript(
            [
              'curl',
              '-fsSL',
              '--max-redirs',
              '0',
              '--max-time',
              '8',
              '-H',
              'Host: ' + new URL(address).host,
              'http://127.0.0.1/healthcheck/',
            ],
            app,
            {
              message: () => i18n('The ticket shop is ready.'),
              errorMessage: i18n('Waiting for the ticket shop.'),
            },
          ),
      },
      requires: ['initialize'],
    })
    .addDaemon('worker', {
      subcontainer: app,
      exec: {
        command: [
          '/usr/local/bin/pretix',
          'taskworker',
          '--concurrency=2',
          '--hostname=pretix@localhost',
        ],
        user: 'pretixuser',
        env,
      },
      ready: {
        display: i18n('Ticket worker'),
        gracePeriod: 180000,
        fn: async () => {
          try {
            await app.execFail(
              [
                'celery',
                '-A',
                'pretix.celery_app',
                'inspect',
                'ping',
                '-d',
                'pretix@localhost',
                '--timeout',
                '5',
              ],
              { env, cwd: '/pretix/src', user: 'pretixuser' },
            )
            return {
              result: 'success',
              message: i18n('The ticket worker is ready.'),
            }
          } catch {
            return {
              result: 'failure',
              message: i18n('Waiting for the ticket worker.'),
            }
          }
        },
      },
      requires: ['initialize'],
    })
    .addDaemon('periodic', {
      subcontainer: app,
      exec: {
        command: ['/bin/sh', '/opt/startos/periodic.sh'],
        user: 'pretixuser',
        env,
      },
      requires: ['initialize'],
      ready: {
        display: i18n('Scheduled jobs'),
        gracePeriod: 180000,
        fn: () =>
          sdk.healthCheck.runHealthScript(
            ['sh', '-c', 'find /tmp/pretix-periodic-ok -mmin -15 | grep -q .'],
            app,
            {
              message: () => i18n('Scheduled jobs are running.'),
              errorMessage: i18n('Waiting for scheduled jobs.'),
            },
          ),
      },
    })
})
