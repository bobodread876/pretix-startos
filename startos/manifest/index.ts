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
          'pretix/standalone:2026.10.0@sha256:72e5681ab02084cd21d812065497607467bb04207c3704c8ae731f1e0e80dbe7',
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
