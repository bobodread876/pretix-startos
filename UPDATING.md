# Updating pretix

1. Check the [upstream release notes](https://pretix.eu/about/en/blog/) and [self-hosting update notes](https://docs.pretix.eu/self-hosting/updates/). Review the database, Redis, migration, and mail requirements.
2. Verify the upstream standalone image tag and architectures. Pin the verified tag and corresponding registry digest together. Bump the image in startos/manifest/index.ts, the package version and localized release notes in startos/versions/current.ts, and the README image pins. Compare the license, logo, Docker entrypoint, and setup account migration with the upstream tag.
3. Build the supported architecture using the workspace SDK. Upgrade a disposable installation, issue free tickets through email, mark one ticket as used, restore a native backup, and verify the scanner rejects that ticket and admits another.
