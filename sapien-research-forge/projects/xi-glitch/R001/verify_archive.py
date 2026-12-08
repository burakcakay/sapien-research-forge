"""Verify the payload manifest before rerunning scripts that overwrite outputs."""
from pathlib import Path
import hashlib,json

ROOT=Path(__file__).resolve().parent


def main():
    manifest=json.loads((ROOT/'MANIFEST.json').read_text())
    errors=[]
    for row in manifest['files']:
        p=ROOT/row['path']
        if not p.is_file():errors.append(row['path']+': missing');continue
        data=p.read_bytes()
        if len(data)!=row['bytes'] or hashlib.sha256(data).hexdigest()!=row['sha256']:
            errors.append(row['path']+': mismatch')
    for line in (ROOT/'SHA256SUMS').read_text().splitlines():
        expected,relative=line.split('  ',1)
        if hashlib.sha256((ROOT/relative).read_bytes()).hexdigest()!=expected:
            errors.append(relative+': SHA256SUMS mismatch')
    if errors:raise SystemExit('\n'.join(errors))
    print(json.dumps({'verified_payload_files':len(manifest['files']),
                      'manifest_and_payload_sha256_verified':True}))


if __name__=='__main__':main()
