# Taproot 🥕 · Show me indent trees

The main root every other call hangs off 🥕

```calls
Before:
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
After:
submitForm
  createSession
-     persistPrompt
+     persistPromptWithRetry
    launchAgent
  navigateToSession
```

Place the caret here to see the highlighted block in live preview
