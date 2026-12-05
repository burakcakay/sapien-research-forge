/-
NX-01/G0 SOURCE-LEVEL THEOREM DRAFT. NOT COMPILED.
The semantic CNF schema uses Prop-valued X/Y/Z, not a verified DIMACS parser.
Source grouping only; target grouping is its opposite-relation/complement dual.
Empty G is allowed (group is defined only for negative pins).
No claim of kernel verification, compiler validation or historical OMEGA-006 identity.
-/
import Std
namespace NexusEndpoint
universe u v w
variable {I : Type u} {K : Type v} {G : Type w}

def Source (P N : I → I → Prop) (K : Type v) : Prop :=
  ∃ f : I → K, ∃ R : K → K → Prop,
    (∀ a, R a a) ∧
    (∀ a b c, R a b → R b c → R a c) ∧
    (∀ i j, P i j → R (f i) (f j)) ∧
    (∀ i j, N i j → ¬ R (f i) (f j))

def Cuts (P N : I → I → Prop) (K : Type v)
    (key : G → I) (group : ∀ i j, N i j → G) : Prop :=
  ∃ X : I → K → Prop, ∃ Y : I → G → Prop, ∃ Z : K → G → Prop,
    (∀ i, ∃ a, X i a) ∧
    (∀ i a t, X i a → (Y i t ↔ Z a t)) ∧
    (∀ i j t, P i j → Y i t → Y j t) ∧
    (∀ t, Y (key t) t) ∧
    (∀ i j (h : N i j), ¬ Y j (group i j h))

theorem source_iff_cuts (P N : I → I → Prop)
    (key : G → I) (group : ∀ i j, N i j → G)
    (hkey : ∀ i j (h : N i j), key (group i j h) = i) :
    Source P N K ↔ Cuts P N K key group := by
  classical
  constructor
  · rintro ⟨f, R, hr, ht, hp, hn⟩
    refine ⟨(fun i a => a = f i),
      (fun i t => R (f (key t)) (f i)),
      (fun a t => R (f (key t)) a), ?_, ?_, ?_, ?_, ?_⟩
    · intro i
      exact ⟨f i, rfl⟩
    · intro i a t ha
      subst a
      exact Iff.rfl
    · intro i j t h hij
      exact ht _ _ _ hij (hp i j h)
    · intro t
      exact hr _
    · intro i j h
      change ¬ R (f (key (group i j h))) (f j)
      rw [hkey i j h]
      exact hn i j h
  · rintro ⟨X, Y, Z, hx, hb, hp, hu, hn⟩
    let f : I → K := fun i => Classical.choose (hx i)
    have hf : ∀ i, X i (f i) := fun i => Classical.choose_spec (hx i)
    refine ⟨f, (fun a b => ∀ t, Z a t → Z b t), ?_, ?_, ?_, ?_⟩
    · intro a t h
      exact h
    · intro a b c hab hbc t ha
      exact hbc t (hab t ha)
    · intro i j h t hz
      exact (hb j (f j) t (hf j)).mp
        (hp i j t h ((hb i (f i) t (hf i)).mpr hz))
    · intro i j h hab
      let t := group i j h
      have hy : Y i t := by
        have hh := hu t
        change Y (key (group i j h)) (group i j h) at hh
        rw [hkey i j h] at hh
        exact hh
      have hz : Z (f i) t := (hb i (f i) t (hf i)).mp hy
      exact hn i j h ((hb j (f j) t (hf j)).mpr (hab t hz))
end NexusEndpoint
