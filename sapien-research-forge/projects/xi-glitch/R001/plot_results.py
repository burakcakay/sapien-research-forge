"""Scientific figure from archived data; no generated imagery."""
from pathlib import Path
import csv,json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

ROOT=Path(__file__).resolve().parent
OUT=ROOT/'figures';OUT.mkdir(exist_ok=True)
rows=list(csv.DictReader((ROOT/'benchmark_agent/noise_results.csv').open()))
baseline=json.loads((ROOT/'benchmark_agent/rankd_baseline_results.json').read_text())['summary']
rows=[r for r in rows if r['case']=='n128_d8']
bs=[r for r in baseline if r['case']=='n128_d8']
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'axes.spines.top':False,
                     'axes.spines.right':False,'figure.dpi':150})
fig,axes=plt.subplots(1,2,figsize=(12.8,4.8),layout='constrained')
ax=axes[0]
sig=np.array([r['sigma_log'] for r in bs])
ax.loglog(sig,[r['mean_invariant_D2_RMSE'] for r in bs],'o-',color='#146f93',label='Direct invariant')
ax.loglog(sig,[r['mean_rank_d_PSD_D2_RMSE'] for r in bs],'s-',color='#9b392d',label='Rank-d PSD (true d supplied)')
ax.set(xlabel='Log-noise standard deviation',ylabel='Mean squared-distance RMSE',
       title='A. Standard denoising baseline\n128 nodes, true dimension 8; 24 replicates')
ax.grid(alpha=.2,which='both');ax.legend(frameon=False,loc='upper left')
ax.text(.42,.04,'Noisy rank at σ = .02: 67.5\nTrue dimension: 8.\nPositive eigenvalues are not dimensions.',
        transform=ax.transAxes,fontsize=9,bbox={'facecolor':'white','edgecolor':'none','alpha':.9})
ax=axes[1]
t=np.linspace(0,2,300)
ax.plot(t,t-1.5,color='#146f93',lw=2,label='Smallest residual Gram eigenvalue')
ax.axhline(0,color='#333',lw=1)
ax.axvline(.75,color='#777',ls='--',lw=1)
ax.axvline(1.5,color='#9b392d',ls='--',lw=1)
ax.axvspan(.75,1.5,color='#e5b54a',alpha=.23,label='Pairwise pass; globally impossible')
ax.set(xlabel='Common upper bound on residual squared norm',ylabel='Minimum eigenvalue',
       title='B. Exact global feasibility boundary\nThree residual vectors; off-diagonals −3/4')
ax.text(.78,-1.35,'Pairwise threshold: 3/4\nGlobal threshold: 3/2',fontsize=10)
ax.grid(alpha=.15);ax.legend(frameon=False,loc='upper left',fontsize=9)
fig.suptitle('Ξ-GLITCH R001 — Conditional mathematics and synthetic verification',fontsize=14)
fig.savefig(OUT/'research_limits.png',dpi=180)
fig.savefig(OUT/'research_limits.svg')
print(str(OUT/'research_limits.png'))
