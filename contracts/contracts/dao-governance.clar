;; DAO Governance Contract
;; Implements SIP-010 fungible token (INDG) and proposal voting system
;; Community governance for cultural initiatives and treasury management

;; Traits
(impl-trait 'SP3FBR2AGK5H9QBDH3EEN6DF8EK8JY7RX8QJ5SVTE.sip-010-trait-ft-standard.sip-010-trait)

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u300))
(define-constant err-not-authorized (err u301))
(define-constant err-proposal-not-found (err u302))
(define-constant err-proposal-expired (err u303))
(define-constant err-already-voted (err u304))
(define-constant err-insufficient-balance (err u305))
(define-constant err-invalid-proposal (err u306))

;; Token Configuration
(define-constant token-name "IndiG Governance Token")
(define-constant token-symbol "INDG")
(define-constant token-decimals u6)
(define-constant token-uri u"https://indig.art/token-metadata.json")

;; Governance Parameters
(define-constant proposal-duration u1440) ;; ~10 days in blocks (assuming 10 min blocks)
(define-constant min-proposal-threshold u1000000) ;; 1 INDG minimum to create proposal
(define-constant quorum-percentage u20) ;; 20% of total supply needed for quorum

;; Data Variables
(define-data-var total-supply uint u0)
(define-data-var proposal-count uint u0)
(define-data-var treasury-balance uint u0)

;; Data Maps
(define-map balances principal uint)
(define-map allowances { owner: principal, spender: principal } uint)

(define-map proposals uint {
    proposer: principal,
    title: (string-utf8 256),
    description: (string-utf8 1024),
    funding-amount: uint,
    recipient: principal,
    start-block: uint,
    end-block: uint,
    yes-votes: uint,
    no-votes: uint,
    executed: bool,
    proposal-type: (string-ascii 32) ;; "funding", "parameter", "cultural-initiative"
})

(define-map votes { proposal-id: uint, voter: principal } {
    vote: bool, ;; true = yes, false = no
    amount: uint
})

(define-map proposal-metadata uint {
    ipfs-hash: (string-ascii 64),
    category: (string-ascii 32),
    tribe-beneficiary: (string-ascii 64)
})

;; SIP-010 Functions

(define-read-only (get-name)
    (ok token-name)
)

(define-read-only (get-symbol)
    (ok token-symbol)
)

(define-read-only (get-decimals)
    (ok token-decimals)
)

(define-read-only (get-balance (account principal))
    (ok (default-to u0 (map-get? balances account)))
)

(define-read-only (get-total-supply)
    (ok (var-get total-supply))
)

(define-read-only (get-token-uri)
    (ok (some token-uri))
)

(define-public (transfer (amount uint) (sender principal) (recipient principal) (memo (optional (buff 34))))
    (begin
        (asserts! (is-eq sender tx-sender) err-not-authorized)
        (asserts! (>= (default-to u0 (map-get? balances sender)) amount) err-insufficient-balance)
        
        ;; Update balances
        (map-set balances sender (- (default-to u0 (map-get? balances sender)) amount))
        (map-set balances recipient (+ (default-to u0 (map-get? balances recipient)) amount))
        
        (print {
            event: "transfer",
            sender: sender,
            recipient: recipient,
            amount: amount,
            memo: memo
        })
        
        (ok true)
    )
)

;; Governance Functions

(define-public (create-proposal 
    (title (string-utf8 256))
    (description (string-utf8 1024))
    (funding-amount uint)
    (recipient principal)
    (proposal-type (string-ascii 32))
    (ipfs-hash (string-ascii 64))
    (category (string-ascii 32))
    (tribe-beneficiary (string-ascii 64))
)
    (let
        (
            (proposer-balance (default-to u0 (map-get? balances tx-sender)))
            (proposal-id (+ (var-get proposal-count) u1))
            (start-block block-height)
            (end-block (+ block-height proposal-duration))
        )
        
        ;; Validate proposer has minimum tokens
        (asserts! (>= proposer-balance min-proposal-threshold) err-insufficient-balance)
        
        ;; Validate funding amount doesn't exceed treasury
        (asserts! (<= funding-amount (var-get treasury-balance)) err-invalid-proposal)
        
        ;; Create proposal
        (map-set proposals proposal-id {
            proposer: tx-sender,
            title: title,
            description: description,
            funding-amount: funding-amount,
            recipient: recipient,
            start-block: start-block,
            end-block: end-block,
            yes-votes: u0,
            no-votes: u0,
            executed: false,
            proposal-type: proposal-type
        })
        
        ;; Store metadata
        (map-set proposal-metadata proposal-id {
            ipfs-hash: ipfs-hash,
            category: category,
            tribe-beneficiary: tribe-beneficiary
        })
        
        ;; Increment proposal count
        (var-set proposal-count proposal-id)
        
        (print {
            event: "proposal-created",
            proposal-id: proposal-id,
            proposer: tx-sender,
            title: title,
            funding-amount: funding-amount
        })
        
        (ok proposal-id)
    )
)

(define-public (vote-on-proposal (proposal-id uint) (vote-yes bool))
    (let
        (
            (proposal (unwrap! (map-get? proposals proposal-id) err-proposal-not-found))
            (voter-balance (default-to u0 (map-get? balances tx-sender)))
            (existing-vote (map-get? votes { proposal-id: proposal-id, voter: tx-sender }))
        )
        
        ;; Validate proposal is active
        (asserts! (>= block-height (get start-block proposal)) err-invalid-proposal)
        (asserts! (<= block-height (get end-block proposal)) err-proposal-expired)
        
        ;; Validate voter hasn't already voted
        (asserts! (is-none existing-vote) err-already-voted)
        
        ;; Validate voter has tokens
        (asserts! (> voter-balance u0) err-insufficient-balance)
        
        ;; Record vote
        (map-set votes 
            { proposal-id: proposal-id, voter: tx-sender }
            { vote: vote-yes, amount: voter-balance }
        )
        
        ;; Update proposal vote counts
        (map-set proposals proposal-id 
            (merge proposal {
                yes-votes: (if vote-yes 
                    (+ (get yes-votes proposal) voter-balance)
                    (get yes-votes proposal)
                ),
                no-votes: (if vote-yes 
                    (get no-votes proposal)
                    (+ (get no-votes proposal) voter-balance)
                )
            })
        )
        
        (print {
            event: "vote-cast",
            proposal-id: proposal-id,
            voter: tx-sender,
            vote: vote-yes,
            voting-power: voter-balance
        })
        
        (ok true)
    )
)

(define-public (execute-proposal (proposal-id uint))
    (let
        (
            (proposal (unwrap! (map-get? proposals proposal-id) err-proposal-not-found))
            (total-votes (+ (get yes-votes proposal) (get no-votes proposal)))
            (quorum-required (/ (* (var-get total-supply) quorum-percentage) u100))
        )
        
        ;; Validate proposal has ended
        (asserts! (> block-height (get end-block proposal)) (err u307))
        
        ;; Validate not already executed
        (asserts! (not (get executed proposal)) (err u308))
        
        ;; Validate quorum reached
        (asserts! (>= total-votes quorum-required) (err u309))
        
        ;; Validate yes votes > no votes
        (asserts! (> (get yes-votes proposal) (get no-votes proposal)) (err u310))
        
        ;; Execute funding transfer
        (if (> (get funding-amount proposal) u0)
            (try! (stx-transfer? 
                (get funding-amount proposal)
                (as-contract tx-sender)
                (get recipient proposal)
            ))
            true
        )
        
        ;; Update treasury balance
        (var-set treasury-balance (- (var-get treasury-balance) (get funding-amount proposal)))
        
        ;; Mark as executed
        (map-set proposals proposal-id (merge proposal { executed: true }))
        
        (print {
            event: "proposal-executed",
            proposal-id: proposal-id,
            funding-amount: (get funding-amount proposal),
            recipient: (get recipient proposal)
        })
        
        (ok true)
    )
)

;; Token Distribution Functions

(define-public (mint-tokens (recipient principal) (amount uint))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        
        (map-set balances recipient (+ (default-to u0 (map-get? balances recipient)) amount))
        (var-set total-supply (+ (var-get total-supply) amount))
        
        (print {
            event: "mint",
            recipient: recipient,
            amount: amount
        })
        
        (ok true)
    )
)

(define-public (reward-engagement (user principal) (engagement-points uint))
    (let
        (
            (reward-amount (/ engagement-points u10)) ;; 1 token per 10 engagement points
        )
        
        (map-set balances user (+ (default-to u0 (map-get? balances user)) reward-amount))
        (var-set total-supply (+ (var-get total-supply) reward-amount))
        
        (print {
            event: "engagement-reward",
            user: user,
            engagement-points: engagement-points,
            reward-amount: reward-amount
        })
        
        (ok reward-amount)
    )
)

;; Treasury Management

(define-public (deposit-to-treasury (amount uint))
    (begin
        (try! (stx-transfer? amount tx-sender (as-contract tx-sender)))
        (var-set treasury-balance (+ (var-get treasury-balance) amount))
        
        (print {
            event: "treasury-deposit",
            depositor: tx-sender,
            amount: amount
        })
        
        (ok true)
    )
)

;; Read-only Functions

(define-read-only (get-proposal (proposal-id uint))
    (ok (map-get? proposals proposal-id))
)

(define-read-only (get-proposal-metadata (proposal-id uint))
    (ok (map-get? proposal-metadata proposal-id))
)

(define-read-only (get-vote (proposal-id uint) (voter principal))
    (ok (map-get? votes { proposal-id: proposal-id, voter: voter }))
)

(define-read-only (get-proposal-count)
    (ok (var-get proposal-count))
)

(define-read-only (get-treasury-balance)
    (ok (var-get treasury-balance))
)

(define-read-only (has-voted (proposal-id uint) (voter principal))
    (ok (is-some (map-get? votes { proposal-id: proposal-id, voter: voter })))
)

(define-read-only (get-proposal-status (proposal-id uint))
    (match (map-get? proposals proposal-id)
        proposal (ok {
            active: (and 
                (>= block-height (get start-block proposal))
                (<= block-height (get end-block proposal))
            ),
            passed: (> (get yes-votes proposal) (get no-votes proposal)),
            executed: (get executed proposal),
            quorum-reached: (>= 
                (+ (get yes-votes proposal) (get no-votes proposal))
                (/ (* (var-get total-supply) quorum-percentage) u100)
            )
        })
        (err err-proposal-not-found)
    )
)
