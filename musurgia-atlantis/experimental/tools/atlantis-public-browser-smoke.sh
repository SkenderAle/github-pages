python3 -m http.server 8765 --bind 127.0.0.1 > "$RUNNER_TEMP/atlantis-http.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in {1..20}; do
  if curl -fsS http://127.0.0.1:8765/musurgia-atlantis/experimental/ > /dev/null; then break; fi
  sleep 1
done
harness_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cat -- "$harness_dir/atlantis-public-browser-smoke-001.cjs.part" "$harness_dir/atlantis-public-browser-smoke-002.cjs.part" "$harness_dir/atlantis-public-browser-smoke-003.cjs.part" "$harness_dir/atlantis-public-browser-smoke-004.cjs.part" "$harness_dir/atlantis-public-browser-smoke-005.cjs.part" "$harness_dir/atlantis-public-browser-smoke-006.cjs.part" "$harness_dir/atlantis-public-browser-smoke-007.cjs.part" "$harness_dir/atlantis-public-browser-smoke-008.cjs.part" "$harness_dir/atlantis-public-browser-smoke-009.cjs.part" "$harness_dir/atlantis-public-browser-smoke-010.cjs.part" "$harness_dir/atlantis-public-browser-smoke-011.cjs.part" "$harness_dir/atlantis-public-browser-smoke-012.cjs.part" "$harness_dir/atlantis-public-browser-smoke-013.cjs.part" "$harness_dir/atlantis-public-browser-smoke-014.cjs.part" "$harness_dir/atlantis-public-browser-smoke-015.cjs.part" "$harness_dir/atlantis-public-browser-smoke-016.cjs.part" "$harness_dir/atlantis-public-browser-smoke-017.cjs.part" "$harness_dir/atlantis-public-browser-smoke-018.cjs.part" "$harness_dir/atlantis-public-browser-smoke-019.cjs.part" "$harness_dir/atlantis-public-browser-smoke-020.cjs.part" "$harness_dir/atlantis-public-browser-smoke-021.cjs.part" "$harness_dir/atlantis-public-browser-smoke-022.cjs.part" "$harness_dir/atlantis-public-browser-smoke-023.cjs.part" "$harness_dir/atlantis-public-browser-smoke-024.cjs.part" > "$RUNNER_TEMP/atlantis-ci/smoke.cjs"
printf "%s  %s\n" "08401528cc2d35caef82b1042a8facd6ad86e37f1c6feaa7d6a216487619429d" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" | sha256sum --check --status
if [[ -z "${ATLANTIS_SHARD:-}" ]]; then
  node "$RUNNER_TEMP/atlantis-ci/smoke.cjs"
else
  python3 "$harness_dir/atlantis-public-browser-partition.py" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" "$harness_dir/atlantis-public-browser-partition-proof.json" "$ATLANTIS_DEVICE" "$ATLANTIS_SHARD" "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs"
  node --check "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs"
  node "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs" | tee "$RUNNER_TEMP/atlantis-ci/shard.log"
  python3 "$harness_dir/atlantis-public-browser-partition.py" "$RUNNER_TEMP/atlantis-ci/smoke.cjs" "$harness_dir/atlantis-public-browser-partition-proof.json" "$ATLANTIS_DEVICE" "$ATLANTIS_SHARD" "$RUNNER_TEMP/atlantis-ci/smoke-shard.cjs" "$RUNNER_TEMP/atlantis-ci/shard.log"
fi
