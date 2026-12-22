# Moose Configs 2023 — Step-by-Step

## Current state

The archive `Moose_Configs_2023.zip` was referenced as an attachment at `C:\Users\ryanm\Downloads\Moose_Configs_2023.zip`, but that file does not exist in the environment where this repo is maintained. No files have been unpacked or committed.

## How to get this project finished

1. Re-upload `Moose_Configs_2023.zip` in chat (or copy it into `C:\Users\ryanm\Downloads\`).
2. The archive will then be:
   - listed and extracted,
   - scanned for secrets/account data,
   - documented file-by-file in this folder,
   - and (if clean) added to the repo or summarised with restore instructions.
3. Restore instructions will be added here, covering both:
   - **Vanilla / Fabric:** `%APPDATA%\.minecraft\` (`options.txt`, `config/`, `saves/` if any)
   - **Lunar Client:** Lunar Client profile settings / `.lunarclient` folder (exact paths documented once the archive contents are known)

## Quick checks you can do right now

```powershell
# Does the archive exist anywhere?
Get-ChildItem C:\Users\ryanm -Recurse -Filter "Moose_Configs*" -ErrorAction SilentlyContinue -Depth 5 | Select-Object FullName, Length
```

If it's still missing, it was never saved to disk (e.g. the Discord attachment expired or was only pasted as a link).
