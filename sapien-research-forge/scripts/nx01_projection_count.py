"""NX-01 explicit anchored families: compact projection-count SAT encoding.
Parent 34b70f671bdfe50f11f2bea401e2c408fd35fbc5. Main 9af0a9bf576cb29ac30a8d037caf255628a4bfe9.
Run python3 nx01_projection_count.py on Linux with libz3.so.4. No network.
For each side b and distinct row pair i,j, E iff no selected coordinate differs.
Use one E per distinct XOR mask per side. For every row i, require
r_i OR E_i0 OR ... OR E_i,i-1; sum r_i <= k via one-way unary counter.
Sound: the first row of each projection class has all E false, so needs r_i.
Complete: set r_i exactly for first rows, E from projection equality, counter
from prefix counts. Thus a fixed partition extends iff both counts <= k.
With M distinct rows and U distinct nonzero XOR masks, O(d+U+Mk) vars,
O(U*d+M^2+Mk) literal occurrences (counter O(Mk)); k>=M is trivial.
No obstruction enumeration. This is a source-specific derivation, not novelty.
Counter inspiration: Sinz CP 2005 DOI 10.1007/11564751_73.
Scope: anchored source for full preorder reflection per prior theorem; arbitrary
explicit family for coordinate partition only. No adaptive/general compression.
Z3 decisions are not externally checked UNSAT proofs. G0 OPEN/G1 LOCKED.
"""
import ctypes as C, itertools as I, json, random, time
from math import comb
Z=C.CDLL('libz3.so.4'); P=C.c_void_p; S=C.c_char_p; N=C.c_uint
for name,ret,args in [('mk_config',P,[]),('set_param_value',None,[P,S,S]),('mk_context',P,[P]),('del_config',None,[P]),('del_context',None,[P]),('mk_solver',P,[P]),('solver_inc_ref',None,[P,P]),('solver_dec_ref',None,[P,P]),('solver_from_string',None,[P,P,S]),('solver_check',C.c_int,[P,P]),('get_full_version',S,[])]:
    f=getattr(Z,'Z3_'+name); f.restype=ret; f.argtypes=args

def solve(n,clauses,pins=(),timeout=3000):
    cfg=Z.Z3_mk_config(); Z.Z3_set_param_value(cfg,b'timeout',str(timeout).encode()); ctx=Z.Z3_mk_context(cfg); Z.Z3_del_config(cfg)
    slv=Z.Z3_mk_solver(ctx); Z.Z3_solver_inc_ref(ctx,slv)
    def lit(x): return 'v'+str(x) if x>0 else '(not v'+str(-x)+')'
    def clause(c): return '(assert '+('false' if not c else lit(c[0]) if len(c)==1 else '(or '+' '.join(map(lit,c))+')')+')'
    s='\n'.join(['(declare-const v%d Bool)'%i for i in range(1,n+1)]+[clause(c) for c in clauses]+[clause([x]) for x in pins]); t=time.perf_counter()
    Z.Z3_solver_from_string(ctx,slv,s.encode()); ans=Z.Z3_solver_check(ctx,slv); dt=time.perf_counter()-t
    Z.Z3_solver_dec_ref(ctx,slv); Z.Z3_del_context(ctx); return ans,dt

def encode(F,d,k):
    assert type(d)==int and d>=1 and type(k)==int and k>=0 and all(type(a)==int and 0<=a<1<<d for a in F)
    F=sorted(set(F)); M=len(F); n=d; cs=[]
    def new():
        nonlocal n; n+=1; return n
    def add(*c): cs.append(tuple(c))
    if k>=M: return n,cs
    if k==0: return n,[()]
    for side in (1,-1):
        E={}; r=[]
        for i,a in enumerate(F):
            prev=[]
            for b in F[:i]:
                D=a^b
                if D not in E:
                    e=E[D]=new(); xs=[side*(j+1) for j in range(d) if D>>j&1]
                    for x in xs: add(-e,-x)
                    add(e,*xs)
                prev.append(E[D])
            ri=new(); r.append(ri); add(ri,*sorted(set(prev)))
        # Prefix unary threshold variables; only implications needed for upper bound.
        old=[]
        for x in r:
            cur=[new() for _ in range(min(k,len(old)+1))]; add(-x,cur[0])
            for j,y in enumerate(old):
                add(-y,cur[j])
                if j+1<len(cur): add(-x,-y,cur[j+1])
                else: add(-x,-y)
            old=cur
    return n,cs

def anchors(d): return {v for j in range(d) for v in (1<<j,((1<<d)-1)^(1<<j))}
def cost(F,s): return len({a&s for a in F})
def good(F,d,k,s): return max(cost(F,s),cost(F,((1<<d)-1)^s))<=k

def panel():
    rng=random.Random(20261206); out={'version':Z.Z3_get_full_version().decode(),'pinned':0,'unpinned':0,'sat':0,'unsat':0,'unknown':0,'solve_s':0.,'encode_s':0.,'large':[]}; t0=time.perf_counter()
    def run(F,d,k,pin=None):
        t=time.perf_counter(); n,cs=encode(F,d,k); out['encode_s']+=time.perf_counter()-t
        p=() if pin is None else tuple(j+1 if pin>>j&1 else -j-1 for j in range(d)); a,t=solve(n,cs,p); out['solve_s']+=t; out[{1:'sat',-1:'unsat',0:'unknown'}[a]]+=1
        return a,n,len(cs),sum(map(len,cs)),t
    # Full fixed-partition equivalence on deterministic distinct sources, all capacities.
    Fcases=[(2,{0,1,2,3}),(3,anchors(3)),(3,{0,3,5,6}),(4,anchors(4)|{0,15,3,12})]
    for d,F in Fcases:
        for k in range(len(F)+1):
            for s in range(1<<d):
                a,*_=run(F,d,k,s); assert a==(1 if good(F,d,k,s) else -1); out['pinned']+=1
    seen=set()
    while len(seen)<48:
        d=rng.randrange(4,9); F=anchors(d)|{rng.randrange(1<<d) for _ in range(rng.randrange(1,15))}; k=rng.randrange(1,len(F)+1); key=(d,tuple(sorted(F)),k)
        if key in seen: continue
        seen.add(key); a,*_=run(F,d,k); assert a==(1 if any(good(F,d,k,s) for s in range(1<<d)) else -1); out['unpinned']+=1
    for d in (16,32,64):
        F=anchors(d); k=d+2; a,n,c,L,t=run(F,d,k,(1<<(d//2))-1); assert a==1
        out['large'].append(dict(d=d,M=len(F),k=k,vars=n,clauses=c,literals=L,explicit_obstructions=comb(d,d//2+1),pinned_sat_s=t))
    # Same Z3 backend, structure-aware direct reference vs general compact CNF.
    out['unfixed_anchor_comparison']=[]
    for d in (16,32):
        F=anchors(d); k=d+2; a,n,c,L,t=run(F,d,k); assert a in (0,1)
        # Exact anchor condition is |S|=d/2; encode using the same unary counter.
        cs=[]; n=d
        for side in (1,-1):
            old=[]
            for j in range(1,d+1):
                x=side*j; cur=list(range(n+1,n+1+min(d//2,len(old)+1))); n+=len(cur); cs.append((-x,cur[0]))
                for h,y in enumerate(old):
                    cs.append((-y,cur[h])); cs.append((-x,-y,cur[h+1]) if h+1<len(cur) else (-x,-y))
                old=cur
        b,bt=solve(n,cs); assert b==1
        out['unfixed_anchor_comparison'].append(dict(d=d,general_status=a,general_s=t,special_s=bt,special_clauses=len(cs)))
    out['total_s']=time.perf_counter()-t0; return out
if __name__=='__main__': print(json.dumps(panel(),indent=2))
