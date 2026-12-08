"""Rebuild the R002 canon/indexes and seal a deliberately prepared new snapshot.

Requires the adjacent immutable R001. Run all substantive computations BEFORE
this script. This is a version builder, not a verification or inference action.
"""
from pathlib import Path
import hashlib
import json

ROOT=Path(__file__).resolve().parent
PREVIOUS=ROOT.parent/'R001'
DATE='2026-12-08'


def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def write(name,data):
    (ROOT/name).write_text(json.dumps(data,indent=2,ensure_ascii=False,allow_nan=False)+'\n')


def claim(identifier,evidence,text,assumptions,proof,checks,limits,priority):
    return {'result_id':identifier,'evidence_class':evidence,
      'status':'ANALYTIC_PROOF_CANDIDATE' if evidence=='THEOREM' else evidence,
      'precise_claim':text,'assumptions':assumptions,'derivation':proof,
      'evidence':checks,'limitations':limits,'priority':priority,
      'formal_proof_assistant_checked':False,'human_peer_reviewed':False}


def main():
    run=json.loads((ROOT/'verification/RUN_SUMMARY.json').read_text())
    assert run['all_passed'] and len(run['scripts'])==8
    core=ROOT/'core/certified_poisson.py'
    independent=json.loads((ROOT/'proofs_agent/root_operator_audit_results.json').read_text())
    assert sha(core) in json.dumps(independent)
    old=(PREVIOUS/'XI_GLITCH_CANON_v0.2.0.md').read_text()
    canon=old.replace('**Sürüm:** 0.2.0 / R001 — Genesis + Identifiability & Calibration',
        '**Sürüm:** 0.3.0 / R002 — Genesis + Identifiability + Certified Count Geometry',1)
    canon=canon.replace('§06 eski koşunun raporudur, yeni doğrulama değildir.',
        '22–31 bölümleri R002 sayım/seyrek geometri sonuçlarını ekler. §06 eski koşunun raporudur, yeni doğrulama değildir.',1)
    canon+='\n\n---\n\n'+(ROOT/'CANON_R002_AMENDMENTS.md').read_text()
    (ROOT/'XI_GLITCH_CANON_v0.3.0.md').write_text(canon)
    checks=['proofs_agent/exact_interval_certificates.py','proofs_agent/exact_interval_results.json']
    p='proofs_agent/SPARSE_INTERVAL_THEOREMS.md'
    gaussian=['Positive separable-gain Gaussian intensities','Finite normalized Euclidean coordinates','Unrestricted ambient dimension']
    claims=[
      claim('XI-R002-I1','THEOREM','Finite upper self-log bounds reduce interval feasibility exactly to maximal-diagonal symmetry/PSD feasibility.',gaussian+['Externally justified H'],p+' I1',checks,['Rank constraints make the problem nonconvex','Unbounded missing logs can yield nonclosed projections'],'Consequence of PSD monotonicity; no priority claim'),
      claim('XI-R002-I2','THEOREM','All complete-model nonnegative linear multipliers are W centered on both sides with sym(W) PSD; a negative supported interval support bound excludes every admissible model.',gaussian,p+' I2',checks,['Strict separators need not be complete','Infinite endpoints require zero/sign-compatible coefficients'],'Standard conic duality specialized and proved here'),
      claim('XI-R002-I3','THEOREM','For the stated reciprocal four-cycle, interval feasibility holds iff 20*eta+16*delta>=3; rank-one supported PSD parts cannot exclude the nominal data but a rank-two witness does.',gaussian+['Path logs -1/2; closing log -6','Each observed direction has half-width eta>=0','All self-logs at most delta>=0'],p+' I3',checks,['Specific explicit family; not every model or observation law'],'Independently derived sharp example using classical distance/PSD mathematics; global novelty unclaimed'),
      claim('XI-R002-I4','THEOREM','For connected positive graph Laplacian L and b=e_s-e_t, L-b*b^T/(b^T L^+ b) is centered PSD of rank n-2.', ['Connected graph','Positive conductances','Distinct terminals'],p+' I4',checks,['Coordinates/physical electrical mechanism not identified'],'Established effective-resistance energy inequality; sparse channel application'),
      claim('XI-R002-I5','THEOREM','The mixed dual I-P excludes one-way cycle data when sum lower logs exceeds sum gain upper bounds.',gaussian+['Observed directed cycle'],p+' I5',checks,['Depends on valid gain calibration'],'Direct summation/PSD argument; no priority claim'),
      claim('XI-R002-I6','THEOREM','Reciprocal box skew-feasibility is equivalent to absence of a negative difference-constraint cycle.', ['Independent per-entry interval constraints'],p+' I6',checks,['Does not establish PSD geometry'],'Classical difference constraints applied to channel skew'),
      claim('XI-R002-BASIS-FAIL','REFUTED','Independently passing every fundamental-cycle interval does not imply joint interval skew-feasibility.', ['Intervals share uncertain entries across cycles'],p+' I6',checks,['Fixed exact-valued cycle bases remain valid'],'Explicit shared-choice counterexample'),
      claim('XI-R002-I7','THEOREM','The explicit impossible three-node sparse log input is a limit of finite valid observed inputs and admits no strict finite supported separator.',gaussian+['H=0','Observed L01=L10=L02=0,L12=1','Reverse entries20,21 missing'],p+' I7',checks,['A separate forced-face argument proves impossibility','No generic facial-reduction engine implemented'],'Established weak-infeasibility phenomenon with explicit channel construction'),
      claim('XI-R002-NO-WITNESS-FAIL','REFUTED','Failure to find a negative witness does not establish model feasibility.',[],p+' I7',checks,['Use INCONCLUSIVE unless a finite primal realization is checked'],'Follows from explicit weak-infeasible example and incomplete search'),
      claim('XI-R002-S2','THEOREM','The fixed full-catalogue Gamma-Poisson likelihood mixture is one joint martingale under predictable Poisson acquisition, giving simultaneous-in-time confidence regions.', ['Fixed true rates','Correct conditional Poisson/product likelihood','Predictable cells/exposures','Fixed mixture and units','All observed cells retained'],'statistics_agent/STATISTICS_R002.md S2-S4',['statistics_agent/exact_selection_results.json','statistics_agent/statistics_verification.json'],['Arbitrary marginal dependence insufficient','No post-data numerator retuning'],'Established mixture/Ville/universal-inference ingredients; joint channel application'),
      claim('XI-R002-COUNT-CONE','THEOREM','A certified lower bound B(W)=-sum f_e*(W_e)-sum Z_ii H_i reaching log(1/alpha) soundly rejects the channel family at any time.',gaussian+['R002-S2 assumptions','Valid external H','Valid supported conic dual','All observed likelihood terms retained'],'core/COUNT_TO_CONE_THEOREM.md sections2-4',[*checks,'core/certified_count_results.json','statistics_agent/INDEPENDENT_CORE_STATISTICAL_AUDIT.json'],['One-sided incomplete rejection operator','Random calibration needs error accounting','Not a physical discovery'],'Project-specific synthesis of classical conjugacy, martingales and conic duality'),
      claim('XI-R002-ARITHMETIC','VERIFIED','Rational log enclosures, exact Schur validation and domain checks reproduced the saved decision certificates and passed independent arithmetic audit.', ['Python integer/Fraction arithmetic','Exact integer counts within int64 range'],'proofs_agent/ROOT_OPERATOR_AUDIT.md',['proofs_agent/root_operator_audit_results.json','core/certified_count_results.json'],['Not proof-assistant verification','Float search only proposes candidate'],'Reusable implementation; no numerical novelty claim'),
      claim('XI-R002-COUNTS','VERIFIED','A 192-design synthetic baseline, four main synthetic count streams and their negative controls were generated and checked.', ['Recorded seeds/design/Poisson generators'],'benchmark_agent/FINITE_COUNT_BENCHMARK.md',['benchmark_agent/count_results.json','benchmark_agent/count_raw_data.npz','core/certified_count_raw.npz','verification/RUN_SUMMARY.json'],['No general power percentage','No real-world empirical evidence','Baseline quantiles not outward certified'],'Implementation evidence, not proof of physical mechanism'),
      claim('XI-R002-OPTIONAL-FAIL','REFUTED','Repeated fixed 95% Garwood intervals can exclude a true unit rate by time10 with probability0.107697708963649..., above0.05.', ['Unit-rate Poisson process','Unit exposures','Look after each exposure through10'],'statistics_agent/STATISTICS_R002.md S1',['statistics_agent/exact_selection_counterexamples.py','statistics_agent/exact_selection_results.json'],['Counterexample to inference procedure, not biological effect'],'Classical optional-stopping pitfall with exact independently calculated example'),
      claim('XI-R002-SELECTION-FAIL','REFUTED','Selecting a failed fixed interval among100 independent channels at exposure1 yields family failure1-[(8/3)*exp(-1)]^100≈0.85296354.', ['Independent unit-rate channels','Fixed95% equal-tail intervals'],'statistics_agent/STATISTICS_R002.md S1',['statistics_agent/exact_selection_results.json'],['Different dependence changes this exact expression'],'Classical multiplicity pitfall; exact example'),
      claim('XI-ONTOLOGY-R002','HYPOTHESIS','Carrier-independent specific information, developmental anomalous access and subjective continuity remain distinct unestablished hypotheses.',[],'XI_GLITCH_CANON_v0.3.0.md sections19-20,30',[],['No physical/biological/human data in this round','Gaussian-family rejection cannot identify an ontology'],'No priority or empirical confirmation claim')]
    write('CLAIMS.json',{'schema':'xi-glitch-claims-0.3.0','round':'R002','date':DATE,
      'evidence_classes':['THEOREM','VERIFIED','EMPIRICAL','HYPOTHESIS','REFUTED'],
      'formal_verification':False,'real_world_empirical_results':[],
      'inherited_claims':'../R001/CLAIMS.json','claims':claims})
    ast={'schema':'xi-operator-ast-0.3.0','status':'Descriptive typed expressions, not an executable parser or proof-assistant calculus',
      'types':{'N':'SquareMatrix[NonnegativeInt64], diagonal=0','T':'SquareMatrix[NonnegativeRational], diagonal=0',
               'H':'Vector[Rational | UnboundedAbove]','W':'SquareMatrix[Rational]',
               'alpha':'Rational in (0,1)','interval':'Pair[RationalLower,RationalUpper]'},
      'operators':[
        {'id':'DUAL_VALID','requires':['W*1=0','transpose(W)*1=0','sym(W) PSD by exact Schur elimination','W_ij=0 if i!=j and T_ij=0'],
         'returns':'Exact validity certificate with positive pivots'},
        {'id':'JOINT_LOG_MIXTURE','expression':{'op':'sum','over':'all e with T_e>0','body':{'op':'add','args':[
          {'op':'multiply','args':['T_e',{'op':'exp','args':['L_e']}]},{'op':'negate','args':[{'op':'multiply','args':['N_e','L_e']}]},'c_e']}},
         'constant':'c_e=log(N_e!)-(N_e+1)*log(1+T_e)','contract':'Fixed Gamma(1,1) in predeclared units; common full-data likelihood'},
        {'id':'FENCHEL_CONJUGATE','let':'A=N_e+y','branches':[{'if':'A>0','value':'A*(log(A/T_e)-1)-c_e'},
          {'if':'A=0','value':'-c_e'},{'if':'A<0','value':'+infinity'}]},
        {'id':'CERTIFIED_LOWER_BOUND','expression':{'op':'subtract','args':[
          {'op':'negate','args':[{'op':'sum','over':'all observed e','body':'f_star_e(W_e)'}]},
          {'op':'sum','over':'nodes i','body':'sym(W)_ii*H_i'}]},'returns':'Outward rational interval or no finite bound'},
        {'id':'REJECT','requires':['DUAL_VALID','Poisson/predictability/fixed-numerator premises','Correct gain bounds'],
         'rule':'lower(B_interval)>=upper(log_interval(1/alpha))','returns':['REJECT_MODEL_FAMILY','INCONCLUSIVE'],
         'error_contract':'P_true(any main-process false rejection at any time)<=alpha'},
        {'id':'CYCLE4_FRONTIER','inputs':['eta>=0','delta>=0'],'feasible_iff':'20*eta+16*delta>=3',
         'scope':'Explicit reciprocal four-cycle centers specified in proof I3'}]}
    write('OPERATORS_AST.json',ast)
    oldcount=2**53+3
    write('FAILURES.json',{'schema':'xi-negative-branches-0.3.0','entries':[
      {'id':'STRICT_SEPARATOR_COMPLETENESS','status':'REFUTED','preserved_in':'proofs_agent/SPARSE_INTERVAL_THEOREMS.md I7'},
      {'id':'RANK_ONE_SUFFICIENCY','status':'REFUTED','preserved_in':'proofs_agent/SPARSE_INTERVAL_THEOREMS.md I3'},
      {'id':'BASIS_INTERVAL_SUFFICIENCY','status':'REFUTED','preserved_in':'proofs_agent/SPARSE_INTERVAL_THEOREMS.md I6'},
      {'id':'FIXED_INTERVAL_OPTIONAL_STOPPING','status':'REFUTED','preserved_in':'statistics_agent/exact_selection_results.json'},
      {'id':'FLOAT_COUNT_FINAL_CLAMP','status':'FIXED_AND_REGRESSION_VERIFIED','exact_count':oldcount,
       'old_float_then_int':int(float(oldcount)),'old_conjugate_slack':oldcount-int(float(oldcount)),
       'effect':'False INCONCLUSIVE; final rational validator prevented false rejection',
       'repair':'Keep original validated integer counts in exact scale clamp; reject out-of-int64 before cast',
       'preserved_in':'proofs_agent/ROOT_OPERATOR_AUDIT.md'},
      {'id':'DIRECT_GIT_PUSH_TRANSPORT','status':'RESOLVED_BY_AUTHENTICATED_CONNECTOR','reason':'CLI had no credentials; no permission denial after explicit approval'},
      {'id':'OVERSIZE_GITHUB_BLOB','status':'RESOLVED_LOSSLESS_SPLIT','reason':'16MiB request cap exceeded by base64','preserved_in':'benchmark_agent/R001_PUBLIC_SYNC_RECEIPT.json'}]})
    write('CHECKPOINT.json',{'schema':'xi-checkpoint-0.3.0','date_local':DATE,'timezone':'Europe/Istanbul',
      'round':'R002','version':'0.3.0','state':'VERIFIED_LOCAL_READY_FOR_PUBLIC_SYNC',
      'previous_round':'R001','previous_manifest_sha256':sha(PREVIOUS/'MANIFEST.json'),
      'original_genesis_sha256':sha(PREVIOUS/'source/XI_GLITCH_GENESIS_CANON_v0.1.0.md'),
      'canon_sha256':sha(ROOT/'XI_GLITCH_CANON_v0.3.0.md'),'core_source_sha256':sha(core),
      'experiment_plan_sha256':sha(ROOT/'core/experiment_plan.json'),
      'count_raw_sha256':sha(ROOT/'core/certified_count_raw.npz'),
      'all_eight_scripts_passed':True,'verification':'verification/RUN_SUMMARY.json',
      'cpu_host_wall_seconds':run['wall_seconds'],'gpu_used':False,
      'R001_public_commit':'81f5a34695a5f8c35ab91558ad34a46aac91fafa',
      'draft_pr':'https://github.com/burakcakay/sapien-research-forge/pull/28',
      'publication_state_rule':'This sealed state is historical. Current project-level CURRENT_CHECKPOINT.json supersedes it after sync.',
      'next':'NEXT.md','formal_verification':False,'human_peer_review':False,'global_novelty_claim':False})
    (ROOT/'requirements-verified.txt').write_text('\n'.join(k+'=='+v for k,v in run['libraries'].items())+'\n')
    rows=[]
    for file in sorted(ROOT.rglob('*')):
        if not file.is_file() or '__pycache__' in file.parts or file.suffix=='.pyc' or file.name in {'MANIFEST.json','SHA256SUMS'}:
            continue
        rows.append({'path':file.relative_to(ROOT).as_posix(),'bytes':file.stat().st_size,'sha256':sha(file)})
    write('MANIFEST.json',{'schema':'xi-payload-manifest-0.3.0','date':DATE,'round':'R002',
          'hash_algorithm':'sha256','exclusions':['MANIFEST.json (hashed separately)','SHA256SUMS (nonrecursive root)','__pycache__','*.pyc'],
          'files':rows})
    lines=[r['sha256']+'  '+r['path'] for r in rows]
    lines.append(sha(ROOT/'MANIFEST.json')+'  MANIFEST.json')
    (ROOT/'SHA256SUMS').write_text('\n'.join(lines)+'\n')
    print(json.dumps({'files':len(rows),'manifest_sha256':sha(ROOT/'MANIFEST.json'),
                      'canon_sha256':sha(ROOT/'XI_GLITCH_CANON_v0.3.0.md')},indent=2))


if __name__=='__main__':main()
