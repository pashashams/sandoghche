# Copyright (c) 2026, Sandoghche
# Schema-only patch (P1 / Gate B). NO financial logic, NO DB triggers.
#
# Composite (customer, asset_code) index for the two immutable ledgers. Shares one
# idempotent implementation with the after_install/after_migrate hooks
# (sandoghche_core/setup.py), since patches.txt entries are skipped on fresh installs.

from sandoghche_core.setup import ensure_ledger_indexes


def execute():
	ensure_ledger_indexes()
