# Copyright (c) 2026, Sandoghche
# P2 / Gate C — DB immutability triggers (ADR-0006 L4). Shares the idempotent
# implementation with the after_install/after_migrate hooks (setup.py), since
# patches.txt entries are skipped on a fresh install. NO financial logic.

from sandoghche_core.setup import ensure_immutability_triggers


def execute():
	ensure_immutability_triggers()
