"""Verify the sealed R003 payload and the exact referenced R002 operator."""
from pathlib import Path
import hashlib
import json

ROOT=Path(__file__).resolve().parent


def main():
    manifest=json.loads((ROOT/'MANIFEST.json').read_text())
    failures=[]
    for row in manifest['files']:
        p=(ROOT/row['path']).resolve()
        if not p.is_relative_to(ROOT) or not p.is_file():
            failures.append(row['path']+': invalid or missing');continue
        data=p.read_bytes()
        if len(data)!=row['bytes'] or hashlib.sha256(data).hexdigest()!=row['sha256']:
            failures.append(row['path']+': mismatch')
    for line in (ROOT/'SHA256SUMS').read_text().splitlines():
        expected,relative=line.split('  ',1);p=(ROOT/relative).resolve()
        if not p.is_relative_to(ROOT) or hashlib.sha256(p.read_bytes()).hexdigest()!=expected:
            failures.append(relative+': hash-list mismatch')
    checkpoint=json.loads((ROOT/'CHECKPOINT.json').read_text())
    for relative,expected in checkpoint['reference_hashes'].items():
        p=ROOT.parent/relative
        if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest()!=expected:
            failures.append(relative+': reference missing/mismatch; supply sealed sibling R002')
    if failures:raise SystemExit('\n'.join(failures))
    print(json.dumps({'verified_payload_files':len(manifest['files']),
      'manifest_and_payload_sha256_verified':True,'R002_reference_hashes_verified':True,
      'round':'R003','version':'0.4.0'}))


if __name__=='__main__':main()
