#!/usr/bin/env python3
"""Restore losslessly split research payloads and verify their original hashes."""
from __future__ import annotations
import argparse
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import subprocess
import sys
import tempfile


HERE=Path(__file__).resolve().parent


def safe_relative(value):
    p=PurePosixPath(value)
    if p.is_absolute() or '..' in p.parts:
        raise ValueError('Unsafe relative path in transport manifest')
    return Path(*p.parts)


def fingerprint(path):
    digest=hashlib.sha256();size=0
    with path.open('rb') as stream:
        for block in iter(lambda:stream.read(1024*1024),b''):
            digest.update(block);size+=len(block)
    return size,digest.hexdigest()


def restore(destination_root):
    manifest=json.loads((HERE/'transport/TRANSPORT_MANIFEST.json').read_text())
    receipts=[]
    for item in manifest['files']:
        target=destination_root/safe_relative(item['target_relative_path'])
        expected=(item['original_bytes'],item['original_sha256'])
        if target.exists():
            if fingerprint(target)!=expected:
                raise RuntimeError(f'Existing file has different bytes; refusing overwrite: {target}')
            receipts.append({'path':item['target_relative_path'],'status':'already_verified',
                             'bytes':expected[0],'sha256':expected[1]})
            continue
        target.parent.mkdir(parents=True,exist_ok=True)
        temporary=None
        try:
            with tempfile.NamedTemporaryFile(prefix=target.name+'.restore-',
                                             dir=target.parent,delete=False) as output:
                temporary=Path(output.name)
                combined=hashlib.sha256();combined_size=0
                for part in item['parts']:
                    part_path=HERE/safe_relative(part['relative_path'])
                    part_hash=hashlib.sha256();part_size=0
                    with part_path.open('rb') as stream:
                        for block in iter(lambda:stream.read(1024*1024),b''):
                            part_hash.update(block);part_size+=len(block)
                            combined.update(block);combined_size+=len(block)
                            output.write(block)
                    if (part_size,part_hash.hexdigest())!=(part['bytes'],part['sha256']):
                        raise RuntimeError(f'Transport part failed verification: {part_path}')
                output.flush();os.fsync(output.fileno())
            if (combined_size,combined.hexdigest())!=expected:
                raise RuntimeError('Reassembled payload does not match the original SHA256')
            if target.exists():
                raise RuntimeError(f'Destination appeared during restoration; refusing overwrite: {target}')
            os.replace(temporary,target)
            temporary=None
            receipts.append({'path':item['target_relative_path'],'status':'restored_and_verified',
                             'bytes':expected[0],'sha256':expected[1]})
        finally:
            if temporary is not None:
                temporary.unlink(missing_ok=True)
    return receipts


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--destination-root',type=Path,default=HERE,
                        help='Alternative project root, intended for isolated verification')
    parser.add_argument('--verify-archive',action='store_true',
                        help='Run the unchanged original R001 manifest verifier after restoration')
    args=parser.parse_args()
    destination=args.destination_root.resolve()
    receipts=restore(destination)
    print(json.dumps({'lossless_restoration':receipts},indent=2))
    if args.verify_archive:
        subprocess.run([sys.executable,str(destination/'R001/verify_archive.py')],check=True)


if __name__=='__main__':
    main()
