python3 -m http.server 8765 --bind 127.0.0.1 > "$RUNNER_TEMP/atlantis-http.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:8765/musurgia-atlantis/experimental/ > /dev/null; then break; fi
  sleep 1
done
harness_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cat -- "$harness_dir/atlantis-public-browser-smoke-001.cjs.part" "$harness_dir/atlantis-public-browser-smoke-002.cjs.part" "$harness_dir/atlantis-public-browser-smoke-003.cjs.part" "$harness_dir/atlantis-public-browser-smoke-004.cjs.part" "$harness_dir/atlantis-public-browser-smoke-005.cjs.part" "$harness_dir/atlantis-public-browser-smoke-006.cjs.part" "$harness_dir/atlantis-public-browser-smoke-007.cjs.part" > "$RUNNER_TEMP/atlantis-ci/smoke.cjs"
printf "%s  %s\n" "cde7313a8cad75c0a289e44d5aa21036202432dfa232ee87e88baccecba794cb" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" | sha256sum --check --status
node "$RUNNER_TEMP/atlantis-ci/smoke.cjs"
