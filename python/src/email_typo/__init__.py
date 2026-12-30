"""Suggests the right address when an email domain is mistyped: jane@gmial.com -> jane@gmail.com.

Offline, standard library only. Same rules and data as the JavaScript package.
"""
from __future__ import annotations

import json
import re
from importlib import resources
from typing import Iterable, Optional

__version__ = "1.0.0"
__all__ = ["suggest", "suggest_domain", "distance", "__version__"]

_DATA = json.loads(resources.files(__package__).joinpath("domains.json").read_text("utf-8"))
_TARGETS: list = _DATA["targets"]
_LEGIT = set(_DATA["legit"]) | set(_TARGETS)
_TLD_FIXES: dict = _DATA["tld_fixes"]


def distance(a: str, b: str) -> int:
    """Damerau-Levenshtein (optimal string alignment): a swap of two neighbours counts as one edit."""
    if a == b:
        return 0
    d = [[i] + [0] * len(b) for i in range(len(a) + 1)]
    for j in range(1, len(b) + 1):
        d[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                d[i][j] = min(d[i][j], d[i - 2][j - 2] + 1)
    return d[len(a)][len(b)]


def _clean(domain: str) -> str:
    d = re.sub(r"[,;]", ".", domain.strip().lower())
    d = re.sub(r"\s+", "", d)
    d = re.sub(r"\.{2,}", ".", d)
    return d.strip(".")


def _fix_tld(domain: str) -> Optional[str]:
    i = domain.find(".")
    if i < 1:
        return None
    fixed = _TLD_FIXES.get(domain[i + 1:])
    return f"{domain[:i]}.{fixed}" if fixed else None


def suggest_domain(domain: str, domains: Iterable[str] = (), legit: Iterable[str] = ()) -> Optional[str]:
    """The corrected domain, or None when it looks right (or isn't close to a known provider).

    ``domains`` adds providers to suggest; ``legit`` adds domains that must never be corrected.
    """
    raw = str(domain or "").strip().lower()
    d = _clean(raw)
    if not d or "." not in d:
        return None
    targets = _TARGETS + [_clean(x) for x in domains]
    allowed = _LEGIT | set(targets) | {_clean(x) for x in legit}
    if d in allowed:
        return d if d != raw else None  # only the formatting was wrong
    tld = _fix_tld(d)
    if tld and tld in allowed:
        return tld
    best, best_dist = None, 3
    for cand in (c for c in (d, tld) if c):
        for t in targets:
            if abs(len(t) - len(cand)) > 2:
                continue
            dist = distance(cand, t)
            if dist < best_dist:
                best, best_dist = t, dist
    # Two edits is too loose for short domains: allow it only from 9 characters.
    if best and (best_dist == 1 or (best_dist == 2 and len(d) >= 9)):
        return best
    return None


def suggest(email: str, domains: Iterable[str] = (), legit: Iterable[str] = ()) -> Optional[str]:
    """The corrected address ("jane@gmail.com"), or None when there is nothing to suggest."""
    s = str(email or "").strip()
    at = s.rfind("@")
    if at < 1 or at == len(s) - 1:
        return None
    local = s[:at].strip()
    fixed = suggest_domain(s[at + 1:], domains, legit)
    return f"{local}@{fixed}" if fixed and local else None
