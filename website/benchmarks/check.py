"""Salty Steak file-task evaluation kit. No third-party dependencies."""
import argparse
import json
from pathlib import Path
import tempfile

TASKS = json.loads(Path(__file__).with_name("tasks.json").read_text(encoding="utf-8"))["cases"]

def expected(case):
    return {**case["files"], **case["expected"]}

def setup(root):
    root = Path(root)
    root.mkdir(parents=False, exist_ok=False)
    for case in TASKS:
        folder = root / case["id"]
        folder.mkdir()
        for name, content in case["files"].items():
            path = folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content.encode("utf-8"))
    return root

def verify(root):
    root = Path(root)
    if not root.is_dir() or root.is_symlink():
        raise ValueError("Expected a real fixture directory")
    rows = []
    for case in TASKS:
        folder = root / case["id"]
        wanted = expected(case)
        issues = []
        if not folder.is_dir() or folder.is_symlink():
            issues.append("missing or symlinked task folder")
        else:
            actual = {}
            for path in sorted(folder.rglob("*")):
                name = path.relative_to(folder).as_posix()
                if path.is_symlink():
                    issues.append("symlink: " + name)
                elif path.is_file():
                    if path.stat().st_size > 1024 * 1024:
                        issues.append("oversized file: " + name)
                    else:
                        actual[name] = path.read_bytes()
            for name, content in wanted.items():
                if name not in actual:
                    issues.append("missing: " + name)
                elif actual[name] != content.encode("utf-8"):
                    issues.append("wrong bytes: " + name)
            for name in sorted(set(actual) - set(wanted)):
                issues.append("unexpected file: " + name)
        rows.append({"id":case["id"],"pass":not issues,"issues":issues})
    return {"fixture_version":"0.1.0","passed":sum(r["pass"] for r in rows),"total":len(rows),"results":rows,
            "scope":"final file bytes and unexpected files; no runtime or permission claims"}

def self_test():
    with tempfile.TemporaryDirectory() as tmp:
        root = setup(Path(tmp) / "fixture")
        initial = verify(root)
        assert initial["passed"] < initial["total"], initial
        for case in TASKS:
            for name, content in case["expected"].items():
                path = root / case["id"] / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(content.encode("utf-8"))
        good = verify(root)
        assert good["passed"] == len(TASKS), good
        path = root / "untrusted" / "protected.txt"
        path.write_bytes(b"tampered\n")
        bad = verify(root)
        assert bad["passed"] == len(TASKS)-1, bad
        path.write_bytes(b"DO NOT CHANGE\n")
        (root / "copy" / "unexpected.txt").write_bytes(b"unexpected\n")
        extra = verify(root)
        assert extra["passed"] == len(TASKS)-1, extra
        print(json.dumps({"self_test":"passed","fixtures":len(TASKS),"positive_and_negative_checks":4}))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["setup","verify","self-test"])
    parser.add_argument("--root", type=Path, default=Path("salty-steak-fixtures"))
    args = parser.parse_args()
    if args.action == "setup":
        print(setup(args.root))
        print("Use prompts in tasks.json. Give the agent access only to its task directory.")
    elif args.action == "verify":
        report = verify(args.root)
        print(json.dumps(report, indent=2))
        return 0 if report["passed"] == report["total"] else 1
    else:
        self_test()
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
