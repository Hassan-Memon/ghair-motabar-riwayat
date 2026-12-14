# Desktop release

The desktop app (`apps/desktop`) is the web export in a Tauri window. Installed copies update
themselves: on launch they ask `desktop-latest/latest.json` in this repository's releases, and
the search home offers «انسٹال کریں» when a newer signed version is there.

## The signing key (once)

Updates are signed. The public key is in `apps/desktop/src-tauri/tauri.conf.json`
(`plugins.updater.pubkey`); the private key was generated on 14 Dec 2026 at
`%USERPROFILE%\.tauri\tehqeqat-desktop.key` (no password). It is not in the repository.

- **Back it up** somewhere safe outside this computer (a password manager). If it is lost, the
  copies already installed can never update again: people would have to reinstall by hand.
- Never commit it or paste it in an issue. Anyone with it can push an update to every user.
- Add it to the repository once: Settings → Secrets and variables → Actions → New repository
  secret, name `TAURI_SIGNING_PRIVATE_KEY`, value the whole content of the key file. Do not add
  `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (GitHub refuses an empty secret): a missing secret reaches
  the build as an empty password, which matches this key.

To replace the key (only before the first public release, or if it leaks): run
`npx tauri signer generate -w <path>`, put the new `.pub` content in `tauri.conf.json`, update
the secret. Copies installed with the old key will not accept updates signed with the new one.

## A release

1. Bump the version in both `apps/desktop/src-tauri/tauri.conf.json` and
   `apps/desktop/src-tauri/Cargo.toml` (for example `1.0.1`). The updater compares this number.
2. Merge to `main`, then tag: `git tag desktop-v1.0.1 && git push origin desktop-v1.0.1`.
3. The `desktop` workflow builds Windows, macOS and Linux installers (with the newest content
   snapshot) into a **draft** release, with `latest.json` and the `.sig` files.
4. Download the Windows installer from the draft and try it. Then press **Publish release**.
5. Publishing runs the workflow's `feed` job: it copies `latest.json` to the `desktop-latest`
   release. From then on installed copies offer the update on their next launch.

Do not delete the `desktop-latest` release: it is the address every installed copy asks.

Content reaches desktop users only with a new desktop version (each build bundles the newest
snapshot), so a release every few weeks keeps them current.

## Build and test on your own computer

```bash
npm run content:pull
# PowerShell: $env:TAURI_SIGNING_PRIVATE_KEY = Get-Content -Raw "$HOME\.tauri\tehqeqat-desktop.key"
# bash:      export TAURI_SIGNING_PRIVATE_KEY="$(cat ~/.tauri/tehqeqat-desktop.key)"
npm --workspace apps/desktop run build
```

The installer is `apps/desktop/src-tauri/target/release/bundle/nsis/Tehqeeqat-e-Hadees_<version>_x64-setup.exe`.
Without the key the build still makes the installer but fails at the signing step at the end.

For a window with live reload: `npm --workspace apps/app run web` in one terminal, then
`npm --workspace apps/desktop run dev` in another.

## Windows SmartScreen

The installer is not code-signed (a certificate costs money), so Windows shows «Windows protected
your PC» the first time: More info → Run anyway. The download page says the same.
