# Remove the legacy Canvas component
if (Test-Path "src/components/Canvas/Canvas.tsx") {
    Remove-Item -Force "src/components/Canvas/Canvas.tsx"
    Write-Host "Removed legacy Canvas.tsx"
} else {
    Write-Host "Canvas.tsx not found (already clean)"
}

# Remove the redundant editor page
if (Test-Path "src/app/editor/page.tsx") {
    Remove-Item -Force "src/app/editor/page.tsx"
    Write-Host "Removed redundant src/app/editor/page.tsx"
}

# Remove the editor directory if empty
if (Test-Path "src/app/editor") {
    Remove-Item -Recurse -Force "src/app/editor"
    Write-Host "Removed src/app/editor directory"
}

Write-Host "Cleanup complete! You can now run 'npm run dev'"