#!/usr/bin/env bash
# Runs every check that must pass before a pull request is merged.
set -uo pipefail
cd "$(dirname "$0")/.."

npm run -s lint & lint=$!
npm run -s typecheck & types=$!
npm run -s test & tests=$!

fail=0
wait $lint || { echo "lint failed"; fail=1; }
wait $types || { echo "typecheck failed"; fail=1; }
wait $tests || { echo "tests failed"; fail=1; }

# Refuse to continue if something that looks like a credential is tracked.
if git grep -nIE '(sk-[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)' -- . ':!scripts/verify-local.sh'; then
  echo "possible secret found"; fail=1
fi

[ $fail -eq 0 ] && echo "All checks passed."
exit $fail
