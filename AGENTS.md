# Publishing apartment updates

For every release, push all updated editable sources and build scripts to this repository together with the generated site. Include changed model data, required assets, dependency manifests, lockfiles and tests. Keep raw private media, credentials and local caches out of the public repository.

Use the root README workflow. Build from the tracked sources, review staged changes and run python build.py --check before pushing. Verify the remote commit includes the source changes and the deployed page matches the release. A page-only push is incomplete when the source or build scripts have changed.
