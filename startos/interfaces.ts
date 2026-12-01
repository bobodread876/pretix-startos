import { i18n } from './i18n'
import { sdk } from './sdk'
import { primaryUrl, uiPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const host = sdk.MultiHost.of(effects, 'web')
  const origin = await host.bindPort(uiPort, { protocol: 'http' })
  const ui = sdk.createInterface(effects, {
    id: 'web',
    name: 'pretix',
    description: i18n('Open ticket shops and the organizer dashboard.'),
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
    preferredLauncherAddress: await primaryUrl.bestUsable(effects).const(),
  })
  return [await origin.export([ui])]
})
