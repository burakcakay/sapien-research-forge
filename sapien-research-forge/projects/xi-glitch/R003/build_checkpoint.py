"""Create the R003 canon/indexes and manifest after actual verification."""
from pathlib import Path
import hashlib
import json

ROOT=Path(__file__).resolve().parent
PREVIOUS=ROOT.parent/'R002'
DATE='2026-12-08'


def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()


def write(name,data):
    (ROOT/name).write_text(json.dumps(data,indent=2,ensure_ascii=False,allow_nan=False)+'\n')


def main():
    run=json.loads((ROOT/'verification/RUN_SUMMARY.json').read_text())
    assert run['all_passed'] and len(run['scripts'])==5
    audit=json.loads((ROOT/'statistics_agent/FINAL_INTEGRATION_AUDIT.json').read_text())
    assert audit['status']=='PASS_SCOPE_CLARIFICATION_RESOLVED'
    for row in audit['files']:assert sha(ROOT/row['path'])==row['sha256']
    old=(PREVIOUS/'XI_GLITCH_CANON_v0.3.0.md').read_text()
    canon=old.replace('**Sürüm:** 0.3.0 / R002 — Genesis + Identifiability + Certified Count Geometry',
        '**Sürüm:** 0.4.0 / R003 — Genesis + Certified Count Geometry + Closed Inverse Families',1)
    canon=canon.replace('22–31 bölümleri R002 sayım/seyrek geometri sonuçlarını ekler.',
        '22–31 bölümleri R002 sayım/seyrek geometri sonuçlarını; 32–37 bölümleri R003 kapalı aile ve erişilen optimum sonuçlarını ekler.',1)
    canon+='\n\n---\n\n'+(ROOT/'CANON_R003_AMENDMENTS.md').read_text()
    (ROOT/'XI_GLITCH_CANON_v0.4.0.md').write_text(canon)
    assumptions=['Positive separable-gain Gaussian intensities','Offdiagonal observations only',
                 'Finite external self-log upper bounds H','Unrestricted latent rank','Coincident labelled coordinates allowed']
    proofs='proofs_agent/STRONG_CONNECTIVITY_CLOSURE.md'
    stats='statistics_agent/COMPACT_COUNT_THEOREM.md'
    entries=[
      ('XI-R003-C1','THEOREM','Finite lower-only log feasibility is equivalent to absence of a negative directed cycle with costs H_i+H_j-2*l_ij; feasible inputs have a rank-zero realization.',[],proofs+' C1',['proofs_agent/closure_results.json'],['Not a two-sided box solver','Strong connectivity not required']),
      ('XI-R003-C2','THEOREM','Strongly connected finite lower-log support bounds all gauge-fixed potentials and centered Gram matrices explicitly, hence gives compact latent and observed slices.',['Strongly connected finite-lower support'],proofs+' C2',['proofs_agent/closure_results.json'],['Unbounded below log regions need another coercivity argument']),
      ('XI-R003-C3','THEOREM','The observed log-channel family is closed and convex on strongly connected support.',['Strongly connected observed support'],proofs+' C3',['proofs_agent/closure_results.json'],['Sufficient condition, not necessary characterization']),
      ('XI-R003-C4','THEOREM','A disjoint nonempty compact convex finite-log region has a strict supported rational dual certificate.',['Strongly connected support','Nonempty compact convex log region'],proofs+' C4-C5',['proofs_agent/closure_results.json'],['Existence, not completeness of fixed rays or fixed precision','No universal denominator/runtime bound']),
      ('XI-R003-COUNT-ATTAIN','THEOREM','Strongly connected positive-count support gives compact closed Poisson model sublevels and a finite attained minimum.',['Known positive finite observed exposures','Finite nonnegative counts','Strongly connected positive-count support'],stats+' 1-2',['statistics_agent/compactness_audit_results.json'],['Strict F<b regions need not be compact','Finite H condition matters']),
      ('XI-R003-OBSERVED-UNIQUE','THEOREM','Under count-attainment conditions the conditional constrained optimum of the full observed log vector is unique.',['R003-COUNT-ATTAIN assumptions'],stats+' 3',['statistics_agent/compactness_audit_results.json'],['Latent geometry and missing rates need not be unique','Not identification of physical truth under misspecification']),
      ('XI-R003-DUAL-ATTAIN','THEOREM','At the attained finite optimum, the score gradient g=T*exp(L*)-N extends to a supported valid dual attaining exactly the primal value.',['R003-COUNT-ATTAIN assumptions'],stats+' 4',['statistics_agent/compactness_audit_results.json','benchmark_agent/exact_loop_optimizer_results.json'],['Specific affine-cone/smooth-likelihood proof','Rational strict-gap existence does not guarantee equality-boundary certification']),
      ('XI-R003-EXACT-LOOP','VERIFIED','Constructed three-cycle N10,T1,H0 has unique observed optimum0 and matching W=9(I-P), with exact value3*(1+log(10!)-11*log2).',['Constructed integer fixture; not sampled data'],'benchmark_agent/EXACT_LOOP_OPTIMUM.md',['benchmark_agent/exact_loop_optimizer_results.json'],['Not a power estimate or empirical physics finding']),
      ('XI-R003-OBSERVED-SC-FAIL','REFUTED','Observed strong connectivity alone does not force finite count-optimum attainment.',['Zero-count edges allowed'],stats+' 5',['statistics_agent/compactness_audit_results.json','benchmark_agent/exact_loop_optimizer_results.json'],['Positive-count support is a different graph']),
      ('XI-R003-UNBOUNDED-GAIN-FAIL','REFUTED','Positive-count strong connectivity without finite gain bounds need not ensure finite optimum attainment.',['One self-log upper bound missing'],stats+' 5',['statistics_agent/compactness_audit_results.json'],['Explicit counterexample, not necessity of all hypotheses in every instance']),
      ('XI-R003-LATENT-UNIQUE-FAIL','REFUTED','A unique observed fitted channel need not specify a unique geometry.',['H=1, cycle N=T=1'],stats+' 5',['statistics_agent/compactness_audit_results.json'],['Two explicit noncongruent triangles share the observed optimum']),
      ('XI-R003-STRICT-COMPACT-FAIL','REFUTED','Compact closed sublevels do not make a strict F<b region compact.',[],stats+' 5',['statistics_agent/compactness_audit_results.json'],['Boundary equality excluded from strict region'])]
    claims=[]
    for key,level,text,extra,proof,evidence,limits in entries:
        base_assumptions=[a for a in assumptions if not (key=='XI-R003-UNBOUNDED-GAIN-FAIL' and a=='Finite external self-log upper bounds H')]
        claims.append({'result_id':key,'evidence_class':level,
          'status':'ANALYTIC_PROOF_CANDIDATE' if level=='THEOREM' else level,
          'precise_claim':text,'assumptions':base_assumptions+extra,'derivation':proof,
          'evidence':evidence,'limitations':limits,'formal_proof_assistant_checked':False,
          'human_peer_reviewed':False,'global_novelty_claim':False})
    write('CLAIMS.json',{'schema':'xi-glitch-claims-0.4.0','round':'R003','date':DATE,
      'inherited_claims':'../R002/CLAIMS.json','evidence_classes':['THEOREM','VERIFIED','EMPIRICAL','HYPOTHESIS','REFUTED'],
      'real_world_empirical_results':[],'claims':claims})
    write('OPERATORS_AST.json',{'schema':'xi-operator-ast-0.4.0','status':'Descriptive typed contract, not proof-assistant syntax',
      'types':{'support':'Finite directed offdiagonal graph on n>=2 nodes','H':'FiniteRationalVector',
               'lower':'RationalEdgeVector','counts':'NonnegativeIntegerMatrix','exposure':'NonnegativeRationalMatrix'},
      'operators':[
        {'id':'LOWER_ONLY_FEASIBILITY','edge_cost':{'op':'subtract','args':[{'op':'add','args':['H_i','H_j']},{'op':'multiply','args':[2,'lower_ij']}]},
         'algorithm':'Exact Bellman-Ford','outputs':['negative-cycle supported dual','rank-zero primal potential'],
         'contract':'feasible iff no negative directed cycle; does not solve upper constraints'},
        {'id':'STRONG_LOWER_COMPACT_BOUNDS','requires':['FiniteH','FiniteLower','StronglyConnected','NoNegativeCycle'],
         'potential_interval':['-shortest(i,0)','shortest(0,i)'],
         'squared_distance_upper':'edge_cost(i,j)+shortest(j,i)',
         'log_upper':'(H_i+H_j+shortest(j,i))/2','root_squared_radius':'path_length*sum(edge_distance_uppers)',
         'gram_trace_upper':'sum(root_squared_radii)'},
        {'id':'CERTIFICATION_REGIME','observed_edges':'T>0','positive_count_edges':'T>0 and N>0',
         'sufficient_closed_condition':'all H finite and observed edges strongly connected',
         'sufficient_attainment_condition':'all H finite and positive-count edges strongly connected',
         'failing_condition_result':'INCONCLUSIVE about this guarantee, not a proof of failure'},
        {'id':'OPTIMAL_SCORE_DUAL','requires':['Finite attained optimum L*','Convex unrestricted-rank family'],
         'offdiagonal':'W_e=T_e*exp(L*_e)-N_e on observed,0 on missing','diagonal':'-sum_outgoing(W)',
         'certificate':['W centered','sym(W) PSD','N+W>0','Fenchel bound equals primal minimum']}]})
    write('FAILURES.json',{'round':'R003','entries':[
      {'id':'OBSERVED_VS_POSITIVE_GRAPH','status':'REFUTED','record':'statistics_agent/compactness_audit_results.json'},
      {'id':'ONE_UNBOUNDED_GAIN','status':'REFUTED','record':'statistics_agent/compactness_audit_results.json'},
      {'id':'OBSERVED_FIT_IMPLIES_LATENT_UNIQUENESS','status':'REFUTED','record':'statistics_agent/compactness_audit_results.json'},
      {'id':'STRICT_SUBLEVEL_COMPACT','status':'REFUTED','record':'statistics_agent/compactness_audit_results.json'},
      {'id':'BELLMAN_FORD_GAUGE_INCONSISTENCY','status':'FIXED_AND_EXACTLY_CHECKED',
       'effect':'Returned rank-zero potential had arbitrary q0 while compact bounds assumed q0=0',
       'repair':'Normalize q by subtracting q0','record':'proofs_agent/closure_results.json'}]})
    references={'R002/MANIFEST.json':sha(PREVIOUS/'MANIFEST.json'),
                'R002/core/certified_poisson.py':sha(PREVIOUS/'core/certified_poisson.py')}
    write('CHECKPOINT.json',{'schema':'xi-checkpoint-0.4.0','date_local':DATE,'timezone':'Europe/Istanbul',
      'round':'R003','version':'0.4.0','state':'VERIFIED_LOCAL_READY_FOR_PUBLIC_SYNC',
      'previous_round':'R002','previous_public_commit':'08e4d7df82537556e37dc219a8a502ba7772e87b',
      'reference_hashes':references,'canon_sha256':sha(ROOT/'XI_GLITCH_CANON_v0.4.0.md'),
      'all_five_scripts_passed':True,'verification':'verification/RUN_SUMMARY.json',
      'cpu_host_wall_seconds':run['wall_seconds'],'gpu_used':False,'rng_used':False,
      'draft_pr':'https://github.com/burakcakay/sapien-research-forge/pull/28',
      'publication_state_rule':'Project-level CURRENT_CHECKPOINT.json supersedes this historical sealed state.',
      'next':'NEXT.md','formal_verification':False,'human_peer_review':False,'global_novelty_claim':False})
    (ROOT/'requirements-verified.txt').write_bytes((PREVIOUS/'requirements-verified.txt').read_bytes())
    rows=[]
    for p in sorted(ROOT.rglob('*')):
        if not p.is_file() or '__pycache__' in p.parts or p.suffix=='.pyc' or p.name in {'MANIFEST.json','SHA256SUMS'}:continue
        rows.append({'path':p.relative_to(ROOT).as_posix(),'bytes':p.stat().st_size,'sha256':sha(p)})
    write('MANIFEST.json',{'schema':'xi-payload-manifest-0.4.0','date':DATE,'round':'R003','version':'0.4.0',
      'hash_algorithm':'sha256','files':rows,'excluded':['MANIFEST.json (hashed separately)','SHA256SUMS (nonrecursive root)','__pycache__','*.pyc']})
    lines=[r['sha256']+'  '+r['path'] for r in rows]+[sha(ROOT/'MANIFEST.json')+'  MANIFEST.json']
    (ROOT/'SHA256SUMS').write_text('\n'.join(lines)+'\n')
    print(json.dumps({'payload_files':len(rows),'manifest_sha256':sha(ROOT/'MANIFEST.json'),
                     'canon_sha256':sha(ROOT/'XI_GLITCH_CANON_v0.4.0.md')},indent=2))


if __name__=='__main__':main()
