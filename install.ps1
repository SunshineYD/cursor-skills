# Link each skill subdirectory (containing SKILL.md) into Cursor skills folder.
param(
  [string]$CursorSkillsDir = "$env:USERPROFILE\.cursor\skills"
)

$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
New-Item -ItemType Directory -Force -Path $CursorSkillsDir | Out-Null

$linked = 0
Get-ChildItem -Path $RepoRoot -Directory | ForEach-Object {
  $skillPath = $_.FullName
  $skillMd = Join-Path $skillPath "SKILL.md"
  if (-not (Test-Path $skillMd)) { return }

  $name = $_.Name
  $target = Join-Path $CursorSkillsDir $name

  if ((Test-Path $target) -and -not (Get-Item $target).LinkType) {
    Write-Warning "Skip ${name}: $target exists and is not a symlink"
    return
  }

  if (Test-Path $target) { Remove-Item -Force $target }

  try {
    New-Item -ItemType SymbolicLink -Path $target -Target $skillPath | Out-Null
    Write-Host "Linked $name"
    Write-Host "  $target -> $skillPath"
    $linked++
  } catch {
    Write-Warning "Symlink failed for $name (enable Developer Mode or run as Admin). Copying instead..."
    Copy-Item -Recurse -Force $skillPath $target
    Write-Host "Copied $name to $target"
    $linked++
  }
}

if ($linked -eq 0) {
  Write-Error "No skills found (expected subdirs with SKILL.md)"
  exit 1
}

Write-Host "Done. $linked skill(s) under $CursorSkillsDir"
