# Taproot 🥕 · Calldiff diff trees

The main root every other call hangs off 🥕

```callstack
PiService.createAgentSession(options) src/pi.ts:18
- ├─ AuthStorage.create()
- ├─ new ModelRegistry
- ├─ createCodingTools()
+ ├─ PiService.getServices()
+ │  ├─ SettingsManager.create() src/settings.ts:12
+ │  ├─ AuthStorage.create()
+ │  └─ new ModelRegistry
  └─ launchAgent() // unchanged
```

Place the caret here to see the highlighted block in live preview
