# Transport Library Connection-Reliability Plan

## Summary

Address every identified transport reliability finding through small, independent commits while preserving existing consumers through compatible extensions. Each issue must be reproduced by a test, implemented, fully verified, and committed before work begins on the next issue.

Every commit message explains the problem, operational impact, underlying cause, solution, compatibility implications, and tests.

## Ordered implementation

1. Activate the existing but unscheduled client-originated IRC keepalive. Permit one outstanding ping, reconnect on timeout, expose compatible timing options, and test success, timeout, duplication, reconnect, and shutdown.
2. Bound WebSocket open, token resolution, IRC authentication, and channel join. Add explicit connection states and a `stateChange` event.
3. Bind pending command waits to their connection generation and reject them immediately with `ConnectionClosedError` when it closes.
4. Assign connection generations and prevent delayed authentication or stale socket events from affecting replacement sockets.
5. Export `AuthenticationError`, report all authentication failures without secrets, and separate transient recovery from invalid credentials.
6. Make `reconnect()` resolve after IRC authentication and add `waitUntilReady()` for restored channel membership.
7. Reset reconnect backoff only after stable readiness and add deterministic equal jitter.
8. Replace the one-second acknowledgement default with a bounded adaptive timeout and export `CommandTimeoutError`.
9. Contain errors per IRC line, export `ProtocolError`, and prevent unsolicited PONG or malformed input from escaping WebSocket callbacks.
10. Add structured connection diagnostics, a read-only `connectionStatus`, documentation, and an integration-style half-open recovery test.

## Verification and commits

For every implementation item:

1. Add a focused test reproducing the failure and confirm that it fails for the expected reason.
2. Implement only that item.
3. Run `npm test`, which rebuilds the tracked distributions and declarations.
4. Inspect generated declarations and Node ESM, Node CJS, and browser bundles.
5. Run `git diff --check` and confirm no unrelated changes are present.
6. Commit source, tests, tracked `dist`, and directly relevant documentation.
7. Confirm the worktree is clean before beginning the next item.

Commit messages use this structure:

```text
fix: concise description of the addressed failure

Problem:
Describe the previous behavior and concrete failure mode.

Impact:
Describe its effect on reliability, recovery, callers, or diagnostics.

Cause:
Identify the implementation defect or missing behavior.

Change:
Describe the new behavior and compatibility decisions.

Tests:
List the scenarios added or updated.
```

After the final implementation commit, run the complete Node suite and a Bun consumer smoke test matching the `fishingfarm` integration.

## Compatibility policy

- Existing source consumers continue compiling.
- Existing methods and event fields remain available.
- New options, states, error classes, methods, and diagnostics are additive.
- `dist` remains tracked and is committed with each source change.
- Recovery continues indefinitely for transient network failures.
- Invalid credentials do not enter an aggressive retry loop.
- No `fishingfarm` changes are part of this series.

## Implemented result

The ordered work was completed as independent commits. The transport now detects half-open connections, bounds setup phases, cancels generation-bound waits, isolates stale sockets, classifies authentication failures, awaits authenticated recovery, applies stable jittered backoff, uses adaptive acknowledgement deadlines, contains per-line protocol failures, and exposes structured diagnostics.
