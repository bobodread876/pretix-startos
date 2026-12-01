import { store } from './fileModels/store'
import { i18n } from './i18n'
import { sdk } from './sdk'

export const uiPort = 80
export const primaryUrl = sdk.setupPrimaryUrl({
  id: 'set-primary-url',
  hostId: 'web',
  interfaceId: 'web',
  metadata: {
    name: i18n('Set Primary URL'),
    description: i18n('Choose the address used in ticket links and email.'),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  },
  field: { name: 'URL', description: null },
  get: store.read((settings) => settings.primaryUrl),
  set: (effects, url) => store.merge(effects, { primaryUrl: url }),
})
