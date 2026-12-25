"""Create a complete source + tested static preview ZIP; never zip the workspace."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
metadata = json.loads((root / 'out/version.json').read_text())
name = f"Land-Layout-Record-v{metadata['version']}"
destination = root / 'release'
destination.mkdir(exist_ok=True)
archive = destination / (name + '.zip')
# Explicit allowlist: update after reviewing any new source file.
source = (root / 'scripts/release-files.txt').read_text().splitlines()
files = [root / p for p in source if p and not p.startswith('#')]
files += sorted(p for p in (root / 'out').rglob('*') if p.is_file())
for path in files:
    relative = path.relative_to(root)
    if not path.is_file() or any((root / Path(*relative.parts[:i])).is_symlink() for i in range(1, len(relative.parts)+1)):
        raise SystemExit(f'Missing or linked release path: {relative}')
    if any(part.startswith('.env') or part == 'private' for part in relative.parts):
        raise SystemExit(f'Private path: {relative}')
with ZipFile(archive, 'w', ZIP_DEFLATED, compresslevel=6) as zipfile:
    for path in files:
        zipfile.write(path, name + '/' + path.relative_to(root).as_posix())
with ZipFile(archive) as zipfile:
    if zipfile.testzip() is not None:
        raise SystemExit('ZIP integrity check failed')
digest = hashlib.sha256(archive.read_bytes()).hexdigest()
archive.with_suffix('.zip.sha256').write_text(f'{digest}  {archive.name}\n')
print(f'{archive.name}: {archive.stat().st_size:,} bytes; SHA256 {digest}')
