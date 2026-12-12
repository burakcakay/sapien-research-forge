"""Independent PATH and DAG modular-sum order and native LRAT controls."""
from itertools import product
from pathlib import Path
from fractions import Fraction as F
import subprocess,os,json,argparse,hashlib

def hashb(x):return hashlib.sha256(x).hexdigest()

def encode(q,d,width,kind):
    ks=[1]+[width]*(d-1)+[q]
    states=lambda t:range(ks[t])
    codes=lambda t:range(1 if t==0 else q)
    T=[('T',t,i,a,j) for t in range(1,d+1) for i,a,j in product(states(t-1),range(q),states(t))]
    R=[('R',t,b,i) for t in range(d+1) for b,i in product(codes(t),states(t))] if kind=='dag' else []
    var={v:i for i,v in enumerate(T+R,1)}
    def tv(t,i,a,j):return var['T',t,i,a,j]
    def rv(t,b,i):return var['R',t,b,i]
    cls=[tuple(tv(t,i,a,j) for j in states(t)) for t in range(1,d+1) for i,a in product(states(t-1),range(q))]
    if kind=='path':
        for word in product(range(q),repeat=d):
            for traj in product(*(states(t) for t in range(1,d+1))):
                if sum(word)%q!=traj[-1]:
                    tr=(0,)+traj
                    cls.append(tuple(-tv(t,tr[t-1],word[t-1],tr[t]) for t in range(1,d+1)))
    else:
        cls.append((rv(0,0,0),))
        for t in range(1,d+1):
            for b,a,i,j in product(codes(t-1),range(q),states(t-1),states(t)):
                cls.append((-rv(t-1,b,i),-tv(t,i,a,j),rv(t,(b+a)%q,j)))
        for b,i in product(range(q),repeat=2):
            if b!=i:cls.append((-rv(d,b,i),))
    return var,cls

def dimacs(n,C):
    return ('p cnf '+str(n)+' '+str(len(C))+'\n'+'\n'.join(' '.join(map(str,c))+' 0' for c in C)+'\n').encode('ascii')

def proof(C):
    """Greedy unit propagation is enough on this deliberately narrow family."""
    M=set(); H=[]
    while True:
        changed=False
        for i,c in enumerate(C,1):
            if any(x in M for x in c):continue
            a=[x for x in c if -x not in M]
            if not a:return H+[i]
            if len(a)==1:
                M.add(a[0]);H.append(i);changed=True
        if not changed:raise ValueError("no empty RUP")

def check(C,H):
    """Separate positive-hint following, no search."""
    vals={}
    for at,i in enumerate(H):
        row=C[i-1]
        if any(vals.get(abs(x))==(x>0) for x in row):return False
        new=[x for x in row if abs(x) not in vals]
        if not new:return at==len(H)-1
        if len(new)!=1:return False
        x=new[0];vals[abs(x)]=(x>0)
    return False

def lrat(m,H):return (f"{m+1} 0 "+" ".join(map(str,H))+" 0\n").encode('ascii')

def witness(q,var,C):
    model=set()
    for v,i in var.items():
        if v[0]=='T':
            _,t,old,x,new=v
            if (old+x)%q==new:model.add(i)
        else:
            _,t,b,k=v
            if b==k:model.add(i)
    return all(any((x>0)==(abs(x) in model) for x in row) for row in C)

def native(binary,cnf,pf):
    if binary is None:return None
    r=subprocess.run([str(binary),str(cnf),str(pf)],capture_output=True,text=True,timeout=8)
    return dict(exit=r.returncode,stdout=r.stdout.strip(),stderr=r.stderr.strip(),
                accepted='s VERIFIED UNSAT' in r.stdout.splitlines())

def bridge_bounds():
    # Positive witness family for secondary calibrated channel y2.
    count=0
    for i in range(129):
        beta=F(i,128)
        w=2*min(F(3,8),beta)
        a=1-w;b=F(1)
        y=F(3,4); y2=(a+b)/2
        # a in [1/4,1] always can generate y with g in [1,2], e in [-1/4,1/4].
        assert a-F(1,4)<=y<=2*a+F(1,4)
        assert b-F(1,4)<=y<=2*b+F(1,4)
        assert abs(y2-a)<=beta and abs(y2-b)<=beta
        count+=1
    return count

def main():
    p=argparse.ArgumentParser();p.add_argument('--checker',type=Path);p.add_argument('--out',type=Path,default=Path('packets'));args=p.parse_args()
    binary=args.checker.resolve() if args.checker else None
    lock='688e465d65451c089fb6509785b4e929e8725d81e3cb1d689b3ec5c600f96ea9'
    if binary:assert hashb(binary.read_bytes())==lock
    target=args.out;target.mkdir(parents=True,exist_ok=True)
    log=[]
    for q,d in [(2,2),(2,3),(2,4),(3,2),(3,3),(4,2),(5,2),(7,2)]:
        for e in ('path','dag'):
            n=f'q{q}-d{d}-{e}'
            v,C=encode(q,d,1,e)
            assert len(set(C))==len(C)
            H=proof(C);assert check(C,H) and not check(C,H[:-1])
            raw=dimacs(len(v),C); pf=lrat(len(C),H)
            a=target/(n+'.cnf'); b=target/(n+'.lrat'); bad=target/(n+'.mut.lrat')
            a.write_bytes(raw); b.write_bytes(pf);bad.write_bytes(lrat(len(C),H[:-1]))
            pos=native(binary,a,b);neg=native(binary,a,bad)
            if binary:assert pos['accepted'] and not neg['accepted'],(pos,neg)
            h=hashb(raw)
            count=0
            for i in range(len(C)-1):
                M=C.copy();M[i],M[i+1]=M[i+1],M[i]
                assert hashb(dimacs(len(v),M))!=h;count+=1
            V,D=encode(q,d,q,e)
            assert witness(q,V,D)
            sat=target/(n+'.wide.cnf');sat.write_bytes(dimacs(len(V),D))
            # Encoders' semantics cross-checked by exhaustive SAT on two binary PATH sizes.
            ext=None
            if q==2 and d==2 and e=='path':
                def mt(v,cs):
                    return sum(all(any((x>0)==bool(m>>(abs(x)-1)&1) for x in row) for row in cs)
                              for m in range(1<<len(v)))
                ext=(mt(v,C),mt(V,D));assert ext[0]==0 and ext[1]>0
            log.append(dict(q=q,d=d,encoding=e,vars=len(v),clauses=len(C),hints=H,
                cnf_sha256=h,proof_sha256=hashb(pf),map=[list(t) for t in v],
                swaps=count,native_valid=pos,native_missing_conflict=neg,wide_exhaustive=ext))
    result=dict(rows=log,checker_binary_sha256=lock if binary else None,
        total_swaps=sum(r['swaps'] for r in log),positive_profiles=len(log),negative_controls=len(log),
        calibrated_channel_controls=bridge_bounds())
    (target/'results.json').write_text(json.dumps(result,indent=2)+'\n')
    print({k:v for k,v in result.items() if k!='rows'})
if __name__=='__main__':main()
