"""Exact constructed geometries; the display is not empirical observation."""
from pathlib import Path
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch

ROOT=Path(__file__).resolve().parent
audit=json.loads((ROOT/'statistics_agent/compactness_audit_results.json').read_text())
case=audit['unique_observed_mle_nonunique_geometry']
coords=[np.array([[0,0],[np.sqrt(2)/2,np.sqrt(6)/2],[np.sqrt(2),0]]),
        np.array([[0,0],[.5,1.5],[1,0]])]
expected=[np.array([[0,2,2],[2,0,2],[2,2,0]]),
          np.array([[0,2.5,1],[2.5,0,2.5],[1,2.5,0]])]
for x,d in zip(coords,expected):
    assert np.allclose(((x[:,None]-x[None,:])**2).sum(-1),d)
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'svg.fonttype':'none'})
fig,axes=plt.subplots(1,2,figsize=(10.8,5.1))
fig.subplots_adjust(left=.07,right=.95,bottom=.24,top=.78,wspace=.3)
titles=['Geometry A: squared lengths (2, 2, 2)',
        'Geometry B: squared lengths (5/2, 5/2, 1)']
for ax,x,title in zip(axes,coords,titles):
    ax.set_aspect('equal');ax.axis('off');ax.set(xlim=(-.2,1.65),ylim=(-.28,1.7))
    for i,j in [(0,1),(1,2),(2,0)]:
        patch=FancyArrowPatch(x[i],x[j],arrowstyle='-|>',mutation_scale=15,
                    lw=2,color='#315e7e',shrinkA=12,shrinkB=12)
        ax.add_patch(patch)
    ax.scatter(x[:,0],x[:,1],s=360,color='#eef4f8',edgecolor='#315e7e',lw=1.8,zorder=3)
    for i,p in enumerate(x):ax.text(p[0],p[1],str(i),ha='center',va='center',zorder=4,fontweight='bold')
    ax.set_title(title,fontsize=11.2,pad=12)
axes[0].text(.7,-.24,r'$q=(0,0,0)$',ha='center',color='#315e7e')
axes[1].text(.5,-.24,r'$q=(1/2,0,-1/2)$',ha='center',color='#315e7e')
fig.suptitle('Ξ-GLITCH R003  |  Same fitted channel, different hidden geometries',
             fontsize=14,fontweight='bold',y=.96)
fig.text(.5,.86,r'Observed cycle in both: $L_{01}=L_{12}=L_{20}=0$  •  $C_{01}=C_{12}=C_{20}=1$',
         ha='center',fontsize=11.5,color='#253b53')
fig.text(.075,.13,'Exact fixture: H = (1,1,1); count N = 1 and exposure T = 1 on each directed cycle edge.\n'
         'The observed constrained likelihood has one optimum. These two latent realizations share it.',fontsize=10,color='#394b59')
fig.text(.075,.035,'Unmeasured reverse channels differ. Intensities are not row-normalized probabilities. No physical or human data.',
         fontsize=9,color='#394b59')
out=ROOT/'figures';out.mkdir(exist_ok=True)
fig.savefig(out/'R003_same_channel_different_geometry.png',dpi=190,facecolor='white')
fig.savefig(out/'R003_same_channel_different_geometry.svg',facecolor='white')
plt.close(fig)
print(json.dumps({'exact_audit':'statistics_agent/compactness_audit_results.json','figure':'figures/R003_same_channel_different_geometry.png'}))
