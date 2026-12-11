import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2026.10.1:0',
  releaseNotes: {
    en_US: 'Fixes access control issues in pretix.',
    es_ES: 'Corrige problemas de control de acceso en pretix.',
    de_DE: 'Behebt Probleme mit der Zugriffskontrolle in pretix.',
    pl_PL: 'Naprawia błędy kontroli dostępu w pretix.',
    fr_FR: 'Corrige des problèmes de contrôle d’accès dans pretix.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
