; src/i18n/cases.ts accepts a CMS row when its slug is known and its digest
; matches at least one edition registered for that slug. The digest is an
; opaque token computed from a stable JSON row during one translation.
(declare-sort Digest 0)
(declare-const slug-known Bool)
(declare-const candidate-copy Bool)
(declare-const row Digest)
(declare-fun fallback (Digest) Bool)
(declare-fun published (Digest) Bool)
(declare-fun initial (Digest) Bool)
(declare-fun candidate (Digest) Bool)
(declare-datatypes () ((Result unknown stale standard-copy candidate-text)))

(define-fun original ((record Digest)) Result
  (ite (not slug-known) unknown
    (ite (and (not (fallback record)) (not (published record))
              (not (initial record)) (not (candidate record))) stale
      (ite (and candidate-copy (candidate record)) candidate-text standard-copy))))

(define-fun single-read ((record Digest)) Result
  (let ((matches-candidate (candidate record)))
    (ite (not slug-known) unknown
      (ite (or matches-candidate (fallback record) (published record) (initial record))
        (ite (and matches-candidate candidate-copy) candidate-text standard-copy)
        stale))))

(push)
(echo "all edition overlaps and absent candidate translations preserve the result under one digest read")
(assert (distinct (original row) (single-read row)))
; expect unsat
(check-sat)
(pop)

; An object may be returned to the translator again after its fields change.
; Here two distinct digests belong to successive states of the same object.
(declare-const edited Digest)
(push)
(echo "retaining an admitted translation by object identity can leak the earlier decision into an unreviewed edit")
(assert (distinct edited row))
(assert (= (single-read row) candidate-text))
(assert (= (single-read edited) stale))
; expect sat
(check-sat)
(get-value ((single-read row) (single-read edited)))
(pop)
