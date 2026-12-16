# Taproot 🥕 · Dillon arrows

The main root every other call hangs off 🥕

```callstack
Production:
→ App.submit(input): Effect<Session>
  -> SessionService.create(options) // Effect RPC over fetch
    → new SessionStore(config) [errors: StoreError; side effects: writes database]
    → repository.save(session) src/session.ts:42:7 — persist session
Tests:
→ App.submit(fake): Effect<Session>
  → TestSessionService.create() # in memory
```

Place the caret here to see the highlighted block in live preview
