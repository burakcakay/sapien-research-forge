"""Publication-exportable plots from the exact theorem and saved synthetic data."""
from pathlib import Path
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

ROOT=Path(__file__).resolve().parent
data=json.loads((ROOT/'core/certified_count_results.json').read_text())
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':10,'axes.spines.top':False,
                     'axes.spines.right':False,'svg.fonttype':'none'})
fig,axs=plt.subplots(1,2,figsize=(12.6,5.3),gridspec_kw={'width_ratios':[1,1.15]})
fig.subplots_adjust(left=.075,right=.98,bottom=.24,top=.82,wspace=.28)
x=np.linspace(0,.18,200);line=(3-20*x)/16
axs[0].fill_between(x,np.maximum(line,0),.23,color='#dcece5',label='A model exists')
axs[0].fill_between(x,0,np.maximum(line,0),color='#f4d9d2',label='No model exists')
axs[0].plot(x[x<=.15],line[x<=.15],color='#253b53',lw=2.2)
axs[0].text(.012,.197,r'$20\eta+16\delta=3$',color='#253b53',fontsize=12)
axs[0].scatter([0,0],[0,3/16],s=50,c=['#b53c31','#247c58'],zorder=5,clip_on=False)
axs[0].set(xlim=(0,.18),ylim=(0,.23),xlabel=r'Log measurement half-width $\eta$',
           ylabel=r'External self-log upper bound $\delta$',title='A. Exact four-cycle feasibility boundary')
axs[0].legend(loc='upper right',frameon=False,fontsize=9)
axs[0].grid(alpha=.2)
bad=[r for r in data['records'] if r['stream']=='four_cycle_incompatible_H0']
good=[r for r in data['records'] if r['stream']=='four_cycle_valid_H0']
T=[r['cumulative_exposure_per_cell'] for r in bad]
axs[1].axhline(0,color='#253b53',lw=1.4,ls='--')
axs[1].plot(T,[r['result']['certified_margin'] for r in bad],'-o',color='#b53c31',lw=2,label='Incompatible center, H = 0')
axs[1].plot(T,[r['same_counts_relaxed_calibration']['certified_margin'] for r in bad],'-s',color='#247c58',lw=1.8,label='Same counts, H = 3/16')
axs[1].plot(T,[r['result']['certified_margin'] for r in good],'-^',color='#4b78a4',lw=1.6,label='Separate valid channel, H = 0')
axs[1].set(xscale='log',xlabel='Cumulative exposure per observed directed cell',
           ylabel=r'Certified lower bound minus $\log(80)$',title='B. Certified decisions on synthetic counts',ylim=(-51,35))
axs[1].text(105,3,'Above zero: model-family rejection',fontsize=9,color='#253b53')
axs[1].legend(loc='lower left',frameon=False,fontsize=8.7)
axs[1].grid(alpha=.2)
fig.suptitle('Ξ-GLITCH R002  |  Calibration limits and count-to-cone certificates',fontsize=15,fontweight='bold',y=.96)
fig.text(.075,.11,'A: unrestricted dimension; reciprocal cycle only; independent log intervals.\n'
         'B: seed 2026120803; one joint Gamma–Poisson process per stream; α = 1/80; connected points are saved looks.',fontsize=9,color='#394b59')
fig.text(.075,.045,'Conditional mathematical results and synthetic checks. No human or physical-anomaly data.',fontsize=9,color='#394b59')
out=ROOT/'figures';out.mkdir(exist_ok=True)
fig.savefig(out/'R002_frontier_and_certificates.png',dpi=190,facecolor='white')
fig.savefig(out/'R002_frontier_and_certificates.svg',facecolor='white')
plt.close(fig)
print(json.dumps({'figures':['figures/R002_frontier_and_certificates.png','figures/R002_frontier_and_certificates.svg']}))
