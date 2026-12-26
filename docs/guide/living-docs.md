<!-- project: cart -->

# Living docs

`haemo docs` writes your features as a website, with the results of the last run:

```sh
haemo test
haemo docs --out site
```

Open `site/index.html`. The index lists every scenario, and can be filtered by text, tag and status. Each
feature has a page with its descriptions, rules, steps, tables and doc strings. If a step failed, its message
is there too.

- **The pages work from a folder**, without a server or a network, and load nothing from elsewhere. You can
  zip them, attach them to a build or put them on any web server.
- **The results come from the last `haemo test`** on the same machine. A scenario that did not run, or that was
  changed since, is shown as not run.
- **The output folder** must be new, empty or made by `haemo docs` before. It never deletes files that it did
  not write.
- **Mistakes in steps do not stop it.** It only needs the feature files.

In [CI](ci.md), run `haemo docs` after `haemo test`, even if that failed, and publish the folder. Do not
commit it.
