<!-- project: cart -->

# Continuous integration

Generate the tests before you commit, and commit them with your features:

```sh
haemo generate
```

In CI, run this on every change:

```sh
haemo test --locked --report junit=out/junit.xml
```

With `--locked`, `haemo test` never changes a file. If someone forgot to commit a generated file, it exits with
2 and lists what is out of date.

`haemo check` only compares the generated files, and does not need Blood. It exits with 1 if any is out of
date, which makes it a quick check before a commit.

## GitHub Actions

This workflow runs the features on Linux, and keeps the report even if they fail:

<!-- skip: it runs on GitHub; scripts/install-test tries the same installation -->

```yaml
name: Features
on: [push, pull_request]
permissions:
  contents: read
jobs:
  features:
    runs-on: ubuntu-24.04
    env:
      HAEMO: haemo-0.1.0-linux-x86_64
    steps:
      - uses: actions/checkout@v7
      # Installs the version of Blood that your workspace.blood or package.blood asks for.
      - uses: anomalyco/blood/.github/actions/setup-blood@v0.0.30
      - name: Install haemo
        run: |
          url=https://github.com/gamesbrainiac/haemoglobin/releases/download/v0.1.0
          curl -fsSLO "$url/$HAEMO.tar.gz"
          curl -fsSLO "$url/SHA256SUMS.txt"
          grep " $HAEMO.tar.gz\$" SHA256SUMS.txt | sha256sum -c -
          tar -xzf "$HAEMO.tar.gz" -C "$RUNNER_TEMP"
          echo "$RUNNER_TEMP/$HAEMO" >> "$GITHUB_PATH"
      - run: blood pkg fetch
      - run: haemo test --locked --report junit=out/junit.xml
      - uses: actions/upload-artifact@v7
        if: always()
        with:
          name: features
          path: out/junit.xml
```

Pin the actions to full commit hashes if your project requires that. For another CI system, do the same
things: install Blood, install `haemo`, run `blood pkg fetch`, and then `haemo test --locked`.
