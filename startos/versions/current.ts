import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '2026.10.2:0',
  releaseNotes: {
    en_US:
      'Update pretix to fix customer sign-in, ticket link visibility and bank transfer permissions.',
    es_ES:
      'Actualiza pretix para corregir el inicio de sesión de clientes, la visibilidad de enlaces de entradas y los permisos de transferencias bancarias.',
    de_DE:
      'Das Update korrigiert die Kundenanmeldung, die Sichtbarkeit von Ticketlinks und die Berechtigungen für Überweisungen.',
    pl_PL:
      'Aktualizacja poprawia logowanie klientów, widoczność odnośników do biletów i uprawnienia do przelewów bankowych.',
    fr_FR:
      'Cette mise à jour corrige la connexion des clients, la visibilité des liens vers les billets et les autorisations de virement bancaire.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
