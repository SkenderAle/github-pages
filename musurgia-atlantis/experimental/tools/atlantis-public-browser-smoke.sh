python3 -m http.server 8765 --bind 127.0.0.1 > "$RUNNER_TEMP/atlantis-http.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:8765/musurgia-atlantis/experimental/ > /dev/null; then break; fi
  sleep 1
done
harness_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cat -- "$harness_dir/atlantis-public-browser-smoke-001.cjs.part" "$harness_dir/atlantis-public-browser-smoke-002.cjs.part" "$harness_dir/atlantis-public-browser-smoke-003.cjs.part" "$harness_dir/atlantis-public-browser-smoke-004.cjs.part" "$harness_dir/atlantis-public-browser-smoke-005.cjs.part" "$harness_dir/atlantis-public-browser-smoke-006.cjs.part" "$harness_dir/atlantis-public-browser-smoke-007.cjs.part" > "$RUNNER_TEMP/atlantis-ci/smoke.cjs"
printf "%s  %s\n" "57356c8b2fcb7188317d8ebe72596a985277216a43b6c244650558176966e690" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" | sha256sum --check --status
if [[ -z "${ATLANTIS_SHARD:-}" ]]; then
  node "$RUNNER_TEMP/atlantis-ci/smoke.cjs"
else
  python3 "$harness_dir/atlantis-public-browser-partition.py" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" "$harness_dir/atlantis-public-browser-partition-proof.json" "$ATLANTIS_DEVICE" "$ATLANTIS_SHARD" "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs"
  node --check "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs"
  node "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs" | tee "$RUNNER_TEMP/atlantis-ci/shard.log"
  python3 "$harness_dir/atlantis-public-browser-partition.py" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" "$harness_dir/atlantis-public-browser-partition-proof.json" "$ATLANTIS_DEVICE" "$ATLANTIS_SHARD" "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs" "$RUNNER_TEMP/atlantis-ci/shard.log"
fi
