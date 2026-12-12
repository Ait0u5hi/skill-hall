# Releasing

A release is a version tag on `main`. Pushing the tag runs `.github/workflows/release.yml`, which
checks that the tag names the package's version, runs `make ci` and `make dist-check`, and
publishes the wheel and sdist it built to PyPI. Users then install with `pipx install skill-hall`
or `uv tool install skill-hall`.

## Once, before the first release

PyPI trusts the workflow through trusted publishing, so no PyPI token is kept anywhere.

1. On PyPI, add a pending trusted publisher (Your account, then Publishing): project name
   `skill-hall`, the repository's owner and name, workflow `release.yml`, environment `pypi`.
   The first upload creates the project.
2. In the repository's settings on GitHub, create the environment `pypi`. To approve every
   upload by hand, add yourself as a required reviewer, and limit its deployment tags to `v*`.

## Each release

1. On a branch, set the version in `src/skill_hall/__init__.py` (the only place it is written;
   `pyproject.toml` reads it from there) and add the release's section to `CHANGELOG.md`.
2. Run `make ci` and `make dist-check`, open a pull request and merge it.
3. Tag the merge commit and push the tag:

   ```
   git tag -a v0.1.0 -m "skill-hall 0.1.0"
   git push origin v0.1.0
   ```

4. Approve the `pypi` deployment if the environment asks for it, then check
   https://pypi.org/project/skill-hall/ and `pipx install skill-hall` on a clean machine.

## Checking where a release came from

The release workflow signs two attestations for the wheel and the sdist it built, using GitHub's
artifact attestations: SLSA build provenance (which workflow run, commit and tag built the file)
and an SBOM. The SBOM, `sbom.cdx.json` (CycloneDX JSON), lists the packages in the fresh
environment `make dist-check` installs the wheel into, which is what a user gets. It is kept as the
`sbom` artifact of the workflow run.

To check a file you downloaded, with the GitHub CLI:

```
gh attestation verify skill_hall-0.1.0-py3-none-any.whl --repo Ait0u5hi/skill-hall
gh attestation verify skill_hall-0.1.0-py3-none-any.whl --repo Ait0u5hi/skill-hall \
    --predicate-type https://cyclonedx.org/bom
```

The first checks the build provenance; the second checks the SBOM attestation.

A version on PyPI cannot be uploaded twice. If a release is wrong, fix it and release the next
patch version; yank the bad one on PyPI if it should not be installed.
