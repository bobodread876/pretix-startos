import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'pretix',
  title: 'pretix',
  license: 'AGPL-3.0-only with upstream additional terms',
  packageRepo: 'https://github.com/bobodread876/pretix-startos',
  upstreamRepo: 'https://github.com/pretix/pretix',
  marketingUrl: 'https://pretix.eu/',
  donationUrl: null,
  description: { short, long },
  volumes: ['startos', 'data', 'database'],
  images: {
    pretix: {
      source: {
        dockerTag:
          'pretix/standalone:2026.10.1@sha256:f897358806eb857ecaf19cc428b7533225d1d6ddb915e7bf287b4c0391bca9ad',
      },
      arch: ['x86_64'],
    },
    postgres: {
      source: {
        dockerTag:
          'postgres:17.12-bookworm@sha256:1eff563f6c868b9b433566e9f3cf6e5c79fbd3b95bf70ec7277d376cdbfc50d7',
      },
      arch: ['x86_64'],
    },
    redis: {
      source: {
        dockerTag:
          'redis:7.4.12-alpine@sha256:7f7d30b7fdd09467bac58198a1f166dd69789d348d4fe859cccb20e0cf287fbe',
      },
      arch: ['x86_64'],
    },
  },
})
