"""NX-01 P3: sort projected rows, then count adjacent changes.
Parent 321f152a41fd3380763517d387d550ccccfe6dba. Run with Python 3 + libz3.so.4.
Scope: explicit coordinate partitions, not arbitrary factor maps.
Batcher DOI 10.1145/1468075.1468121. No novelty or formal proof claim.
"""
import ctypes as C
import random, json, time, resource
Z=C.CDLL('libz3.so.4'); P=C.c_void_p; S=C.c_char_p; N=C.c_uint
for name,ret,args in [('mk_config',P,[]),('set_param_value',None,[P,S,S]),('mk_context',P,[P]),('del_config',None,[P]),('del_context',None,[P]),('mk_solver',P,[P]),('solver_inc_ref',None,[P,P]),('solver_dec_ref',None,[P,P]),('solver_from_string',None,[P,P,S]),('solver_check',C.c_int,[P,P]),('solver_get_model',P,[P,P]),('mk_string_symbol',P,[P,S]),('mk_bool_sort',P,[P]),('mk_const',P,[P,P,P]),('model_eval',C.c_bool,[P,P,P,C.c_bool,C.POINTER(P)]),('get_bool_value',C.c_int,[P,P]),('get_full_version',S,[])]:
    f=getattr(Z,'Z3_'+name); f.restype=ret; f.argtypes=args

def solve(n,cs,d,pin=None):
    def lit(x): return 'v'+str(x) if x>0 else '(not v'+str(-x)+')'
    def clause(c): return '(assert '+('false' if not c else '(or '+' '.join(map(lit,c))+')')+')'
    t=time.perf_counter(); raw='\n'.join(['(declare-const v%d Bool)'%i for i in range(1,n+1)]+[clause(c) for c in cs]+([] if pin is None else [clause([j+1 if pin>>j&1 else -j-1]) for j in range(d)])); ser=time.perf_counter()-t
    cfg=Z.Z3_mk_config(); Z.Z3_set_param_value(cfg,b'timeout',b'1500'); ctx=Z.Z3_mk_context(cfg); Z.Z3_del_config(cfg)
    slv=Z.Z3_mk_solver(ctx); Z.Z3_solver_inc_ref(ctx,slv)
    t=time.perf_counter(); Z.Z3_solver_from_string(ctx,slv,raw.encode()); a=Z.Z3_solver_check(ctx,slv); run=time.perf_counter()-t
    t=time.perf_counter(); mask=None
    if a==1:
        m=Z.Z3_solver_get_model(ctx,slv); mask=0
        for j in range(d):
            v=Z.Z3_mk_const(ctx,Z.Z3_mk_string_symbol(ctx,('v%d'%(j+1)).encode()),Z.Z3_mk_bool_sort(ctx)); b=P()
            assert Z.Z3_model_eval(ctx,m,v,True,C.byref(b)); bv=Z.Z3_get_bool_value(ctx,b); assert bv in (-1,1)
            mask|=(bv==1)<<j
    model=time.perf_counter()-t; Z.Z3_solver_dec_ref(ctx,slv); Z.Z3_del_context(ctx)
    return a,mask,ser,run,model

class Gates:
    def __init__(self,d): self.n=d; self.cs=[]
    def add(self,*c): self.cs.append(tuple(c))
    def new(self): self.n+=1; return self.n
    # Literals use signed ints, constants are actual bools (not int 0/1).
    def neg(self,a): return not a if type(a)==bool else -a
    def gate(self,a,b,op):
        if type(a)==bool: return (b if a else False) if op=='and' else (True if a else b) if op=='or' else self.neg(b) if a else b
        if type(b)==bool: return self.gate(b,a,op)
        if a==b: return False if op=='xor' else a
        if a==-b: return False if op=='and' else True
        z=self.new()
        if op=='and': self.add(-z,a); self.add(-z,b); self.add(z,-a,-b)
        elif op=='or': self.add(z,-a); self.add(z,-b); self.add(-z,a,b)
        else: self.add(-a,-b,-z); self.add(a,b,-z); self.add(a,-b,z); self.add(-a,b,z)
        return z
    def AND(self,a,b): return self.gate(a,b,'and')
    def OR(self,a,b): return self.gate(a,b,'or')
    def XOR(self,a,b): return self.gate(a,b,'xor')
    def mux(self,s,a,b): return self.OR(self.AND(s,a),self.AND(self.neg(s),b))
    def le(self,a,b):
        v=True
        for x,y in zip(a,b): v=self.OR(self.AND(self.neg(x),y),self.AND(self.neg(self.XOR(x,y)),v))
        return v
    def force(self,a):
        if type(a)==bool:
            if not a: self.add()
        else: self.add(a)
    def sum2(self,a,b):
        c=False; out=[]
        for j in range(max(len(a),len(b))):
            x=a[j] if j<len(a) else False; y=b[j] if j<len(b) else False; p=self.XOR(x,y)
            out.append(self.XOR(p,c)); c=self.OR(self.AND(x,y),self.AND(p,c))
        return out+[c]

def sort_encode(F,d,k):
    F=sorted(set(F)); g=Gates(d); M=len(F)
    if k>=M: return d,[]
    if k==0: return d,[()]
    N=1<<(M-1).bit_length()
    for side in (1,-1):
        # Pad by duplicating a real row: never changes distinct count.
        rows=[[side*(j+1) if a>>j&1 else False for j in range(d)] for a in F+[F[0]]*(N-M)]
        size=2
        while size<=N:
            stride=size//2
            while stride:
                for i in range(N):
                    j=i^stride
                    if j<=i: continue
                    a,b=rows[i],rows[j]; s=g.le(a,b)
                    lo=[g.mux(s,x,y) for x,y in zip(a,b)]; hi=[g.mux(s,y,x) for x,y in zip(a,b)]
                    rows[i],rows[j]=(lo,hi) if i&size==0 else (hi,lo)
                stride//=2
            size*=2
        counts=[[True]]
        for a,b in zip(rows,rows[1:]):
            v=False
            for x,y in zip(a,b): v=g.OR(v,g.XOR(x,y))
            counts.append([v])
        while len(counts)>1: counts=[g.sum2(a,b) for a,b in zip(counts[::2],counts[1::2])]
        a=counts[0]; g.force(g.le(a,[bool(k>>j&1) for j in range(len(a))]))
    return g.n,g.cs

def pair_encode(F,d,k):
    # Same pair-mask/one-way unary scheme as parent 7de99403.
    F=sorted(set(F)); g=Gates(d)
    if k>=len(F): return d,[]
    if not k: return d,[()]
    for side in (1,-1):
        E={}; r=[]
        for i,a in enumerate(F):
            prev=set()
            for b in F[:i]:
                D=a^b
                if D not in E:
                    e=E[D]=g.new(); xs=[side*(j+1) for j in range(d) if D>>j&1]
                    for x in xs: g.add(-e,-x)
                    g.add(e,*xs)
                prev.add(E[D])
            ri=g.new(); r.append(ri); g.add(ri,*sorted(prev))
        old=[]
        for x in r:
            cur=[g.new() for _ in range(min(k,len(old)+1))]; g.add(-x,cur[0])
            for j,y in enumerate(old):
                g.add(-y,cur[j]); g.add(-x,-y,cur[j+1]) if j+1<len(cur) else g.add(-x,-y)
            old=cur
    return g.n,g.cs

def good(F,d,k,s):
    # Independent string projections; no gates or bitwise projection count.
    rows=[format(a,'0%db'%d)[::-1] for a in F]
    return all(len({''.join(a[j] for j in range(d) if bool(s>>j&1)==side) for a in rows})<=k for side in (False,True))

def up(cs,pins):
    a=set(pins)
    while True:
        changed=False
        for c in cs:
            if any(x in a for x in c): continue
            rem=[x for x in c if -x not in a]
            if not rem: return True
            if len(rem)==1: a.add(rem[0]); changed=True
        if not changed: return False

def panel():
    rng=random.Random(2026120604); out={'version':Z.Z3_get_full_version().decode(),'calls':0,'sat_models':0,'unsat':0,'unknown':0,'small_contracts':0,'pinned_checks':0,'mutations':0,'large':[]}; t0=time.perf_counter()
    def run(enc,F,d,k,pin=None,expected=None):
        t=time.perf_counter(); n,cs=enc(F,d,k); build=time.perf_counter()-t
        a,s,ser,run,model=solve(n,cs,d,pin); out['calls']+=1; out[{1:'sat_models',-1:'unsat',0:'unknown'}[a]]+=1
        if expected is not None: assert a==expected,(enc.__name__,F,d,k,pin,a,expected)
        t=time.perf_counter()
        if a==1: assert good(F,d,k,s) and (pin is None or s==pin)
        verify=time.perf_counter()-t
        return dict(status=a,vars=n,clauses=len(cs),literals=sum(map(len,cs)),build_s=build,serialize_s=ser,solve_s=run,model_s=model,verify_s=verify)
    # Exhaustive pinned tests for six diverse non-power-of-two/empty/duplicate families.
    for d,F in [(2,[]),(2,[0,0,3]),(2,[0,1,2]),(3,[0,3,5,6,7]),(3,list(range(8))),(3,[1,2,4])]:
        for k in range(len(set(F))+1):
            for s in range(1<<d):
                a=1 if good(F,d,k,s) else -1
                run(sort_encode,F,d,k,s,a); out['pinned_checks']+=1
    seen=set()
    while len(seen)<32:
        d=rng.randrange(3,8); F=sorted(set(rng.randrange(1<<d) for _ in range(rng.randrange(2,18)))); k=rng.randrange(len(F)+1); key=(d,tuple(F),k)
        if key in seen: continue
        seen.add(key); a=1 if any(good(F,d,k,s) for s in range(1<<d)) else -1
        for enc in (sort_encode,pair_encode): run(enc,F,d,k,None,a)
        out['small_contracts']+=1
    # Held-out random explicit rows; pins fix a candidate, no free search claim.
    for d,M in [(8,16),(12,32),(12,64)]:
        F=rng.sample(range(1<<d),M); s=(1<<(d//2))-1; k=max(len({a&s for a in F}),len({a&(((1<<d)-1)^s) for a in F}))
        row=dict(d=d,M=M,k=k)
        for enc in (sort_encode,pair_encode): row[enc.__name__]=run(enc,F,d,k,s,None)
        out['large'].append(row)
    # Reject intentionally invalid source witness; do not count as solver tests.
    for d in range(2,9):
        F=list(range(1<<d)); assert not good(F,d,1,0); out['mutations']+=1
    # The sorting encoding is exact, but does not preserve obstruction RUP.
    F=[0,1,2,3]; d=2; k=1
    ns,Cs=sort_encode(F,d,k); np,Cp=pair_encode(F,d,k)
    assert up(Cp,[1]) and not up(Cs,[1])
    out['rup_gap']={'F':F,'d':d,'k':k,'obstruction':[1],'sort_clauses':len(Cs),'pair_clauses':len(Cp),'sort_up_conflict':False,'pair_up_conflict':True}
    out['wall_s']=time.perf_counter()-t0; out['peak_process_rss_KiB']=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    return out
if __name__=='__main__': print(json.dumps(panel(),indent=2))
