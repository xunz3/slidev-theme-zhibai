# Release to npm

1. Update the version in `package.json` and record the changes in `CHANGELOG.md`. Merge the release commit to `master` after CI passes.
2. Publish a GitHub Release at that commit with a tag matching the package version, such as `v0.6.3`. Select the prerelease checkbox for versions such as `0.7.0-rc.1`.
3. The publish workflow validates the tag, builds the demo, runs the release tests, and checks the npm package contents. It builds from the exact commit identified by the tag and publishes the validated tarball using npm trusted publishing. Stable releases use `latest` and prereleases use `next`.
4. The final Actions step reads the public npm registry and checks that the dist-tag points to this version and its SHA-512 integrity matches the validated tarball. You can inspect the current tags with `npm view slidev-theme-zhibai dist-tags`.

The npm trusted publisher is the GitHub Actions workflow `xunz3/slidev-theme-zhibai/.github/workflows/publish.yml`, with direct publish permission and an empty environment field. If a release fails before npm accepts the version, retry the workflow with the existing tag and matching prerelease flag. If npm accepted the upload but public registry verification timed out, run the workflow from `master` with the same tag and prerelease flag and select `verify_only`. This rebuilds the tagged package and checks registry propagation without uploading it again.
