import { utils } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { store } from '../fileModels/store'
import { i18n } from '../i18n'

export const setAdmin = sdk.Action.withoutInput(
  'set-admin-password',
  async ({ effects }) => ({
    name: i18n('Set administrator password'),
    description: i18n(
      'Generate a password for the original pretix administrator.',
    ),
    warning: (await store.read((s) => s.adminPassword).const(effects))
      ? i18n('Replace the administrator password?')
      : null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),
  async ({ effects }) => {
    const random = () =>
      utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 32 })
    const password = random()
    await store.merge(effects, {
      adminPassword: password,
      adminRevision: random(),
    })
    return {
      version: '1' as const,
      title: i18n('Administrator login'),
      message: i18n(
        'Sign in at /control/ once pretix is ready. The initial email address is admin@localhost.',
      ),
      result: {
        type: 'single' as const,
        value: password,
        masked: true,
        copyable: true,
        qr: false,
        launchable: false,
      },
    }
  },
)
