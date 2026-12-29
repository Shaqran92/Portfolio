# Run: python evaluate.py citypulse-evaluation.csv
# Each row contains sums, not averages, so high-volume groups are not overweighted.
import csv
import sys

with open(sys.argv[1], encoding="utf-8") as source:
    rows = list(csv.DictReader(source))
assert len(rows) == len({(r["zone_id"], r["month"]) for r in rows}) == 524
for period in ("2025-11", "2025-12", "2025"):
    sample = [r for r in rows if r["month"].startswith(period)]
    n = sum(int(r["hours"]) for r in sample)
    print(period, n, "zone-hours")
    for model in ("lightgbm", "prior_week"):
        errors = [float(r[model + "_absolute_error"]) for r in sample]
        assert all(e >= 0 for e in errors)
        print(model, round(sum(errors) / n, 4))
