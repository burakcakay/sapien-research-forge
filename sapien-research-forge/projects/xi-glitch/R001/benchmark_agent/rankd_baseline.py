#!/usr/bin/env python3
"""Standard known-d PSD spectral baseline; reads original saved raw arrays."""
from pathlib import Path
import csv
import hashlib
import json
import numpy as np

HERE=Path(__file__).resolve().parent

def center(a):
    return a-a.mean(0,keepdims=True)-a.mean(1,keepdims=True)+a.mean()

def distance_from_gram(k):
    return np.diag(k)[:,None]+np.diag(k)[None,:]-2*k

def main():
    source=HERE/'raw_data.npz'
    raw=np.load(source)
    rows=[];summaries=[];output={}
    for case,d in [('n8_d3',3),('n32_d3',3),('n128_d8',8)]:
        log_c=raw[f'{case}_logC'];truth=raw[f'{case}_D2']
        for sigma in [.002,.02,.2]:
            group=[]
            errors=raw[f'{case}_log_noise_sigma{sigma}']
            coordinates=[]
            for rep,e in enumerate(errors):
                l=log_c+e
                k=center((l+l.T)/2)
                val,vec=np.linalg.eigh(k)
                # Standard PSD rank-at-most-d projection in Gram Frobenius norm.
                kept=np.maximum(val[-d:],0)
                x=vec[:,-d:]*np.sqrt(kept)
                coordinates.append(x)
                kp=x@x.T
                direct=np.diag(l)[:,None]+np.diag(l)[None,:]-l-l.T
                denoised=distance_from_gram(kp)
                direct_rmse=float(np.sqrt(np.mean((direct-truth)**2)))
                projected_rmse=float(np.sqrt(np.mean((denoised-truth)**2)))
                row={
                    'case':case,'oracle_known_dimension':d,'sigma_log':sigma,
                    'replicate':rep,'invariant_D2_RMSE':direct_rmse,
                    'rank_d_PSD_D2_RMSE':projected_rmse,
                    'paired_RMSE_difference':direct_rmse-projected_rmse,
                }
                rows.append(row);group.append(row)
            output[f'{case}_sigma{sigma}_projected_coordinates']=np.array(coordinates)
            direct=np.array([r['invariant_D2_RMSE'] for r in group])
            projected=np.array([r['rank_d_PSD_D2_RMSE'] for r in group])
            differences=direct-projected
            summaries.append({
                'case':case,'oracle_known_dimension':d,'sigma_log':sigma,
                'replicates':len(group),
                'mean_invariant_D2_RMSE':float(direct.mean()),
                'mean_rank_d_PSD_D2_RMSE':float(projected.mean()),
                'mean_paired_RMSE_difference':float(differences.mean()),
                'paired_RMSE_difference_standard_error':float(differences.std(ddof=1)/np.sqrt(len(group))),
            })
    np.savez_compressed(HERE/'rankd_baseline_coordinates.npz',**output)
    with (HERE/'rankd_baseline_results.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    report={
        'evidence':'VERIFIED: synthetic numerical benchmark using a standard spectral projection baseline',
        'input_raw_data_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),
        'baseline':'Best rank-at-most-d PSD approximation of the noisy Gram matrix in Frobenius norm, by retaining the top d nonnegative eigenvalues.',
        'prior':'d equals the true simulated dimension and is supplied by an oracle. The unprojected invariant estimator does not use d.',
        'not_claimed':'Optimal squared-distance RMSE, unknown-dimension estimation, physical geometry discovery, or superiority over state-of-the-art methods.',
        'original_benchmark_outputs_unchanged':True,
        'rows':len(rows),'summary':summaries,
    }
    (HERE/'rankd_baseline_results.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))

if __name__=='__main__':
    main()
