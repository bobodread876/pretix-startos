import { sdk } from '../sdk'
import { primaryUrl } from '../utils'
import { setAdmin } from './admin'
import { configureSmtp } from './smtp'

export const actions = sdk.Actions.of()
  .addAction(setAdmin)
  .addAction(configureSmtp)
  .addAction(primaryUrl.action)
