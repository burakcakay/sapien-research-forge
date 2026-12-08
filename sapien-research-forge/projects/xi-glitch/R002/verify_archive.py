"""Verify the sealed manifest and payload before running reproductions elsewhere."""
from pathlib import Path
import hashlib
import json

ROOT=Path(__file__).resolve().parent


def local_path(relative):
    p=(ROOT/relative).resolve()
    if not p.is_relative_to(ROOT):
        raise ValueError('Manifest path leaves the archive')
    return p


def main():
    manifest=json.loads((ROOT/'MANIFEST.json').read_text())
    failures=[]
    for row in manifest['files']:
        p=local_path(row['path'])
        if not p.is_file():
            failures.append(row['path']+': missing');continue
        data=p.read_bytes()
        if len(data)!=row['bytes'] or hashlib.sha256(data).hexdigest()!=row['sha256']:
            failures.append(row['path']+': mismatch')
    for line in (ROOT/'SHA256SUMS').read_text().splitlines():
        expected,relative=line.split('  ',1)
        if hashlib.sha256(local_path(relative).read_bytes()).hexdigest()!=expected:
            failures.append(relative+': hash-list mismatch')
    if failures:
        raise SystemExit('\n'.join(failures))
    print(json.dumps({'verified_payload_files':len(manifest['files']),
      'manifest_and_payload_sha256_verified':True,'round':'R002','version':'0.3.0'}))


if __name__=='__main__':main()
