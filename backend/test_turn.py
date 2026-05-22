"""End-to-end test: verify state serialization, TurnRequest roundtrip, and prompt building."""
import json
from models import GameState, TurnRequest, Relationship

initial_state = GameState()


def test_state_is_valid_json():
    """Verify GameState serializes to valid JSON."""
    raw = initial_state.model_dump_json()
    parsed = json.loads(raw)
    assert parsed["wealth"] == 25000
    assert parsed["reputation"] == 50
    assert parsed["scene_count"] == 0
    print("PASS: state serializes correctly")


def test_turn_request_roundtrips():
    """Verify TurnRequest serialization."""
    req = TurnRequest(
        session_id="test_session",
        state=initial_state,
        choice="START",
    )
    raw = req.model_dump_json()
    parsed = json.loads(raw)
    assert parsed["session_id"] == "test_session"
    assert parsed["choice"] == "START"
    print("PASS: TurnRequest serializes correctly")


def test_prompt_builder_output():
    """Verify prompt builder produces valid system prompt."""
    from prompt_builder import build_system_prompt

    prompt = build_system_prompt(initial_state, "START")
    assert len(prompt) > 1000
    assert "FRANK ALGERNON COWPERWOOD" in prompt
    assert "SOCIAL HIERARCHY" in prompt
    assert "NARRATIVE TONE" in prompt
    print(f"PASS: system prompt built ({len(prompt)} chars)")


def test_relationship_model():
    """Verify Relationship model constraints."""
    rel = Relationship(affection=75, trust=60, status="ally", current_goal="support_cowperwood")
    assert rel.affection == 75
    assert rel.status == "ally"
    print("PASS: relationship model works")


def test_game_state_with_relationships():
    """Verify GameState with nested relationships."""
    state = GameState(
        scene="Test scene",
        relationships={
            "aileen_butler": Relationship(
                affection=85, trust=90, status="secret_lover",
                current_goal="convince_frank_to_leave_lillian"
            ),
        }
    )
    raw = state.model_dump_json()
    parsed = json.loads(raw)
    assert "aileen_butler" in parsed["relationships"]
    assert parsed["relationships"]["aileen_butler"]["affection"] == 85
    print("PASS: GameState with relationships serializes correctly")


if __name__ == "__main__":
    test_state_is_valid_json()
    test_turn_request_roundtrips()
    test_prompt_builder_output()
    test_relationship_model()
    test_game_state_with_relationships()
    print("\nAll tests passed.")
    print("\nNOTE: LLM integration test requires DEEPSEEK_API_KEY set and a running server.")
    print("To manually test the full loop:")
    print("  1. Start server: uvicorn main:app --port 8000")
    print("  2. curl -X POST http://localhost:8000/turn \\")
    print('       -H "Content-Type: application/json" \\')
    print(f'       -d \'{{"session_id":"test","state":{initial_state.model_dump_json()},"choice":"START"}}\'')
