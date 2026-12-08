"""Run the complete archived research verification in a reproducible order."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import hashlib,json,os,platform,subprocess,sys,time

ROOT=Path(__file__).resolve().parent
SCRIPTS=[
    'benchmark_agent/reproduce.py',
    'benchmark_agent/exact_audit.py',
    'proofs_agent/exact_proofs.py',
    'gate_agent/gate_certificate.py',
    'core/verify_core.py',
    'core/anchor_benchmark.py',
    'core/gain_bounds.py',
    'benchmark_agent/rankd_baseline.py',
    'benchmark_agent/audit_root.py',
]


def main():
    env=os.environ.copy()
    env.update(OPENBLAS_NUM_THREADS='1',OMP_NUM_THREADS='1',MKL_NUM_THREADS='1')
    out=ROOT/'verification';out.mkdir(exist_ok=True)
    result={'started_at':datetime.now(ZoneInfo('Europe/Istanbul')).isoformat(),
            'python':platform.python_version(),'gpu_used':False,'scripts':[],
            'meaning':'Executable checks, not empirical evidence or proof by sampling.'}
    start=time.perf_counter()
    for script in SCRIPTS:
        tick=time.perf_counter()
        p=subprocess.run([sys.executable,str(ROOT/script)],cwd=ROOT,env=env,
                         capture_output=True,text=True,timeout=120)
        logfile=script.replace('/','__')+'.log'
        (out/logfile).write_text(p.stdout+'\nSTDERR\n'+p.stderr)
        result['scripts'].append({'script':script,'source_sha256':hashlib.sha256((ROOT/script).read_bytes()).hexdigest(),
                                  'exit_code':p.returncode,'seconds':time.perf_counter()-tick,
                                  'log':'verification/'+logfile})
        print(f'{script}: exit {p.returncode}',flush=True)
        if p.returncode:
            result['completed']=False
            (out/'RUN_SUMMARY.json').write_text(json.dumps(result,indent=2)+'\n')
            raise SystemExit(p.returncode)
    result.update(completed=True,finished_at=datetime.now(ZoneInfo('Europe/Istanbul')).isoformat(),
                  elapsed_seconds=time.perf_counter()-start)
    (out/'RUN_SUMMARY.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'completed':True,'scripts':len(SCRIPTS),'elapsed_seconds':result['elapsed_seconds']}))


if __name__=='__main__':main()
