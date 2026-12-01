import { utils } from '@start9labs/start-sdk'
import { sdk } from '../sdk'
import { store } from '../fileModels/store'
import { setAdmin } from '../actions/admin'

export const setupSettings = sdk.setupOnInit(async (effects, kind) => {
  if (kind === 'install' && !(await store.read().once())) {
    const random = (len: number) =>
      utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len })
    await store.write(effects, {
      dbPassword: random(48),
      secret: random(64),
      smtp: { selection: 'system', value: { customFrom: null } },
    })
  }
  if (!(await store.read((s) => s.adminPassword).once())) {
    await sdk.action.createOwnTask(effects, setAdmin, 'critical')
  }
})
