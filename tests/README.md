# Regression tests

Run python3 scripts/generate_demo.py from the repository root twice and compare
web/public/data with the committed fixtures using git diff --exit-code web/public/data.
From web/ run npm test to validate file hashes, monthly keys, polygons and schemas.
All demo dates, well visits and signals are fictional. Depth is derived from the
synthetic storage signal and cannot serve as independent validation.
