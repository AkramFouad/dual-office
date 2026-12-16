#!/usr/bin/env python3
"""Deterministic Python gate runner template from Dual-Office v3.1.0."""

import shutil
import subprocess
import sys

CHECKS = [
    ("ruff", ["ruff", "check", "."]),
    ("mypy", ["mypy", "."]),
    ("pytest", ["pytest"]),
]


def print_table(rows: list[tuple[str, str, str]]) -> None:
    print("\n| Check | Command | Status |")
    print("|---|---|---|")
    for name, cmd_str, status in rows:
        print(f"| {name} | `{cmd_str}` | {status} |")


def main() -> int:
    rows: list[tuple[str, str, str]] = []
    missing = not CHECKS
    for name, cmd in CHECKS:
        cmd_str = " ".join(cmd)
        if shutil.which(cmd[0]) is None:
            missing = True
            rows.append((name, cmd_str, "NOT VERIFIED (tool missing)"))
            continue

        print(f"\n[GATE] Running: {cmd_str}")
        proc = subprocess.run(cmd)
        if proc.returncode != 0:
            rows.append((name, cmd_str, f"FAIL (exit {proc.returncode})"))
            print_table(rows)
            return 1
        rows.append((name, cmd_str, "PASS"))

    print_table(rows)
    if missing:
        print("NOT VERIFIED: required checks unavailable")
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
