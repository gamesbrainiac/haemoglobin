# Installation

You need **Blood 0.0.30**, which is the only version that this release of `haemo` supports. If you do not
have it, follow [Blood's instructions](https://github.com/anomalyco/blood#get-started) first. Its
requirements are ours too: macOS 15 or newer on Apple silicon with Apple Clang 17 or newer, or Linux on
x86-64 with Clang 16 or newer, or on arm64 with Clang 18 or newer. On Linux, the command needs glibc 2.34
or newer, as in Ubuntu 22.04 and Debian 12. There is no Windows version.

## 1. Install the command

This downloads the command, compares it with its checksum, and puts it in `~/.local/bin`. If the checksum
is wrong, it stops before anything is unpacked.

On macOS:

<!-- skip: scripts/install-test runs it, as "macos" -->

```sh
name=haemo-0.1.0-macos-arm64
url=https://github.com/gamesbrainiac/haemoglobin/releases/download/v0.1.0
curl -fsSLO "$url/$name.tar.gz" && curl -fsSLO "$url/SHA256SUMS.txt" &&
  grep " $name.tar.gz\$" SHA256SUMS.txt | shasum -a 256 -c - &&
  tar -xzf "$name.tar.gz" &&
  mkdir -p ~/.local/bin && cp "$name/haemo" ~/.local/bin/
```

On Linux:

<!-- skip: scripts/install-test runs it, as "linux" -->

```sh
name=haemo-0.1.0-linux-$(uname -m | sed 's/aarch64/arm64/')
url=https://github.com/gamesbrainiac/haemoglobin/releases/download/v0.1.0
curl -fsSLO "$url/$name.tar.gz" && curl -fsSLO "$url/SHA256SUMS.txt" &&
  grep " $name.tar.gz\$" SHA256SUMS.txt | sha256sum -c - &&
  tar -xzf "$name.tar.gz" &&
  mkdir -p ~/.local/bin && cp "$name/haemo" ~/.local/bin/
```

Make sure that `~/.local/bin` is on your `PATH`:

<!-- skip: scripts/install-test runs it, as "path" -->

```sh
export PATH="$HOME/.local/bin:$PATH"
haemo --version
```

## 2. Set up a project

In a new Blood project, or in the folder of a package that you have, add the `haemo` package and a sample
feature. The package has the matchers and tables that steps use.

<!-- skip: scripts/install-test runs it, as "project" -->

```sh
blood new shop && cd shop
blood toolchain use 0.0.30
blood pkg add github:gamesbrainiac/haemoglobin@v0.1.0 --path pkg/haemo
haemo init
```

`haemo init` writes three files, and never replaces one that is there:

| File | What it is |
|---|---|
| `haemo.toml` | The [settings](settings.md) |
| `features/greeting.feature` | A feature with one scenario |
| `steps/greeting.blood` | The functions behind its steps |

## 3. Run it

<!-- skip: scripts/install-test runs it, as "run" -->

```sh
haemo generate
haemo test
```

The last lines are:

```text
✓ Greeting  features/greeting.feature  1 passed

1 scenario: 1 passed
3 steps: 3 passed
```

`haemo test` generates the tests by itself, so `haemo generate` is only needed when you want to run them
with plain `blood test`. Commit the files in `haemo_gen`, but do not edit them.

Next: [write a feature of your own](first-feature.md).

## Updating

The command and the package belong together. After you install another version of the command, run the
`blood pkg add` line again with the same version. If they do not fit, `haemo test` says so, and shows the
command to run.

## Building it yourself

If there is no archive for your machine, build the command from a checkout. This needs Clang:

<!-- skip: it needs a checkout; scripts/verify builds the command in the same way -->

```sh
git clone --branch v0.1.0 https://github.com/gamesbrainiac/haemoglobin
cd haemoglobin && blood pkg fetch
blood build haemo.cli.main --release -o ~/.local/bin/haemo
```
