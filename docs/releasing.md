# Release to npm

1. Update `version` in [package.json](../package.json) and move the unreleased notes in [CHANGELOG.md](../CHANGELOG.md) under the new version and date. Merge to `master` after CI passes.
2. Publish a GitHub Release at that commit with the tag `v<version>`. Select **Pre-release** for a prerelease version.
3. Check the [publish workflow](../.github/workflows/publish.yml). It validates the tag, runs [build and package checks](../.github/workflows/quality.yml) at the tagged commit and publishes the validated tarball. Stable versions use `latest` and prereleases use `next`.
4. Confirm the registry check passed. It compares the dist-tag and SHA-512 integrity against the uploaded tarball.

The npm trusted publisher is `xunz3/slidev-theme-zhibai`, workflow `publish.yml`, with direct publish permission and no environment.

## Retry a failed run

Run **Publish npm** from `master` using the original tag and prerelease flag. If npm already accepted the upload, select `verify_only` to rebuild the tagged package and recheck the registry. Leave it unchecked only when the upload did not reach npm.
