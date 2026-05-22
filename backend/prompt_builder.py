"""Builds the full LLM prompt from sourcebook content, game state, and player choice."""
from pathlib import Path
from jinja2 import Environment, FileSystemLoader
from models import GameState

SOURCEBOOK_DIR = Path(__file__).parent / "sourcebook"
TEMPLATES_DIR = Path(__file__).parent / "templates"

_jinja = Environment(loader=FileSystemLoader(str(TEMPLATES_DIR)))


def _read_sourcebook_file(name: str) -> str:
    path = SOURCEBOOK_DIR / name
    if not path.exists():
        raise FileNotFoundError(f"Sourcebook file missing: {path}")
    return path.read_text()


def load_sourcebook() -> dict[str, str]:
    return {
        "characters": _read_sourcebook_file("characters.txt"),
        "world_rules": _read_sourcebook_file("world_rules.txt"),
        "tone": _read_sourcebook_file("tone.txt"),
    }


def build_system_prompt(state: GameState, choice: str) -> str:
    sourcebook = load_sourcebook()
    template = _jinja.get_template("system_prompt.j2")
    return template.render(
        characters=sourcebook["characters"],
        world_rules=sourcebook["world_rules"],
        tone=sourcebook["tone"],
        state_json=state.model_dump_json(indent=2),
        choice=choice,
    )


def build_user_message(choice: str) -> str:
    return f"I choose option {choice}."
