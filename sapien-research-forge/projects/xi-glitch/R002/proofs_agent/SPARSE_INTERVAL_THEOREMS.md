# Ξ-GLITCH R002 — Sparse uncertainty certificates and their limits

Date: 2026-12-08. Conditional analytic proofs and exact symbolic synthetic checks. These are not empirical physics results, formal proof-assistant certifications, or claims of global mathematical priority.

## Model and data types

Continue R001 without changing its model:

$$L_{ij}=\log C_{ij}=\alpha_i+\beta_j-\tfrac12\|x_i-x_j\|^2,\quad C_{ij}>0.$$

All logarithms concern dimensionless intensities, not automatically transition probabilities. Write $h_i=\alpha_i+\beta_i=L_{ii}$, $J=I-\mathbf1\mathbf1^T/n$. Ambient dimension is unrestricted. The complete-data model condition is $JLJ$ symmetric PSD.

Observed directed offdiagonal entries have interval constraints $l_{ij}\le L_{ij}\le u_{ij}$, with extended-real endpoints allowed. An entirely missing entry has interval $(-\infty,+\infty)$. An observed zero count does **not** imply zero intensity: an intensity confidence interval beginning at zero corresponds to log lower endpoint $-\infty$, with a finite upper endpoint when exposure is positive. A model realization always uses finite logs; infinities describe constraints, not realizable coordinates.

Independent calibration supplies finite upper bounds $h_i\le H_i$. “Independent calibration” means external justification rather than inferring the bounds from the fitted geometry. Statistical independence is not required by the algebra. A joint coverage guarantee, when used, must account for dependence correctly.

## I1. Exact convex interval feasibility — THEOREM

With independent product upper bounds and unrestricted dimension, feasibility is equivalent to the existence of a finite real matrix $L$ satisfying

$$L_{ii}=H_i,\quad l_{ij}\le L_{ij}\le u_{ij},\quad JLJ=(JLJ)^T,\quad JLJ\succeq0.$$

This is semidefinite feasibility with linear interval/equality constraints. For exact measured diagonals use their measured value as $H_i$. For diagonal intervals intersected with calibration, use the allowed maximal value after checking the diagonal interval is nonempty.

**Proof.** Any feasible $h\le H$ can be replaced by $H$: adding $J\operatorname{diag}(H-h)J$ preserves PSD and does not change skew or any offdiagonal. Conversely the maximal-diagonal completion itself is permitted. The R001 full-data criterion then constructs coordinates and gains. □

This is a convex equivalence only for unrestricted dimension. A rank bound restores a nonconvex condition. A floating solver's infeasibility status is not by itself an exact certificate. The feasible projection need not be closed when some log entries are unbounded; I7 gives an explicit counterexample.

## I2. Complete class of linear model multipliers — THEOREM

Let $W$ be a real matrix with

$$W\mathbf1=W^T\mathbf1=0,\qquad Z=\tfrac12(W+W^T)\succeq0.$$

Equivalently, $W=Z+A$ with $Z$ centered PSD and $A$ centered skew-symmetric. Every model satisfies

$$\langle W,L\rangle=\langle Z,JLJ\rangle\ge0,$$

where the pairing is the sum over **all ordered entries**. The skew term pairs to zero with the centered symmetric Gram matrix.

Conversely, every linear functional nonnegative on every complete log-channel model has exactly this form. To see this, unrestricted row/column log gains force zero row and column sums of the multiplier, and arbitrary centered Gram matrices force its symmetric part to be PSD on $\mathbf1^\perp$. Centering makes that equivalent to full PSD. Thus this describes the nonnegative dual cone, including all directional symmetry constraints.

For an interval box define

$$U(W)=\sum_i Z_{ii}H_i+\sum_{i\ne j}\sup_{t\in[l_{ij},u_{ij}]}W_{ij}t.$$

Each offdiagonal term uses the upper endpoint if $W_{ij}>0$ and the lower endpoint if $W_{ij}<0$. A zero coefficient contributes zero **before** endpoint evaluation. If the maximizing endpoint is infinite, the support is $+\infty$.

$$\boxed{U(W)<0\quad\Longrightarrow\quad\text{no admissible model exists}.}$$

**Proof.** If a model exists, its log matrix lies in the box, its diagonal is bounded by $H$, and $Z_{ii}\ge0$. Therefore $0\le\langle W,L\rangle\le U(W)$, a contradiction. □

A completely missing directed entry must have coefficient zero for a finite box certificate. A log interval with lower endpoint $-\infty$ forbids a negative coefficient, but permits nonnegative coefficients. No arbitrary log clipping is sound. A symmetric PSD multiplier alone is a useful subclass, but can lose all power on one-way supports; I5 shows why the skew term matters.

This certificate can be selected adaptively from the same confidence region. If the region and calibration event jointly contain the true model with probability at least $1-\alpha$, any sound rejection constructed inside that region has type-I error at most $\alpha$. Searching many multipliers does not add a new multiplicity penalty within that one simultaneously valid region. Sequential reuse requires an anytime-valid region or a separately justified timewise error budget.

## I3. Higher rank is necessary on sparse supports — THEOREM and exact frontier

Use four vertices and reciprocal cycle edges $01,12,23,30$. The nominal symmetric logs are $-1/2$ on the three path edges and $-6$ on closing edge $03$. The two reciprocal nonedges are wholly missing. Let each observed directed log vary independently by $\pm\eta$, and let all gain products obey $h_i\le\delta$, where $\eta,\delta\ge0$.

Define

$$Z=\begin{pmatrix}
2/3&-1&0&1/3\\
-1&2&-1&0\\
0&-1&2&-1\\
1/3&0&-1&2/3
\end{pmatrix}.$$

This matrix is centered PSD of rank 2, with eigenvalues $0,0,2,10/3$. It is supported on the measured cycle and diagonal. Its box support is

$$\boxed{U(Z)=-1+\frac{20\eta+16\delta}{3}.}$$

The following threshold is exact:

$$\boxed{\text{the interval-constrained model is feasible}\iff 20\eta+16\delta\ge3.}$$

**Necessity.** I2 gives rejection when $20\eta+16\delta<3$.

**Sufficiency at equality.** Choose common actual log gain product $h_i=\delta$ and collinear points $x_i=i\sqrt{s}$, where $s=1+2\delta+2\eta$. Set $\alpha_i=\beta_i=\delta/2$. Every path log becomes $-1/2-\eta$; the closing log becomes

$$\delta-9s/2=-6+\eta,$$

where the equality uses $16\delta+20\eta=3$. All observed values lie in their intervals. For any point above the threshold choose $0\le\delta'\le\delta$, $0\le\eta'\le\eta$ on the boundary, and reuse that feasible construction. □

**Why rank-one supported tests cannot replace this result.** If a centered rank-one matrix $qq^T$ vanishes on both missing nonedges, the nonzero support of $q$ must be a clique of the 4-cycle. Such a clique has size at most 2, and centering then makes $q$ proportional to one edge difference $e_i-e_j$. Every such pairwise test is nonnegative even at the nominal data, because all observed logs are negative and $H_i\ge0$. Its support over the larger interval box is at least that nominal value. Adding a centered skew component cannot help: missing reciprocal pairs require both the symmetric and skew coefficients to vanish, and the nominal logs are symmetric. Hence every supported multiplier with rank-one PSD part fails to reject, while the rank-two multiplier rejects the entire region below the exact line.

This is an exact generalizable calibration/noise frontier, not an empirical percentage. It is also a concrete warning against using only negative quadratic-form witnesses available on small observed cliques.

## I4. Weighted paths and effective resistance — THEOREM

Let $L_G$ be a positive-conductance Laplacian of a connected undirected graph, choose distinct terminals $s,t$, and put $b=e_s-e_t$. Define

$$R=b^T L_G^+b>0,\qquad Z=L_G-\frac{bb^T}{R}.$$

Then $Z$ is centered PSD with rank $n-2$.

**Proof.** On $\mathbf1^\perp$, $L_G$ is positive definite. Cauchy–Schwarz in its energy inner product gives $(b^Tq)^2\le R q^T L_G q$, so $q^TZq\ge0$. Equality within $\mathbf1^\perp$ is precisely the one-dimensional span of $L_G^+b$; constants supply the other kernel direction. □

For a path with conductances $w_e>0$, $R=\sum_e1/w_e$. The supported witness uses only path edges and the terminal closing edge. For exact symmetric logs with maximal diagonals fixed, its score is

$$\sum_{e\in\text{path}}w_e D_e-\frac{D_{st}}R,$$

where $D$ denotes the squared-distance candidate at $h=H$. If the path edge lengths are $a_e=\sqrt{D_e}>0$, choosing $w_e\propto1/a_e$ makes rejection equivalent to

$$\sqrt{D_{st}}>\sum_e a_e.$$

Thus the multiplier family recovers the full path triangle constraint while remaining sparse and valid in arbitrary Euclidean dimension. Finite box uncertainty uses the support function in I2; shared diagonal coefficients must be combined before evaluating their upper bounds. Effective resistance and this PSD order inequality are established mathematics; this note applies them to the project's sparse channel certificate.

## I5. One-way cycles require nonsymmetric multipliers — THEOREM

Let $P$ be the permutation matrix of a directed cycle. Then $W=I-P$ has zero row/column sums and

$$\operatorname{sym}W=I-(P+P^T)/2\succeq0.$$

Its offdiagonal coefficients occur only on the observed forward cycle. Consequently

$$\boxed{\sum_{e\in\text{cycle}}l_e>\sum_{i\in\text{cycle}}H_i}
$$

excludes every model using one-way observations alone. Directly, summing the model logs around the cycle cancels the source/receiver split and subtracts a nonnegative sum of squared distances. This is not the same as a reciprocal log-skew circulation test.

For a directed 3-cycle with observed logs all $1$ and $H=0$, $U(I-P)=-3$. Every symmetric PSD box multiplier must vanish on the missing reverse edges, hence also on their observed forward edges, and centering then forces the entire matrix to vanish. The mixed multiplier is strictly more useful here.

## I6. Exact interval tests for directed skew

When reciprocal entries have independent box constraints, the allowable log-skew interval is

$$a_{ij}=l_{ij}-u_{ji}\le\delta_i-\delta_j\le u_{ij}-l_{ji}=b_{ij}.$$

Use extended-real interval arithmetic. The resulting skew problem is feasible iff its standard difference-constraint graph has no negative-weight directed cycle. A finite upper bound gives edge $j\to i$ of weight $b_{ij}$; a finite lower bound gives edge $i\to j$ of weight $-a_{ij}$. A negative cycle gives an explicit contradiction after summing the inequalities. Conversely shortest-path potentials satisfy all constraints when no such cycle exists. Bellman–Ford with an added zero-weight source is one exact finite algorithm.

Because each unordered pair has its own independent two-entry box, every permissible skew difference can be realized by that pair; hence this condition is sufficient for **skew consistency of some matrix in the box**. It is not sufficient for its PSD geometry, and coupled/shared-error regions need their actual joint constraints.

Testing a fundamental cycle basis one cycle at a time is insufficient for intervals. Let the spanning tree be $01,12,23$, with $s_{01}\in[0,1]$, $s_{12}=s_{23}=0$, and chords $s_{02}=0$, $s_{03}=1$. The two basis-cycle intervals are $[0,1]$ and $[-1,0]$, each containing zero. Yet their required choices of $s_{01}$ conflict. The combined cycle $02+23-03$ has fixed circulation $-1$. The exact code returns the corresponding negative difference-constraint cycle. A fixed-data cycle basis is sufficient; independently checking an interval basis is a different operation.

## I7. Weak infeasibility and a necessary unresolved status — THEOREM

Finite gain bounds do not ensure every infeasible sparse input has a strict finite linear certificate.

Take three vertices, $H_i=0$, and exact observed entries

$$L_{01}=L_{10}=0,\qquad L_{02}=0,\qquad L_{12}=1,$$

with $L_{20},L_{21}$ missing. This is impossible: $D_{01}=h_0+h_1\le0$ and nonnegative squared distance force $h_0=h_1=0$ and $x_0=x_1$. The reciprocal equality also forces equal gain differences at 0 and 1; therefore their source-2 log entries must be equal, contradicting 0 versus 1.

Nevertheless it is the limit of valid observed data. For $\epsilon>0$ choose

$$x=(0,\epsilon,\epsilon^{-1}+\epsilon/2),\quad
h=(0,0,0),\quad\delta=(0,0,-x_2^2),$$

with $\alpha=(h+\delta)/2$, $\beta=(h-\delta)/2$. Direct substitution yields

$$L_{01}=L_{10}=-\epsilon^2/2,\qquad L_{02}=0,\quad L_{12}=1.$$

The observed entries converge to the impossible input, while missing reverse logs diverge to $-\infty$. Any finite supported linear functional is continuous in the observed entries and nonnegative on every approximating model, so it cannot be strictly negative at the limit. No strict box/dual separator exists there.

Therefore absence of a negative certificate must not be reported as feasible. A numerical feasibility status needs a checked finite primal construction; otherwise use an unresolved status. This particular example has an exact two-stage certificate: expose the forced zero-distance face, contract its coincident vertices, then detect contradictory rows. Facial reduction or equality propagation can extend a certificate engine beyond strict separation. The theorem does not say every infeasible instance requires such machinery.

## I8. Poisson-score Fenchel lower certificate — THEOREM

Assume the joint confidence region supplied by the statistical layer has the form

$$\sum_{e\in E}f_e(L_e)<b,\qquad f_e(x)=T_e e^x-N_e x+c_e,$$

where $T_e>0$, $N_e\ge0$, and $c_e$ are fixed after observing the data. Offdiagonal entries outside $E$ are unmeasured, and diagonal calibration is $h_i\le H_i$. Let $W=Z+A$ satisfy I2 and vanish on unmeasured offdiagonal entries.

The scalar conjugate is

$$f_e^*(y)=
\begin{cases}
(N_e+y)[\log((N_e+y)/T_e)-1]-c_e,&N_e+y>0,\\
-c_e,&N_e+y=0,\\
+\infty,&N_e+y<0.
\end{cases}$$

Then every model satisfies

$$\boxed{\sum_e f_e(L_e)\ge\operatorname{LB}(W)
=-\sum_e f_e^*(W_e)-\sum_i Z_{ii}H_i.}$$

**Proof.** Model nonnegativity and diagonal bounds give $\sum_eW_eL_e\ge-\sum_iZ_{ii}H_i$. Fenchel's inequality gives $f_e(L_e)\ge W_eL_e-f_e^*(W_e)$. Sum them. The conjugate follows by maximizing $(N_e+y)x-T_e e^x-c_e$; the zero case is a limit as $x\to-\infty$. □

Thus a certified lower bound $\operatorname{LB}(W)\ge b$ excludes the entire strict confidence region. A numerical optimizer proposes $W$; independent verification must validate its cone/support conditions and bound the scalar expression in the safe direction. Zero counts require $W_e\ge0$ for a finite conjugate, preserving the same one-sided logic as I2.

Scaling $W\mapsto tW$, $t\ge0$, retains dual validity. The function $\operatorname{LB}(tW)$ is concave over the domain $N_e+tW_e\ge0$, so a one-dimensional search can strengthen an already exact matrix witness. Search accuracy is not itself the confidence guarantee; the final lower bound must be verified. Any anytime error control belongs to the confidence region supplied by the statistical layer, not to numerical tolerance.

## Executable evidence and next target

`exact_interval_certificates.py` uses exact SymPy arithmetic, checks PSD by principal minors on the small explicit witnesses, and saves `exact_interval_results.json`. It verifies the rank-two frontier, an unequal-conductance path, one-way mixed multiplier, infinite endpoint handling, weak-infeasibility sequence, a negative-cycle interval certificate, and Fenchel stationary algebra. All seeds are absent because the constructions are deterministic.

The next rigorous extension is a certificate chain that combines exact forced-distance contractions/facial reduction with supported dual multipliers, and a condition under which a sparse finite-count confidence region guarantees a closed feasible projection. Do not silently treat strict separation as a complete infeasibility oracle in the current unrestricted setting.

## Priority and consistency audit after synthesis

The current operator is built from established convex duality, distance geometry, graph Laplacians, and effective resistance. The explicit channel witnesses and threshold are independently derived here, but no claim is made that their underlying mathematics is new.

- Daniel A. Spielman and Nikhil Srivastava, *Graph Sparsification by Effective Resistances*, arXiv:0803.0929; SIAM Journal on Computing 40(6), 2011. The authors’ full text gives the weighted Laplacian, its pseudoinverse, and the effective-resistance expression used in I4. [Primary full text](https://arxiv.org/html/0803.0929v4), particularly Sections 2.1–2.3. The sparse channel application and the displayed certificate are proved directly above.
- Minghui Liu and Gábor Pataki, *Exact duals and short certificates of infeasibility and weak infeasibility in conic linear programming*, arXiv:1507.00290, 2015/2017. This supports the need to distinguish ordinary strict separation from exact conic infeasibility and weak infeasibility. [Primary source](https://arxiv.org/abs/1507.00290). Our three-vertex channel example is separately and completely proved in I7.
- Stephen Boyd and Lieven Vandenberghe, *Convex Optimization*, Section 3.3, is the standard convex-conjugate/Fenchel background for I8. [Authors’ book page](https://web.stanford.edu/~boyd/cvxbook/). The Poisson conjugate and certificate signs are independently derived and algebraically checked here; no external numerical result is imported.
