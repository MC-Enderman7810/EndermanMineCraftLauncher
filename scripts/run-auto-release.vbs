Set shell = CreateObject("WScript.Shell")
rc = shell.Run("powershell.exe -NoProfile -ExecutionPolicy Bypass -File ""D:\EMCL\scripts\auto-release-check.ps1"" -Auto", 0, True)
WScript.Quit rc
