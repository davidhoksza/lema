# Releasing a new version

All releases must be signed with the same key. Otherwise Android refuses to install the new version over the old one. The key is not in the repository: it is in the GitHub Actions secrets `LEMA_KEYSTORE_BASE64` and `LEMA_KEYSTORE_PASSWORD` and in the owner's backup.

After changing the secrets, run the workflow [Signing key](https://github.com/davidhoksza/lema/actions/workflows/signing-key.yml). It checks the key, the password and the name within a minute and never prints them.

1. Increase `lema.version` in `gradle.properties` and merge into `main`.
2. On GitHub the owner opens a [new release](https://github.com/davidhoksza/lema/releases/new), enters the tag `v` + version (e.g. `v0.1.0`) on the branch `main` and publishes it.
3. The tag starts a build. It runs the tests, signs the APK and attaches it to the release within about ten minutes.
4. The app offers the new version in the Menu, without the PIN, only once the APK is attached and it asks each time it starts or comes back from the background. The button *Check now* in the Menu asks right away. The app downloads the first `.apk` attached to the latest release and opens the system installer, so attach only one. Versions up to 0.3.0 only open the release page.
