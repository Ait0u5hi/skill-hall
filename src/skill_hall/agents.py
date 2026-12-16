"""Where each agent tool reads skills from, taken from each tool's own documentation.

Every adapter cites the page it follows and the date that page was last read. A folder rule the page does not
state is written as an assumption in the adapter's notes, never presented as documented.
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path

from .config import AgentOverride
from .paths import encodable

CHECKED = "2026-12-02"

# How deep below a folder a tool finds skills: "children" = <folder>/<name>/SKILL.md, "grandchildren" =
# <folder>/<group>/<name>/SKILL.md, "nested" = any depth (grouping folders allowed).
DEPTHS = ("children", "grandchildren", "nested")


@dataclass(frozen=True)
class FolderSpec:
    path: Path
    role: str  # user | synced | plugin | shared | global | builtin
    depth: str
    prefix: str | None = None  # the namespace the tool shows before the skill name, if any
    plugin: str | None = None  # the plugin's install key, for plugin folders


@dataclass
class AgentTool:
    id: str
    name: str
    docs: list[dict]
    folders: list[FolderSpec]
    winner: str  # same-name copies: "all" listed, "first" kept, or "last" kept (folder order)
    duplicate_rule: str
    not_read: list[str]
    notes: list[str] = field(default_factory=list)


def _doc(url: str, says: str, checked: str = CHECKED) -> dict:
    return {"url": url, "checked": checked, "says": says}


def agent_tools(home: Path, overrides: dict[str, AgentOverride]) -> list[AgentTool]:
    """The agent tools read by default, with any folder overrides from the configuration applied."""
    tools = [_claude_code(home), _codex(home), _pi(home), _zed(home), _opencode(home), _antigravity(home),
             _copilot(home)]
    result = []
    for tool in tools:
        override = overrides.get(tool.id)
        if override is not None and not override.enabled:
            continue
        if override is not None and override.folders is not None:
            plain_roles = {"user", "shared", "global"}
            template = next((f for f in tool.folders if f.role in plain_roles), None)
            depth = template.depth if template else "children"
            role = template.role if template else "global"
            kept = [f for f in tool.folders if f.role not in plain_roles]
            tool.folders = [FolderSpec(p, role, depth) for p in override.folders] + kept
            tool.notes.append("Folders set in the configuration replace the documented ones.")
        result.append(tool)
    return result


def _claude_code(home: Path) -> AgentTool:
    claude = home / ".claude"
    folders = [
        FolderSpec(claude / "skills", "user", "children"),
        FolderSpec(claude / "skills" / "synced", "synced", "grandchildren", prefix="anthropic-skills"),
    ]
    plugin_folders, plugin_notes = _claude_plugins(claude)
    return AgentTool(
        id="claude-code",
        name="Claude Code",
        docs=[
            _doc("https://code.claude.com/docs/en/skills",
                 "Personal skills: ~/.claude/skills/<skill-name>/SKILL.md. Plugin skills: <plugin>/skills/<skill-name>/SKILL.md, "
                 "listed as plugin-name:skill-name."),
            _doc("https://code.claude.com/docs/en/settings",
                 "enabledPlugins in settings.json turns installed plugins on."),
        ],
        folders=folders + plugin_folders,
        winner="all",
        duplicate_rule="Claude Code lists each copy: plugin and synced copies carry a prefix (plugin-name:, "
                       "anthropic-skills:), so the model sees one short name more than once.",
        not_read=[
            "Skills built into Claude Code are not files on disk.",
            "Plugins and skills a signed-in claude.ai account supplies to a session are not on disk, except the synced copies.",
            "Project and nested .claude/skills folders depend on the working directory and are not read.",
            "Plugins enabled for one project only are not read.",
        ],
        notes=[
            "The synced/<id>/<name>/ layout of claude.ai copies and their anthropic-skills: prefix were observed on a machine "
            "on 2026-12-02; the documentation read that day does not describe them.",
            "Plugin install records (~/.claude/plugins/installed_plugins.json) were read as found on disk; the documentation "
            "read on 2026-12-02 does not describe that file.",
        ] + plugin_notes,
    )


def _claude_plugins(claude: Path) -> tuple[list[FolderSpec], list[str]]:
    """Enabled, user-scope plugins: settings.json enabledPlugins joined with plugins/installed_plugins.json."""
    notes: list[str] = []
    settings_path = claude / "settings.json"
    installed_path = claude / "plugins" / "installed_plugins.json"
    if not settings_path.is_file() or not installed_path.is_file():
        return [], notes
    try:
        settings = json.loads(settings_path.read_text(encoding="utf-8"))
        installed = json.loads(installed_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, ValueError) as exc:
        notes.append(f"Plugins were not read: settings.json or installed_plugins.json could not be parsed ({exc.__class__.__name__}).")
        return [], notes
    enabled = settings.get("enabledPlugins") if isinstance(settings, dict) else None
    records = installed.get("plugins", installed) if isinstance(installed, dict) else None
    if not isinstance(enabled, dict) or not isinstance(records, dict):
        return [], notes
    folders = []
    for key in sorted(k for k, on in enabled.items() if on is True):
        entries = records.get(key)
        if isinstance(entries, dict):
            entries = [entries]
        if not isinstance(entries, list):
            notes.append(f"Plugin {key} is enabled but has no install record.")
            continue
        for entry in entries:
            if not isinstance(entry, dict) or entry.get("scope", "user") != "user":
                continue
            install = entry.get("installPath")
            if not isinstance(install, str) or not install:
                continue
            if not encodable(install):
                notes.append(f"Plugin {key} has an install path that is not valid text; it was not read.")
                continue
            root = Path(install)
            name = key.split("@", 1)[0]
            for skills_dir in _plugin_skill_dirs(root):
                folders.append(FolderSpec(skills_dir, "plugin", "children", prefix=name, plugin=key))
    return folders, notes


def _plugin_skill_dirs(root: Path) -> list[Path]:
    """<plugin>/skills, plus any folders the plugin's manifest names under "skills"."""
    dirs = [root / "skills"]
    manifest = root / ".claude-plugin" / "plugin.json"
    try:
        data = json.loads(manifest.read_text(encoding="utf-8")) if manifest.is_file() else {}
    except (OSError, UnicodeDecodeError, ValueError):
        data = {}
    extra = data.get("skills") if isinstance(data, dict) else None
    if isinstance(extra, str):
        extra = [extra]
    if isinstance(extra, list):
        for item in extra:
            if isinstance(item, str) and item and encodable(item) and not item.startswith("/") \
                    and ".." not in Path(item).parts:
                candidate = root / item
                if candidate not in dirs:
                    dirs.append(candidate)
    return dirs


def _codex(home: Path) -> AgentTool:
    return AgentTool(
        id="codex",
        name="Codex",
        docs=[_doc("https://developers.openai.com/codex/skills",
                   "User skills: $HOME/.agents/skills. Symlinked skill folders are followed. If two skills share the same "
                   "name, Codex doesn't merge them; both can appear in skill selectors.")],
        folders=[FolderSpec(home / ".agents" / "skills", "shared", "children")],
        winner="all",
        duplicate_rule="Codex lists each copy.",
        not_read=["Repository, admin and system skill locations depend on the working directory or the install and are not read."],
        notes=["Read as direct children: the page does not say whether nested folders are scanned."],
    )


def _pi(home: Path) -> AgentTool:
    return AgentTool(
        id="pi",
        name="Pi",
        docs=[_doc("https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md",
                   "Pi also supports ~/.agents/skills/. Directories containing SKILL.md are discovered recursively. Name "
                   "collisions keep the first discovered skill and produce a warning.")],
        folders=[FolderSpec(home / ".agents" / "skills", "shared", "nested")],
        winner="first",
        duplicate_rule="Pi keeps the first copy it finds and warns about the other.",
        not_read=["Pi's own user skills folder is not read: the skills page read on 2026-12-02 does not give its path."],
        notes=["Discovery order between same-named copies is not documented; the first in path order is taken as kept."],
    )


def _zed(home: Path) -> AgentTool:
    return AgentTool(
        id="zed",
        name="Zed",
        docs=[_doc("https://zed.dev/docs/ai/skills",
                   "Copy a skill's folder into ~/.agents/skills/ for global use. Each skill is a direct child of the skills "
                   "root; nesting skills inside subfolders is not supported. A project-local skill takes precedence over a "
                   "global one of the same name.")],
        folders=[FolderSpec(home / ".agents" / "skills", "shared", "children")],
        winner="all",
        duplicate_rule="The page does not say what Zed does with two global skills of one name.",
        not_read=["Project .agents/skills folders depend on the open project and are not read."],
    )


def _opencode(home: Path) -> AgentTool:
    return AgentTool(
        id="opencode",
        name="OpenCode",
        docs=[_doc("https://opencode.ai/docs/skills",
                   "Global: ~/.config/opencode/skills; global compatibility: ~/.claude/skills and ~/.agents/skills. SKILL.md "
                   "files can be nested in grouping directories. If two sources define a skill, the source registered later "
                   "supplies it: .claude/skills, then .agents/skills, then ~/.config/opencode/skills.")],
        folders=[
            FolderSpec(home / ".claude" / "skills", "global", "nested"),
            FolderSpec(home / ".agents" / "skills", "global", "nested"),
            FolderSpec(home / ".config" / "opencode" / "skills", "global", "nested"),
        ],
        winner="last",
        duplicate_rule="OpenCode loads one copy: the folder registered later wins (~/.claude/skills, then ~/.agents/skills, "
                       "then ~/.config/opencode/skills).",
        not_read=["Project folders and skills named in OpenCode's own configuration are not read.",
                  "Root-level *.md skill files are not read; only folders holding a SKILL.md are."],
        notes=["The page states no nesting limit; folders are read up to 12 levels deep."],
    )


def _antigravity(home: Path) -> AgentTool:
    return AgentTool(
        id="antigravity",
        name="Antigravity",
        docs=[_doc("https://antigravity.google/docs/skills",
                   "Global skills: ~/.gemini/config/skills/<skill-folder>/ (all workspaces, shared with the Antigravity "
                   "app)."),
              _doc("https://antigravity.google/docs/skills",
                   "The customization guide the app installs with its built-in skills: built-in customizations are "
                   "default skills bundled with the application; on a name conflict ~/.gemini/config/ wins over them.")],
        folders=[FolderSpec(home / ".gemini" / "config" / "skills", "global", "children"),
                 FolderSpec(home / ".gemini" / "antigravity" / "builtin" / "skills", "builtin", "children")],
        winner="first",
        duplicate_rule="Antigravity loads one copy: a skill in ~/.gemini/config/skills overrides a built-in skill of the "
                       "same name.",
        not_read=["Plugin-provided skills (~/.gemini/config/plugins/<plugin>/skills/) are not read in this version.",
                  "The Antigravity CLI's own folders (~/.gemini/antigravity-cli/builtin/skills/, "
                  "~/.gemini/antigravity-cli/skills/, ~/.gemini/skills/) are not read in this version.",
                  "Workspace .agents/skills folders depend on the open workspace and are not read."],
    )


AGENT_PLUGINS_SCHEMAS = ("https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
                         "https://agent-plugins.org/schemas/1.1.0/plugin.schema.json")
# Where a legacy Copilot plugin's manifest may be, in the order Copilot looks (cli-plugin-reference, read 2026-12-16).
COPILOT_MANIFESTS = (".plugin/plugin.json", "plugin.json", ".github/plugin/plugin.json", ".claude-plugin/plugin.json")


def _jsonc(path: Path) -> object:
    """A JSON file that may open with // comment lines, as ~/.copilot/config.json does."""
    text = path.read_text(encoding="utf-8")
    return json.loads("\n".join(line for line in text.splitlines() if not line.lstrip().startswith("//")))


def _relative_dirs(root: Path, value: object) -> list[Path]:
    items = [value] if isinstance(value, str) else value if isinstance(value, list) else []
    out = []
    for item in items:
        if isinstance(item, str) and item and encodable(item) and not item.startswith("/") \
                and ".." not in Path(item).parts and root / item not in out:
            out.append(root / item)
    return out


def _copilot_plugin_skill_dirs(root: Path) -> list[Path]:
    """A Copilot plugin's skill folders: skills/ for an Agent Plugins manifest; for a legacy one, the manifest's
    "skills" (a path or a list of paths, which replaces the default), else skills/."""
    root_manifest = root / "plugin.json"
    for rel in COPILOT_MANIFESTS:
        path = root / rel
        if not path.is_file():
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, UnicodeDecodeError, ValueError):
            data = {}
        if not isinstance(data, dict):
            data = {}
        if path == root_manifest and data.get("$schema") in AGENT_PLUGINS_SCHEMAS:
            return [root / "skills"]
        if "skills" in data:
            return _relative_dirs(root, data["skills"])
        break
    return [root / "skills"]


def copilot_extra_folders(home: Path) -> tuple[list[FolderSpec], list[str]]:
    """The enabled plugins in ~/.copilot/config.json (installedPlugins: cache_path, enabled) and the folders in
    ~/.copilot/settings.json skillDirectories (`copilot skill add`), in Copilot's order: plugins, then those folders."""
    notes: list[str] = []
    folders: list[FolderSpec] = []
    base = home / ".copilot"
    config = base / "config.json"
    if config.is_file():
        try:
            data = _jsonc(config)
        except (OSError, UnicodeDecodeError, ValueError) as exc:
            data = None
            notes.append(f"Plugins were not read: ~/.copilot/config.json could not be parsed ({exc.__class__.__name__}).")
        plugins = data.get("installedPlugins") if isinstance(data, dict) else None
        for entry in plugins if isinstance(plugins, list) else []:
            if not isinstance(entry, dict) or entry.get("enabled") is False:
                continue
            install, name = entry.get("cache_path"), entry.get("name")
            if not isinstance(install, str) or not install.startswith("/") or not isinstance(name, str) or not name:
                continue
            if not encodable(install):
                notes.append(f"Plugin {name} has an install path that is not valid text; it was not read.")
                continue
            market = entry.get("marketplace")
            key = f"{name}@{market}" if isinstance(market, str) and market else name
            for skills_dir in _copilot_plugin_skill_dirs(Path(install)):
                folders.append(FolderSpec(skills_dir, "plugin", "nested", plugin=key))
    settings = base / "settings.json"
    if settings.is_file():
        try:
            data = _jsonc(settings)
        except (OSError, UnicodeDecodeError, ValueError) as exc:
            data = None
            notes.append("Folders added with `copilot skill add` were not read: ~/.copilot/settings.json could not be "
                         f"parsed ({exc.__class__.__name__}).")
        added = data.get("skillDirectories") if isinstance(data, dict) else None
        for item in added if isinstance(added, list) else []:
            if isinstance(item, str) and encodable(item) and (item.startswith("/") or item.startswith("~/")):
                path = home / item[2:] if item.startswith("~/") else Path(item)
                if all(f.path != path for f in folders):
                    folders.append(FolderSpec(path, "user", "nested"))
    return folders, notes


def _copilot(home: Path) -> AgentTool:
    extra, extra_notes = copilot_extra_folders(home)
    return AgentTool(
        id="copilot",
        name="GitHub Copilot",
        docs=[_doc("https://docs.github.com/en/copilot/concepts/agents/about-agent-skills",
                   "Personal skills: ~/.copilot/skills or ~/.agents/skills. Project skills: .github/skills, "
                   ".claude/skills or .agents/skills.", "2026-12-15"),
              _doc("https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills",
                   "Each skill gets its own subdirectory with a SKILL.md file; add another folder with "
                   "`copilot skill add`.", "2026-12-15"),
              _doc("https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference",
                   "Skills use first-found-wins precedence: project, then ~/.copilot/skills and ~/.agents/skills, then "
                   "plugin skills/ folders, then custom folders. A legacy plugin.json is looked for at .plugin/, the "
                   "root, .github/plugin/ and .claude-plugin/, in that order; its skills field is a path or a list, "
                   "default skills/. Installed plugins are kept under ~/.copilot/installed-plugins/.", "2026-12-16")],
        folders=[FolderSpec(home / ".copilot" / "skills", "user", "nested"),
                 FolderSpec(home / ".agents" / "skills", "shared", "nested")] + extra,
        winner="first",
        duplicate_rule="Copilot loads one copy, the first found: ~/.copilot/skills, then ~/.agents/skills, then "
                       "installed plugins, then folders added with `copilot skill add`.",
        not_read=["Built-in skills are not files on disk.",
                  "COPILOT_SKILLS_DIRS is set in Copilot's own environment and is not read.",
                  "A legacy plugin with no skills/ folder whose root holds a SKILL.md is itself a skill; that root "
                  "is not read.",
                  "A COPILOT_HOME other than ~/.copilot is not followed.",
                  "Project .github/skills, .agents/skills and .claude/skills folders depend on the working directory "
                  "and are not read.",
                  "VS Code agent mode reads more folders through its chat.agentSkillsLocations setting; those are "
                  "not read."],
        notes=["Copilot CLI's own help (`copilot help skills`, version 1.0.121) says that when two skills share a "
               "name, the first one found wins.",
               "Measured with Copilot CLI 1.0.121 on 2026-12-15: skills are found at any depth below a skills folder, "
               "a folder holding a SKILL.md is not searched further, and a skill in ~/.copilot/skills wins over a "
               "same-named one in ~/.agents/skills. The pages read that day do not state the depth or the order.",
               "Plugins and added folders, measured with Copilot CLI 1.0.121 on 2026-12-16 and checked against the CLI "
               "plugin reference (docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference): "
               "installed plugins are listed in ~/.copilot/config.json (installedPlugins, with cache_path and "
               "enabled; `copilot plugin disable` sets enabled to false); a legacy manifest's skills field (a path "
               "or a list) replaces the default skills/; `copilot skill add DIR` adds DIR to skillDirectories in "
               "~/.copilot/settings.json; a personal skill wins over a plugin's, and a plugin's over an added "
               "folder's. That plugin skill folders are searched at any depth is assumed from the personal folders."]
        + extra_notes,
    )
