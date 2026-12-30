import json
from pathlib import Path

from email_typo import distance, suggest, suggest_domain

ROOT = Path(__file__).resolve().parents[2]


def test_shared_cases():
    for given, expected in json.loads((ROOT / "data" / "cases.json").read_text()):
        assert suggest(given) == expected, given


def test_options():
    assert suggest("a@acmemial.com") is None
    assert suggest("a@acmemial.com", domains=["acmemail.com"]) == "a@acmemail.com"
    assert suggest("a@gmai.com", legit=["gmai.com"]) is None


def test_distance_and_case():
    assert distance("gmial", "gmail") == 1
    assert suggest_domain("GMAIL.COM") is None


def test_package_data_equals_shared_data():
    pkg = Path(__file__).resolve().parents[1] / "src" / "email_typo" / "domains.json"
    assert json.loads(pkg.read_text()) == json.loads((ROOT / "data" / "domains.json").read_text())
