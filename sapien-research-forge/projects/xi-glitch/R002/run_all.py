"""Run the seven substantive checks and plot builder in an isolated output copy.

Default leaves the sealed archive unchanged. Use --in-place only when preparing
a NEW checkpoint; it intentionally overwrites generated outputs and logs.
"""
from pathlib import Path
import argparse
import json
import platform
import shutil
import subprocess
import sys
import tempfile
import time

ROOT=Path(__file__).resolve().parent
SCRIPTS=['proofs_agent/exact_interval_certificates.py',
         'benchmark_agent/count_benchmark.py','benchmark_agent/audit_intervals.py',
         'statistics_agent/exact_selection_counterexamples.py','statistics_agent/verify_statistics.py',
         'core/run_certified_counts.py','proofs_agent/root_operator_audit.py','plot_results.py']


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--in-place',action='store_true')
    group.add_argument('--output-dir',type=Path)
    args=parser.parse_args()
    if args.in_place:
        work=ROOT
    else:
        work=args.output_dir.resolve() if args.output_dir else Path(tempfile.mkdtemp(prefix='xi_glitch_r002_'))/'R002'
        if work.exists():
            raise SystemExit('Output directory already exists; choose a new path.')
        shutil.copytree(ROOT,work,ignore=shutil.ignore_patterns('__pycache__','*.pyc','verification'))
    logs=work/'verification';logs.mkdir(exist_ok=True)
    start=time.perf_counter();records=[]
    for script in SCRIPTS:
        begun=time.perf_counter()
        result=subprocess.run([sys.executable,str(work/script)],cwd=work,text=True,capture_output=True)
        logfile=logs/(script.replace('/','__')+'.log')
        logfile.write_text(result.stdout+result.stderr)
        row={'script':script,'exit_code':result.returncode,'seconds':time.perf_counter()-begun,
             'log':str(logfile.relative_to(work))}
        records.append(row)
        print(json.dumps(row),flush=True)
        if result.returncode:
            print(result.stdout+result.stderr)
            break
    import numpy,scipy,sympy,mpmath,matplotlib
    summary={'all_passed':len(records)==len(SCRIPTS) and all(r['exit_code']==0 for r in records),
      'scripts':records,'wall_seconds':time.perf_counter()-start,'python':platform.python_version(),
      'libraries':{m.__name__:m.__version__ for m in [numpy,scipy,sympy,mpmath,matplotlib]},
      'gpu_used':False,'mode':'checkpoint preparation' if args.in_place else 'isolated reproduction',
      'output_directory':str(work),'limitations':['No real-world observations','Not proof-assistant verification']}
    (logs/'RUN_SUMMARY.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary,indent=2))
    if not summary['all_passed']:
        raise SystemExit(1)


if __name__=='__main__':main()
