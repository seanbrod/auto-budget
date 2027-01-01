# Codex skill maintenance

The Auto Budget skills live in the repository's `.agents/skills/`. The skills below are installed for this user in `~/.agents/skills/`. These compatibility changes apply across repositories using that installation.

| User skill | Local setup |
| --- | --- |
| `create-verification-skill` | Generates skills under the repository's `.agents/skills/` and uses Codex validation. Maintenance is an in-place update of the feature map and runnable checks. |
| `grilling`, `codebase-design` | Direct investigation and design comparison work in one session. Delegation is optional when available and authorized. |
| `improve-codebase-architecture` | Uses ordinary Codex discovery and references `$codebase-design`, `$grilling`, and `$domain-modeling`. The HTML report uses embedded CSS and static diagrams by default. CDN rendering is opt-in. |
| `domain-modeling` | The installed skill handles changed domain terminology, glossaries, and decision records. An architecture review can read existing project documents without starting a domain-modeling session. |

`deslop` and `thermo-nuclear-code-quality-review` use their upstream versions. Codex can list both. Its strict validator rejects the legacy `disable-model-invocation` field in `thermo-nuclear-code-quality-review`.

## Updating the installed skills

The recovery patch is stored outside the installer-managed skills directory at `~/.agents/local-adaptations/codex-compat.patch`. It records the adaptations to the installed Cursor and Matt Pocock skills as of 2027-01-01. Keep this file when updating the upstream skills.

Check before and after a skill update:

```sh
git -C "$HOME/.agents/skills" apply --reverse --check \
  "$HOME/.agents/local-adaptations/codex-compat.patch"
```

A successful check means the patch can be reversed from the installed files. If the check fails, inspect for lost adaptations or upstream changes. If the forward check passes, restore the edits:

```sh
git -C "$HOME/.agents/skills" apply --check "$HOME/.agents/local-adaptations/codex-compat.patch" &&
  git -C "$HOME/.agents/skills" apply "$HOME/.agents/local-adaptations/codex-compat.patch"
```

If both checks fail, reconcile the changed files with the patch and refresh it against the new upstream versions. Leave installer provenance in `~/.agents/.skill-lock.json` to the installer.

## Validation

Use the existing `auto-budget` Conda environment, which has PyYAML. From the repo root, run:

```sh
(
  validator="$HOME/.codex/skills/.system/skill-creator/scripts/quick_validate.py"
  for name in create-verification-skill grilling codebase-design improve-codebase-architecture domain-modeling; do
    conda run -n auto-budget python "$validator" "$HOME/.agents/skills/$name" || exit 1
  done
  for name in verify-auto-budget financial-correctness-review; do
    conda run -n auto-budget python "$validator" ".agents/skills/$name" || exit 1
  done
)
```

Open a fresh Codex session from the repository and check the skill picker. Use `$improve-codebase-architecture` to invoke the architecture workflow explicitly. Check its report scaffold offline before using an optional CDN.
