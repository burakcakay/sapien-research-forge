"""Reproduce R003 in a fresh directory alongside its sealed R002 reference."""
from pathlib import Path
import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
import tempfile
import time

ROOT=Path(__file__).resolve().parent
SCRIPTS=['proofs_agent/closure_certificate_checks.py','statistics_agent/compactness_counterexamples.py',
         'benchmark_agent/exact_loop_optimizer.py','operators.py','plot_nonuniqueness.py']


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--in-place',action='store_true')
    group.add_argument('--output-root',type=Path)
    args=parser.parse_args()
    if args.in_place:
        work=ROOT
    else:
        parent=args.output_root.resolve() if args.output_root else Path(tempfile.mkdtemp(prefix='xi_glitch_r003_'))/'reproduction'
        if parent.exists():raise SystemExit('Output root already exists; choose a new directory.')
        parent.mkdir(parents=True)
        ignore=shutil.ignore_patterns('__pycache__','*.pyc','verification')
        shutil.copytree(ROOT,parent/'R003',ignore=ignore)
        shutil.copytree(ROOT.parent/'R002',parent/'R002',ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
        work=parent/'R003'
    logs=work/'verification';logs.mkdir(exist_ok=True)
    env=dict(os.environ,PYTHONDONTWRITEBYTECODE='1')
    start=time.perf_counter();records=[]
    for script in SCRIPTS:
        begun=time.perf_counter()
        run=subprocess.run([sys.executable,str(work/script)],cwd=work,text=True,capture_output=True,env=env)
        log=logs/(script.replace('/','__')+'.log');log.write_text(run.stdout+run.stderr)
        row={'script':script,'exit_code':run.returncode,'seconds':time.perf_counter()-begun,'log':str(log.relative_to(work))}
        records.append(row);print(json.dumps(row),flush=True)
        if run.returncode:
            print(run.stdout+run.stderr);break
    summary={'all_passed':len(records)==len(SCRIPTS) and all(x['exit_code']==0 for x in records),
      'scripts':records,'wall_seconds':time.perf_counter()-start,'python':platform.python_version(),
      'gpu_used':False,'rng_used':False,'evidence':'Exact constructed fixtures and analytic proofs; no empirical data',
      'reference':'Sibling sealed R002/core/certified_poisson.py',
      'mode':'checkpoint preparation' if args.in_place else 'isolated reproduction','output_directory':str(work)}
    (logs/'RUN_SUMMARY.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary,indent=2))
    if not summary['all_passed']:raise SystemExit(1)


if __name__=='__main__':main()
