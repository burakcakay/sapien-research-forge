from fractions import Fraction as F
from itertools import product
import random,time,statistics,json,hashlib

def indices(m):
    while m:
        w=m&-m;yield w.bit_length()-1;m^=w
def encode(b,x):
    mask=0
    while x:
        p=x.bit_length()-1
        if p not in b:return None
        y,c=b[p];x^=y;mask^=c
    return mask
def basis(A):
    b={};deps=[]
    for i,x in enumerate(A):
        k=1<<i
        while x:
            p=x.bit_length()-1
            if p not in b:
                b[p]=x,k;break
            y,m=b[p];x^=y;k^=m
        if not x:deps.append((i,k))
    return b,deps
def components(A,deps):
    p=list(range(len(A)))
    def root(i):
        while p[i]!=i:
            p[i]=p[p[i]];i=p[i]
        return i
    for i,d in deps:
        for j in indices(d):
            p[root(j)]=root(i)
    bins={}
    for i in range(len(A)):bins.setdefault(root(i),[]).append(i)
    return list(bins.values())
def dp(G):
    d={0:0}
    for x,w in G:
        nd=d.copy()
        for s,v in d.items():
            y=s^x; nv=v+w
            if y not in nd or nv<nd[y]:nd[y]=nv
        d=nd
    return d
def solve(A,C,Q,mode):
    if mode=='full':
        d=dp(zip(A,C));return [d.get(t) for t in Q],len(d)
    b,deps=basis(A)
    if mode=='components':
        gs=components(A,deps); K=[sum(1<<i for i in g) for g in gs]
        D=[dp((A[i],C[i]) for i in g) for g in gs]
        def decode(t):
            a=encode(b,t)
            if a is None:return None
            out=0
            for k,d in zip(K,D):
                s=0
                for i in indices(a&k):s^=A[i]
                out+=d[s]
            return out
        return [decode(t) for t in Q],sum(map(len,D))
    ker=[0]
    for _,d in deps:ker += [m^d for m in ker]
    def decode(t):
        z=encode(b,t)
        if z is None:return None
        low=sum(C)+1
        for h in ker:
            value=0
            for i in indices(h^z):
                value+=C[i]
                if value>=low:break
            if value<low:low=value
        return low
    return [decode(t) for t in Q],len(ker)

def rank(A):return len(basis(A)[0])
def allpart():
    rng=random.Random(90);nchecks=0
    for n in range(2,9):
        for _ in range(24):
            a=[rng.randrange(16) for _ in range(n)]
            b,d=basis(a);co=components(a,d)
            cm=[sum(1<<i for i in g) for g in co];rp=len(b)
            for m in range(1<<n):
                expect=all(x&m in (0,x) for x in cm)
                ac=rank([a[i] for i in range(n) if m>>i&1])+rank([a[i] for i in range(n) if not(m>>i&1)])==rp
                assert ac==expect;nchecks+=1
    return nchecks

def cov_and_bkm():
    ts=F(1291,1600)
    assert ts==F(806875,1000000)
    for t in [F(j,128) for j in range(257)]+[ts]:
        J=[k*F(9,25)/(1+t-(k-1)*F(49,100))+(3-k)/(1+t) for k in (1,2,3)]
        assert J[1]<=max(J[0],J[2])
        assert (J[2]>J[0])==(t<ts) and (J[2]==J[0])==(t==ts)
    # Exact positive-probe noise threshold with additional first-state cap.
    for i,j in product(range(1,97),range(81)):
        P=F(i,96);e=F(j,96)
        possible=e<min(P/2,F(5,12))
        if possible:
            p=(2*e+min(P,F(5,6)))/2
            assert 0<p<=P and p<F(5,6) and 2*e<p
        else:assert 2*e>=P or 2*e>=F(5,6)
    a=((1,),(-1,2),(-2,)); b=(a[1],a[0],a[2])
    def truth(cs):return [all(any((j>0)==v[abs(j)-1] for j in c) for c in cs) for v in product((False,True),repeat=2)]
    def sha(cs):return hashlib.sha256(('p cnf 2 3\n'+'\n'.join(' '.join(map(str,c))+' 0' for c in cs)+'\n').encode()).hexdigest()
    assert truth(a)==truth(b)==[False]*4 and sha(a)!=sha(b)
    return [258,96*81,sha(a),sha(b)]

def main():
    rng=random.Random(181);rows=[]
    for r, family, sample in product((6,10,12),('direct','bridged','dense'),range(4)):
        b=[(1<<i)|rng.randrange(1<<i) for i in range(r)]
        A=b.copy()
        if family!='dense':
            A += [b[j]^b[j+1] for j in range(0,r,2)]
            if family=='bridged':
                x=0
                for j in range(0,r,2):x^=b[j]
                A.append(x)
        else:
            A += [rng.randrange(1,1<<r) for _ in range(r//2+1)]
        rng.shuffle(A); C=[rng.randrange(0,21) for _ in A]
        Q=[rng.randrange(1<<r) for _ in range(15)]+[1<<r]
        res={}; row=dict(r=r,family=family,sample=sample,A=A,C=C,Q=Q,ms={},sizes={})
        for name in rng.sample(('full','nullity','components'),3):
            st=time.process_time_ns();res[name],key=solve(A,C,Q,name)
            row['ms'][name]=(time.process_time_ns()-st)/1e6
            row['sizes'][name]=key
        assert res['full']==res['nullity']==res['components']
        rows.append(row)
    d=dict(exact_targets=16*len(rows),partition_checks=allpart(),aux=cov_and_bkm(),rows=rows)
    with open('results.json','w') as f:json.dump(d,f,indent=2)
    print({k:v for k,v in d.items() if k!='rows'})
    for r, f in product((6,10,12),('direct','bridged','dense')):
        ix=[r0 for r0 in rows if r0['r']==r and r0['family']==f]
        print(r,f,[(m,round(statistics.median(x['ms'][m] for x in ix),5),statistics.median(x['sizes'][m] for x in ix)) for m in ('full','nullity','components')])
if __name__=='__main__':main()
