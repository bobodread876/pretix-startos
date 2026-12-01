import { sdk } from './sdk'
import { store } from './fileModels/store'

export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.withPgDump({
    imageId: 'postgres',
    dbVolume: 'database',
    mountpoint: '/var/lib/postgresql',
    pgdataPath: '/data',
    database: 'pretix',
    user: 'pretix',
    password: async () => {
      const pw = await store.read((s) => s.dbPassword).once()
      if (!pw) throw new Error('Missing pretix database credential.')
      return pw
    },
  })
    .addVolume('startos')
    .addVolume('data'),
)
