#!/usr/bin/env python3
"""Kroton test report: turns Jest results into an Excel report and a Markdown summary.

Usage (from the repo root):
  python3 scripts/test_report.py --jest app/test-results.json --coverage app/coverage/coverage-summary.json \
      --label "PR #2" --xlsx test-report.xlsx --md test-report.md

Rules it enforces (exit code 1 if broken):
  - every test title starts with an ID like [TGT-07], whose area is listed in docs/testing/features.json
  - IDs are unique
  - no failing tests
Tests whose ID is not in docs/testing/baseline.json are NEW (this change); the rest are REGRESSION.
"""
import argparse
import datetime as dt
import json
import pathlib
import re
import sys

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = pathlib.Path(__file__).resolve().parent.parent
ID_RE = re.compile(r"^\[(?P<id>(?P<area>[A-Z]+(?:-[A-Z]+)*)-(?P<n>\d{2,3}))\]\s*(?P<title>.*)$")

HEAD = PatternFill("solid", fgColor="10201F")
PASS = PatternFill("solid", fgColor="D9F5EF")
FAIL = PatternFill("solid", fgColor="FBDADA")
NEW = PatternFill("solid", fgColor="E6EEFF")
WHITE_BOLD = Font(name="Arial", bold=True, color="FFFFFF")
BODY = Font(name="Arial", size=10)
BOLD = Font(name="Arial", size=10, bold=True)


def load(path, default=None):
    p = pathlib.Path(path)
    return json.loads(p.read_text()) if p.exists() else default


def collect(jest, areas, baseline_ids):
    tests, problems = [], []
    for suite in jest.get("testResults", []):
        file = str(pathlib.Path(suite["name"]).as_posix()).split("/app/")[-1]
        if not suite.get("assertionResults") and suite.get("status") == "failed":
            problems.append(f"Suite failed to run: {file}")
        for a in suite.get("assertionResults", []):
            m = ID_RE.match(a["title"])
            status = a["status"]
            if not m:
                problems.append(f"Test without an ID: {file} › {a['title']}")
                tid, area, title = "—", "—", a["title"]
            else:
                tid, area, title = m["id"], m["area"], m["title"]
                if area not in areas:
                    problems.append(f"Unknown area {area} in {tid} (add it to docs/testing/features.json)")
            tests.append({
                "id": tid, "area": area, "title": title, "group": " › ".join(a.get("ancestorTitles", [])),
                "file": file, "status": status, "ms": a.get("duration") or 0,
                "kind": "New" if tid not in baseline_ids else "Regression",
            })
    seen = {}
    for t in tests:
        if t["id"] != "—" and t["id"] in seen:
            problems.append(f"Duplicate test ID {t['id']}")
        seen[t["id"]] = True
    problems += [f"FAILED {t['id']}: {t['title']}" for t in tests if t["status"] == "failed"]
    return tests, problems


def coverage_for(area_files, cov):
    """Line coverage % across the files of an area (None if no data)."""
    if not cov or not area_files:
        return None
    covered = total = 0
    for path, data in cov.items():
        if path == "total":
            continue
        rel = path.split("/app/")[-1]
        if any(rel == f or rel.startswith(f) for f in area_files):
            covered += data["lines"]["covered"]
            total += data["lines"]["total"]
    return round(100 * covered / total, 1) if total else None


def summarise(tests, areas, cov):
    rows = []
    for code, meta in areas.items():
        ts = [t for t in tests if t["area"] == code]
        rows.append({
            "area": code, "feature": meta["feature"], "planned": bool(meta.get("planned")),
            "total": len(ts), "new": sum(t["kind"] == "New" for t in ts),
            "regression": sum(t["kind"] == "Regression" for t in ts),
            "passed": sum(t["status"] == "passed" for t in ts),
            "failed": sum(t["status"] == "failed" for t in ts),
            "coverage": coverage_for(meta.get("files", []), cov),
        })
    return rows


def style_header(ws, headers, widths):
    ws.append(headers)
    for i, w in enumerate(widths, 1):
        c = ws.cell(row=ws.max_row, column=i)
        c.fill, c.font, c.alignment = HEAD, WHITE_BOLD, Alignment(vertical="center", wrap_text=True)
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = ws.cell(row=ws.max_row + 1, column=1)


def write_xlsx(path, label, tests, rows, cov, baseline, problems):
    wb = Workbook()
    s = wb.active
    s.title = "Summary"
    total = len(tests)
    passed = sum(t["status"] == "passed" for t in tests)
    new = sum(t["kind"] == "New" for t in tests)
    s["A1"] = f"Kroton test report: {label}"
    s["A1"].font = Font(name="Arial", size=14, bold=True)
    facts = [
        ("Generated", dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")),
        ("Compared with", f"{baseline.get('release', '—')} ({baseline.get('date', '—')})"),
        ("Automated tests", total),
        ("Passed", passed),
        ("Failed", total - passed),
        ("New tests (this change)", new),
        ("Regression tests (already existed)", total - new),
        ("Line coverage, whole app", f"{cov['total']['lines']['pct']}%" if cov else "—"),
        ("Result", "PASS" if not problems else "FAIL"),
    ]
    for i, (k, v) in enumerate(facts, start=3):
        s.cell(row=i, column=1, value=k).font = BOLD
        c = s.cell(row=i, column=2, value=v)
        c.font = BODY
        if k == "Result":
            c.fill = PASS if v == "PASS" else FAIL
            c.font = BOLD
    s.append([])
    s.append(["By feature"])
    s.cell(row=s.max_row, column=1).font = Font(name="Arial", size=12, bold=True)
    hdr = ["Area", "Feature", "Tests", "New", "Regression", "Passed", "Failed", "Line coverage %", "Status"]
    s.append(hdr)
    hr = s.max_row
    for i, h in enumerate(hdr, 1):
        c = s.cell(row=hr, column=i)
        c.fill, c.font = HEAD, WHITE_BOLD
    for r in rows:
        status = "Planned, no tests yet" if r["planned"] and not r["total"] else ("FAIL" if r["failed"] else ("OK" if r["total"] else "No tests"))
        s.append([r["area"], r["feature"], r["total"], r["new"], r["regression"], r["passed"], r["failed"],
                  r["coverage"] if r["coverage"] is not None else "—", status])
        for c in s[s.max_row]:
            c.font = BODY
        s.cell(row=s.max_row, column=9).fill = FAIL if r["failed"] else (PASS if r["total"] else PatternFill())
    for col, w in zip("ABCDEFGHI", [34, 52, 8, 8, 12, 9, 9, 16, 22]):
        s.column_dimensions[col].width = w
    if problems:
        s.append([])
        s.append(["Problems"])
        s.cell(row=s.max_row, column=1).font = Font(name="Arial", size=12, bold=True, color="B00020")
        for p in problems:
            s.append([p])

    t = wb.create_sheet("Tests")
    style_header(t, ["Test ID", "Area", "New / Regression", "Result", "What it checks", "Group", "File", "ms"],
                 [12, 10, 16, 10, 70, 40, 38, 7])
    for x in sorted(tests, key=lambda x: (x["area"], x["id"])):
        t.append([x["id"], x["area"], x["kind"], x["status"].upper(), x["title"], x["group"], x["file"], x["ms"]])
        for c in t[t.max_row]:
            c.font = BODY
        t.cell(row=t.max_row, column=4).fill = PASS if x["status"] == "passed" else FAIL
        if x["kind"] == "New":
            t.cell(row=t.max_row, column=3).fill = NEW
    t.auto_filter.ref = f"A1:H{t.max_row}"

    if cov:
        c = wb.create_sheet("Coverage")
        style_header(c, ["File", "Lines %", "Branches %", "Functions %", "Statements %"], [52, 10, 12, 12, 13])
        for file, d in sorted(cov.items()):
            if file == "total":
                continue
            c.append([file.split("/app/")[-1], d["lines"]["pct"], d["branches"]["pct"], d["functions"]["pct"], d["statements"]["pct"]])
            for cell in c[c.max_row]:
                cell.font = BODY

    m = wb.create_sheet("Manual checks")
    style_header(m, ["Check ID", "What to do on the iPhone", "Expected", "Result (OK / Issue)", "Notes"], [10, 60, 50, 18, 40])
    for row in manual_checks():
        m.append(row + ["", ""])
        for cell in m[m.max_row]:
            cell.font = BODY
            cell.alignment = Alignment(wrap_text=True, vertical="top")
    wb.save(path)


def manual_checks():
    """Rows from docs/testing/manual-checklist.md table: | ID | Do | Expect |"""
    p = ROOT / "docs" / "testing" / "manual-checklist.md"
    rows = []
    for line in p.read_text().splitlines() if p.exists() else []:
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) == 3 and re.match(r"^MAN-\d+", cells[0]):
            rows.append(cells)
    return rows


def write_md(path, label, tests, rows, cov, baseline, problems):
    total = len(tests)
    passed = sum(t["status"] == "passed" for t in tests)
    new = [t for t in tests if t["kind"] == "New"]
    out = [f"## 🧪 Kroton test report: {label}", ""]
    out.append(f"**{'✅ PASS' if not problems else '❌ FAIL'}**: {passed}/{total} automated tests passed · "
               f"**{len(new)} new** · {total - len(new)} regression · "
               f"line coverage {cov['total']['lines']['pct'] if cov else '—'}% · compared with *{baseline.get('release', '—')}*")
    out += ["", "| Area | Feature | Tests | New | Regression | Failed | Coverage |", "|---|---|---:|---:|---:|---:|---:|"]
    for r in rows:
        if r["total"] or not r["planned"]:
            out.append(f"| {r['area']} | {r['feature']} | {r['total']} | {r['new']} | {r['regression']} | {r['failed']} | "
                       f"{str(r['coverage']) + '%' if r['coverage'] is not None else '—'} |")
    planned = [r["area"] for r in rows if r["planned"] and not r["total"]]
    if planned:
        out += ["", f"_Planned areas with no tests yet: {', '.join(planned)}_"]
    if new:
        out += ["", "<details><summary>New tests in this change</summary>", ""]
        out += [f"- `{t['id']}` {t['title']}" for t in sorted(new, key=lambda t: t["id"])]
        out += ["", "</details>"]
    if problems:
        out += ["", "### Problems", *[f"- {p}" for p in problems]]
    out += ["", "_Full report (Excel): workflow run → Artifacts → test-report._"]
    pathlib.Path(path).write_text("\n".join(out) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--jest", required=True)
    ap.add_argument("--coverage")
    ap.add_argument("--label", default="local run")
    ap.add_argument("--xlsx", default="test-report.xlsx")
    ap.add_argument("--md", default="test-report.md")
    a = ap.parse_args()

    areas = load(ROOT / "docs/testing/features.json")["areas"]
    baseline = load(ROOT / "docs/testing/baseline.json", {"ids": []})
    jest = load(a.jest)
    cov = load(a.coverage) if a.coverage else None
    tests, problems = collect(jest, areas, set(baseline.get("ids", [])))
    rows = summarise(tests, areas, cov)
    write_xlsx(a.xlsx, a.label, tests, rows, cov, baseline, problems)
    write_md(a.md, a.label, tests, rows, cov, baseline, problems)
    print(pathlib.Path(a.md).read_text())
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
