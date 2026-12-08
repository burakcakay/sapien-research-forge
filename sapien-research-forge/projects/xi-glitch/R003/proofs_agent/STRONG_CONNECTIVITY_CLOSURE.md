# Ξ-GLITCH R003 — Strong connectivity restores closedness and strict certificates

Date: 2026-12-08. Conditional analytic proofs; independently executed rational checks. This is a focused continuation of R002, not an empirical physics result or a global novelty claim.

## Definitions

Let $V=\{0,\ldots,n-1\}$, $n\ge2$, and let $E\subset V\times V$ contain distinct directed offdiagonal observations. All log intensities are finite real numbers. As in R001, differently labeled points may have coincident coordinates; an injectivity requirement would change boundary feasibility and can destroy closedness. External calibration supplies finite $H_i\in\mathbb R$ with $h_i=\log(a_i b_i)\le H_i$.

Write $\mathcal P_H(E)$ for the set of observed log vectors realizable by the Gaussian separable-gain model in any finite Euclidean dimension. The R001 maximal-diagonal argument shows that this is exactly the same set obtained by imposing $h=H$. Indeed, increasing the diagonal log products adds orthogonal point components, preserves every offdiagonal log, and stays within the permitted upper bounds.

With $q_i=\alpha_i-\beta_i$, fix the irrelevant additive gauge $q_0=0$. Use a centered Gram matrix $K\succeq0$, $K\mathbf1=0$, and define

$$D_{ij}(K)=K_{ii}+K_{jj}-2K_{ij},$$

$$\Phi_H(K,q)_{ij}=\frac{H_i+H_j+q_i-q_j-D_{ij}(K)}2,\qquad (i,j)\in E.$$

Here $D$ denotes squared distance. Every finite configuration can be centered and represented in dimension at most $n-1$, so imposing this finite Gram representation does not add an ambient-dimension assumption.

Let $v_H\in\mathbb R^E$ have entries $(H_i+H_j)/2$. Then

$$\mathcal P_H(E)=v_H+\mathcal A\big(\{K\succeq0:K\mathbf1=0\}\times\mathbb R^{n-1}\big),$$

where $\mathcal A(K,q)_{ij}=(q_i-q_j-D_{ij}(K))/2$. It is therefore a nonempty convex affine image of a cone. Closedness of such an image does not hold automatically; R002 gave an explicit nonclosed example.

## C1. Lower-only feasibility is a difference-constraint problem — THEOREM

Given finite lower log bounds $\ell_{ij}$ on $E$, put

$$c_{ij}=H_i+H_j-2\ell_{ij}.$$

A Gaussian model with $h\le H$ and observed logs at least $\ell$ exists if and only if the directed weighted graph $(V,E,c)$ has no negative-cost directed cycle.

**Necessity.** At $h=H$, nonnegative squared distances and $L_{ij}\ge\ell_{ij}$ imply

$$q_j-q_i\le c_{ij}.$$

Summing around a directed cycle forbids a negative cycle cost.

**Sufficiency.** In the absence of negative cycles, the standard shortest-path potential construction, with an added zero-cost source reaching every vertex, supplies finite $q$ satisfying these difference constraints. Choose all $x_i=0$ and $\alpha_i=(H_i+q_i)/2$, $\beta_i=(H_i-q_i)/2$. Then

$$L_{ij}=(H_i+H_j+q_i-q_j)/2\ge\ell_{ij}.$$

This is an explicit dimension-zero primal realization. □

Strong connectivity is not required for C1. Bellman–Ford is an exact finite lower-only feasibility oracle. A negative closed walk supplies a direct valid dual: put coefficient $-1$ on each visited directed edge, counting multiplicities, and on each diagonal put the number of outgoing visits. The matrix has balanced zero row/column sums and PSD symmetric part. Its interval upper score is half the negative cycle cost.

Upper log constraints change the problem: they can rule out the coincident-point construction and introduce genuine distance-geometry obstructions. C1 is not an oracle for a two-sided interval box.

## C2. Constructive compactness under strong connectivity — THEOREM

Suppose $E$ is strongly connected and all lower log bounds $\ell_e$ are finite. The set

$$\mathcal S_\ell=\{(K,q):K\succeq0,\ K\mathbf1=0,\ q_0=0,\ \Phi_H(K,q)\ge\ell\}$$

is compact, possibly empty. Consequently the feasible observed slice

$$\mathcal P_H(E)\cap\{L:L\ge\ell\}$$

is compact. Separate finite upper log bounds are not needed.

**Proof with explicit bounds.** If the difference-constraint graph has a negative cycle, C1 makes the set empty. Otherwise let $d_c(i,j)$ be its directed shortest-path costs. Strong connectivity makes every such cost finite. Since $q_j-q_i\le c_{ij}$ along each edge, summing along shortest paths gives

$$\boxed{-d_c(i,0)\le q_i\le d_c(0,i).}$$

For each observed edge,

$$D_{ij}=H_i+H_j+q_i-q_j-2L_{ij}
\le c_{ij}+d_c(j,i).$$

Thus define

$$\boxed{B_{ij}=c_{ij}+d_c(j,i)\ge0.}$$

Nonnegativity follows because the edge followed by a shortest return path is a closed walk and cannot have negative total cost. This bounds every observed squared distance. Also,

$$\boxed{L_{ij}\le\frac{H_i+H_j+d_c(j,i)}2.}$$

Hence lower log bounds induce finite upper log bounds.

For each vertex $v$, choose any directed path $P_v$ from root 0 to $v$. The Euclidean triangle inequality and Cauchy–Schwarz give

$$\|x_v-x_0\|^2\le |P_v|\sum_{e\in P_v}B_e=:M_v.$$

These are finite rational bounds whenever $H$ and $\ell$ are rational; no square-root rounding is needed. For the centered Gram matrix,

$$\boxed{\operatorname{tr}K=\sum_v\|x_v-\bar x\|^2
\le\sum_v\|x_v-x_0\|^2\le\sum_vM_v.}$$

A PSD matrix with bounded trace is bounded in every entry and in operator norm. The displayed potential intervals bound $q$. The set $\mathcal S_\ell$ is closed because all its defining conditions are closed. It is therefore compact in a fixed finite-dimensional Euclidean space. Its continuous image is compact. □

An equivalent simpler bound chooses, for each edge, any directed return cycle and sums lower logs around it. Shortest-path costs sharpen that bound while retaining exact rational arithmetic.

A strongly connected subset of edges with finite lower bounds is already enough to bound the full parameter set. Additional observed edges may lack finite lower limits; their logs then inherit bounds through the bounded Gram matrix and potentials. In contrast, a zero count alone supplies no finite lower log bound and must not be treated as one.

## C3. Strongly connected observed supports have closed model images — THEOREM

If $E$ is strongly connected and every $H_i$ is finite, then $\mathcal P_H(E)$ is closed and convex.

**Proof.** Convexity follows from the affine Gram representation. Take any convergent sequence $L^{(m)}\in\mathcal P_H(E)$ with finite limit. A tail of the sequence is bounded below by one finite vector $\ell$. By C2 that tail belongs to the compact feasible slice $\mathcal P_H(E)\cap\{L\ge\ell\}$. Its limit remains in that slice and hence in $\mathcal P_H(E)$. □

This is a sufficient graph condition, not a necessary characterization. For example, a single one-way edge has a full real-line observed image and is closed although its graph is not strongly connected. The nonclosed R002 support $\{01,10,02,12\}$ shows that finite gain bounds alone do not establish closedness.

For that counterexample, fixed $H=0$ and exact logs $(L_{01},L_{10},L_{02},L_{12})=(0,0,0,1)$ are impossible. Yet the valid models

$$x=(0,\epsilon,\epsilon^{-1}+\epsilon/2),\quad q=(0,0,-x_2^2),\quad h=0$$

produce observed logs $(-\epsilon^2/2,-\epsilon^2/2,0,1)$ converging to it. The vertex-2 reverse directions are absent, so the geometry and gain potentials can escape to infinity. Strong connectivity supplies the return constraints that prevent precisely this escape mechanism.

## C4. Strict supported dual certificates are complete for finite boxes — THEOREM

Suppose $E$ is strongly connected and every $H_i$ is finite. Let $\mathcal B\subset\mathbb R^E$ be any nonempty compact convex set of finite log observations, in particular a nonempty finite closed interval box. Then exactly one of the following holds:

1. $\mathcal B\cap\mathcal P_H(E)\ne\varnothing$.
2. There exists a real matrix $W$ supported on $E$ and the diagonal, with $W\mathbf1=W^T\mathbf1=0$ and $\operatorname{sym}W\succeq0$, such that

$$\boxed{\sum_iW_{ii}H_i+\sup_{L\in\mathcal B}\sum_{e\in E}W_eL_e<0.}$$

**Proof: existence of a separating edge functional.** The closed convex set $\mathcal P_H(E)$ is nonempty. If it is disjoint from the compact convex set $\mathcal B$, strong separation gives an edge vector $w$ such that

$$\sup_{L\in\mathcal B}\langle w,L\rangle
<\inf_{p\in\mathcal P_H(E)}\langle w,p\rangle.$$

Write $\mathcal P_H(E)=v_H+\mathcal C$, where $\mathcal C$ is a cone containing 0. Finiteness of the infimum forces $\langle w,c\rangle\ge0$ for every $c\in\mathcal C$, so the infimum equals $\langle w,v_H\rangle$.

**Proof: extend $w$ to a valid supported matrix.** Since the gain-potential direction is free, nonnegativity on the cone forces flow balance at every vertex:

$$r_i:=\sum_{j:(i,j)\in E}w_{ij}
=\sum_{j:(j,i)\in E}w_{ji}.$$

Set $W_{ij}=w_{ij}$ on $E$, zero on missing offdiagonal entries, and

$$\boxed{W_{ii}=-r_i.}$$

Both row and column sums vanish. For any centered PSD $K$,

$$\langle W,K\rangle=-\frac12\sum_{e\in E}w_eD_e(K)\ge0,$$

because this is the cone functional with potential zero. Therefore $\operatorname{sym}W$ is PSD on $\mathbf1^\perp$; its centering makes it PSD on the whole space. In particular $W_{ii}\ge0$, so the required diagonal sign is a consequence, not an extra assumption.

Flow balance also gives

$$\sum_iW_{ii}H_i=-\sum_i r_iH_i
=-\frac12\sum_{(i,j)\in E}w_{ij}(H_i+H_j)
=-\langle w,v_H\rangle.$$

Combining this identity with strict separation proves the displayed certificate. Conversely, such a certificate cannot coexist with a feasible model because every valid model has $\langle W,L\rangle\ge0$ and satisfies $h\le H$. □

For a finite box the supremum is the endpoint support function from R002. This completes that **real-valued strict-witness class** under the stated graph and compactness premises. It does not claim that a particular numerical SDP solver always finds the witness or that a fixed low-rank witness subclass is complete. C5 below upgrades existence to rational matrix witnesses under these same strong-connectivity and strict-gap premises. The exact symbolic examples demonstrate arithmetic checks on specific rational witnesses; they do not replace the general separation proof.

The compact finite-box requirement matters. A zero-count log interval extending to $-\infty$ is not compact merely because the support graph is strongly connected. A separate coercivity or confidence-region argument is required before extending C4 to that region. Likewise an open strict sublevel set should not silently be treated as a compact closed set.

## C5. Rational strict witnesses exist under the same graph premises — THEOREM

Under C4's strong-connectivity and finite compact-region assumptions, an infeasible region has a strict certificate whose matrix entries are rational. This is an existence theorem, not a finite precision, fixed-ray, or scalar-search completeness guarantee.

**Construct an integer interior dual.** For each directed edge choose a directed return path and add the resulting cycle's unit flow. Summing over all edges yields an integer circulation $f$ with $f_e>0$ on every observed edge. Set

$$W^0_{ij}=-f_{ij}\quad((i,j)\in E),\qquad W^0_{ii}=\sum_j f_{ij},$$

with zero missing offdiagonals. Flow balance gives zero row and column sums. Its symmetric part is the undirected weighted Laplacian with positive conductance $(f_{ij}+f_{ji})/2$ on every underlying observed edge. The graph is connected, so

$$\operatorname{sym}W^0\succ0\quad\text{on }\mathbf1^\perp.$$

**Create slack in the PSD constraint.** Let $W$ be the strict real separator supplied by C4. For sufficiently small $\epsilon>0$, $W^\epsilon=W+\epsilon W^0$ remains a strict separator, since the finite compact-region support function is continuous. Meanwhile $\operatorname{sym}W^\epsilon$ is positive definite on $\mathbf1^\perp$.

**Approximate while preserving exact linear constraints.** The space of matrices supported on $E$ and the diagonal with zero row and column sums is the kernel of an integer linear constraint system. It therefore has a rational basis, and rational matrices are dense in it. Choose a rational approximation to $W^\epsilon$ within this space. Sufficient proximity preserves the positive restricted eigenvalue margin and the strict support-function margin. The approximating matrix is an exact centered supported rational dual and still certifies rejection. □

For rational interval endpoints and rational $H$, checking the final support value then uses rational arithmetic alone. The theorem supplies no universal denominator bound or guaranteed running time for finding the approximation. In particular, R002's prescribed witness rays, one-dimensional scaling search, and fixed arithmetic precision remain incomplete search procedures.

### Count-score corollary with strict conjugate-domain slack

The same density argument applies to a supported real Poisson/Fenchel witness with strict domain inequalities $N_e+W_e>0$ on every observed edge and a certified objective strictly above the target threshold. The conjugate objective is continuous in this open domain, so sufficiently small interior perturbation and balanced rational approximation preserve both inequalities. At an attained smooth primal optimum, the companion count theorem constructs $W_e=T_e\exp(L_e^*)-N_e$, which has the required strict domain. The statement does not apply automatically to an arbitrary witness on a conjugate-domain boundary; in particular a zero-count negative perturbation can make the conjugate infinite.

## Exact computation and reproducibility

Run `python closure_certificate_checks.py`. It writes `closure_results.json`.

The code supplies an exact lower-only feasibility function, a negative-cycle matrix witness, strong-connectivity checks, shortest-path potential/distance/log bounds, and rational Gram-trace bounds. Its deterministic example verifies all bounds against a known two-dimensional geometry with nonconstant $H$ and potentials. It also verifies the exact edge-functional-to-matrix extension and the nonstrong nonclosed limiting sequence.

The finite-box example reconstructs the rank-two cycle multiplier from offdiagonal edge coefficients and flow balance, verifies its centered PSD property, and obtains support upper value $-1/3$ for a box of half-width $1/10$. The numerical magnitude is a certificate for that explicit case, not a general performance rate.

## Priority and scope

The argument uses classical difference constraints, compactness, convex separation, PSD duality, and Euclidean distance geometry. R002's primary reference [Liu and Pataki, *Exact duals and short certificates of infeasibility and weak infeasibility in conic linear programming*](https://arxiv.org/abs/1507.00290) explains why closedness and ordinary separation must be handled carefully in conic problems. The graph-specific finite bounds and the full support/diagonal extension are proved directly here. No claim of previously unknown global mathematics, physical information preservation, or subjective identity continuity is made.
