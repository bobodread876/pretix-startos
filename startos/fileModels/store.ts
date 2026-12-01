import { FileHelper, smtpShape, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

export const store = FileHelper.json(
  { base: sdk.volumes.startos, subpath: 'settings.json' },
  z.object({
    dbPassword: z.string().min(32),
    secret: z.string().min(48),
    adminPassword: z.string().optional(),
    adminRevision: z.string().optional(),
    primaryUrl: z.string().optional(),
    smtp: smtpShape,
  }),
)
