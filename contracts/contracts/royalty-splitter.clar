;; Royalty Splitter Contract
;; Handles automated royalty distribution for NFT sales
;; 90% Artist | 5% DAO Treasury | 5% Conservation Vault

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u200))
(define-constant err-invalid-split (err u201))
(define-constant err-payment-failed (err u202))
(define-constant err-invalid-amount (err u203))

;; Data Variables
(define-data-var dao-treasury principal tx-sender)
(define-data-var conservation-vault principal tx-sender)
(define-data-var total-royalties-paid uint u0)

;; Data Maps
(define-map artist-earnings principal uint)
(define-map dao-earnings uint uint) ;; block-height => amount
(define-map conservation-earnings uint uint) ;; block-height => amount

;; Split Configuration
(define-map royalty-config 
    { token-contract: principal }
    {
        artist-percentage: uint,
        dao-percentage: uint,
        conservation-percentage: uint,
        enabled: bool
    }
)

;; Initialize default configuration
(map-set royalty-config 
    { token-contract: contract-owner }
    {
        artist-percentage: u90,
        dao-percentage: u5,
        conservation-percentage: u5,
        enabled: true
    }
)

;; Main royalty split function
(define-public (split-royalty 
    (artist principal)
    (sale-amount uint)
    (token-contract principal)
)
    (let
        (
            (config (unwrap! (map-get? royalty-config { token-contract: token-contract }) err-invalid-split))
            (artist-amount (/ (* sale-amount (get artist-percentage config)) u100))
            (dao-amount (/ (* sale-amount (get dao-percentage config)) u100))
            (conservation-amount (/ (* sale-amount (get conservation-percentage config)) u100))
            (total-split (+ artist-amount (+ dao-amount conservation-amount)))
        )
        
        ;; Validate configuration is enabled
        (asserts! (get enabled config) (err u204))
        
        ;; Validate amounts
        (asserts! (> sale-amount u0) err-invalid-amount)
        (asserts! (<= total-split sale-amount) err-invalid-split)
        
        ;; Execute payments atomically
        (try! (stx-transfer? artist-amount tx-sender artist))
        (try! (stx-transfer? dao-amount tx-sender (var-get dao-treasury)))
        (try! (stx-transfer? conservation-amount tx-sender (var-get conservation-vault)))
        
        ;; Update earnings tracking
        (map-set artist-earnings artist 
            (+ (default-to u0 (map-get? artist-earnings artist)) artist-amount)
        )
        
        (map-set dao-earnings block-height 
            (+ (default-to u0 (map-get? dao-earnings block-height)) dao-amount)
        )
        
        (map-set conservation-earnings block-height 
            (+ (default-to u0 (map-get? conservation-earnings block-height)) conservation-amount)
        )
        
        ;; Update total royalties paid
        (var-set total-royalties-paid (+ (var-get total-royalties-paid) total-split))
        
        (print {
            event: "royalty-split",
            artist: artist,
            sale-amount: sale-amount,
            artist-amount: artist-amount,
            dao-amount: dao-amount,
            conservation-amount: conservation-amount,
            block-height: block-height
        })
        
        (ok {
            artist-amount: artist-amount,
            dao-amount: dao-amount,
            conservation-amount: conservation-amount
        })
    )
)

;; Batch royalty split for multiple artists
(define-public (split-royalty-batch 
    (splits (list 10 { artist: principal, amount: uint }))
    (token-contract principal)
)
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        
        (ok (map process-split-item splits))
    )
)

(define-private (process-split-item (split { artist: principal, amount: uint }))
    (match (split-royalty (get artist split) (get amount split) contract-owner)
        success true
        error false
    )
)

;; Read-only functions

(define-read-only (get-artist-earnings (artist principal))
    (ok (default-to u0 (map-get? artist-earnings artist)))
)

(define-read-only (get-dao-earnings-at-height (height uint))
    (ok (default-to u0 (map-get? dao-earnings height)))
)

(define-read-only (get-conservation-earnings-at-height (height uint))
    (ok (default-to u0 (map-get? conservation-earnings height)))
)

(define-read-only (get-total-royalties-paid)
    (ok (var-get total-royalties-paid))
)

(define-read-only (get-royalty-config (token-contract principal))
    (ok (map-get? royalty-config { token-contract: token-contract }))
)

(define-read-only (get-dao-treasury)
    (ok (var-get dao-treasury))
)

(define-read-only (get-conservation-vault)
    (ok (var-get conservation-vault))
)

(define-read-only (calculate-split (sale-amount uint) (token-contract principal))
    (let
        (
            (config (unwrap! (map-get? royalty-config { token-contract: token-contract }) err-invalid-split))
            (artist-amount (/ (* sale-amount (get artist-percentage config)) u100))
            (dao-amount (/ (* sale-amount (get dao-percentage config)) u100))
            (conservation-amount (/ (* sale-amount (get conservation-percentage config)) u100))
        )
        
        (ok {
            artist-amount: artist-amount,
            dao-amount: dao-amount,
            conservation-amount: conservation-amount,
            total: (+ artist-amount (+ dao-amount conservation-amount))
        })
    )
)

;; Admin functions

(define-public (set-dao-treasury (new-treasury principal))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (var-set dao-treasury new-treasury)
        
        (print {
            event: "dao-treasury-updated",
            new-treasury: new-treasury
        })
        
        (ok true)
    )
)

(define-public (set-conservation-vault (new-vault principal))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (var-set conservation-vault new-vault)
        
        (print {
            event: "conservation-vault-updated",
            new-vault: new-vault
        })
        
        (ok true)
    )
)

(define-public (update-royalty-config 
    (token-contract principal)
    (artist-pct uint)
    (dao-pct uint)
    (conservation-pct uint)
    (enabled bool)
)
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (asserts! (is-eq (+ artist-pct (+ dao-pct conservation-pct)) u100) err-invalid-split)
        
        (map-set royalty-config 
            { token-contract: token-contract }
            {
                artist-percentage: artist-pct,
                dao-percentage: dao-pct,
                conservation-percentage: conservation-pct,
                enabled: enabled
            }
        )
        
        (print {
            event: "royalty-config-updated",
            token-contract: token-contract,
            artist-pct: artist-pct,
            dao-pct: dao-pct,
            conservation-pct: conservation-pct
        })
        
        (ok true)
    )
)

;; Emergency functions

(define-public (toggle-royalty-config (token-contract principal) (enabled bool))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        
        (match (map-get? royalty-config { token-contract: token-contract })
            existing-config (begin
                (map-set royalty-config 
                    { token-contract: token-contract }
                    (merge existing-config { enabled: enabled })
                )
                (ok true)
            )
            (err u205)
        )
    )
)

(define-public (withdraw-dao-treasury (amount uint) (recipient principal))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (asserts! (is-eq tx-sender (var-get dao-treasury)) err-owner-only)
        
        (try! (stx-transfer? amount (var-get dao-treasury) recipient))
        
        (print {
            event: "dao-withdrawal",
            amount: amount,
            recipient: recipient
        })
        
        (ok true)
    )
)
