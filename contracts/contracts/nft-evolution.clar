;; NFT Evolution Contract
;; Enables dynamic NFT metadata updates based on engagement metrics
;; NFTs evolve visually as they gain community interaction

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u400))
(define-constant err-not-authorized (err u401))
(define-constant err-token-not-found (err u402))
(define-constant err-invalid-threshold (err u403))
(define-constant err-already-evolved (err u404))

;; Evolution Thresholds
(define-constant bronze-threshold u100)
(define-constant silver-threshold u500)
(define-constant gold-threshold u1000)
(define-constant platinum-threshold u5000)

;; Data Variables
(define-data-var nft-contract principal contract-owner)

;; Data Maps
(define-map token-engagement uint {
    views: uint,
    likes: uint,
    shares: uint,
    comments: uint,
    total-engagement: uint
})

(define-map token-evolution uint {
    level: uint, ;; 0=base, 1=bronze, 2=silver, 3=gold, 4=platinum
    evolved-uri: (optional (string-ascii 256)),
    evolution-timestamp: uint,
    evolution-count: uint
})

(define-map evolution-triggers uint {
    threshold: uint,
    new-uri-pattern: (string-ascii 128),
    visual-enhancement: (string-ascii 64)
})

;; Initialize evolution triggers
(map-set evolution-triggers u1 {
    threshold: bronze-threshold,
    new-uri-pattern: "ipfs://bronze-{token-id}",
    visual-enhancement: "bronze-border"
})

(map-set evolution-triggers u2 {
    threshold: silver-threshold,
    new-uri-pattern: "ipfs://silver-{token-id}",
    visual-enhancement: "silver-glow"
})

(map-set evolution-triggers u3 {
    threshold: gold-threshold,
    new-uri-pattern: "ipfs://gold-{token-id}",
    visual-enhancement: "gold-animation"
})

(map-set evolution-triggers u4 {
    threshold: platinum-threshold,
    new-uri-pattern: "ipfs://platinum-{token-id}",
    visual-enhancement: "platinum-particles"
})

;; Engagement Tracking Functions

(define-public (record-view (token-id uint))
    (let
        (
            (current-engagement (default-to 
                { views: u0, likes: u0, shares: u0, comments: u0, total-engagement: u0 }
                (map-get? token-engagement token-id)
            ))
        )
        
        (map-set token-engagement token-id {
            views: (+ (get views current-engagement) u1),
            likes: (get likes current-engagement),
            shares: (get shares current-engagement),
            comments: (get comments current-engagement),
            total-engagement: (+ (get total-engagement current-engagement) u1)
        })
        
        ;; Check for evolution trigger
        (try! (check-evolution-trigger token-id))
        
        (ok true)
    )
)

(define-public (record-like (token-id uint))
    (let
        (
            (current-engagement (default-to 
                { views: u0, likes: u0, shares: u0, comments: u0, total-engagement: u0 }
                (map-get? token-engagement token-id)
            ))
        )
        
        (map-set token-engagement token-id {
            views: (get views current-engagement),
            likes: (+ (get likes current-engagement) u1),
            shares: (get shares current-engagement),
            comments: (get comments current-engagement),
            total-engagement: (+ (get total-engagement current-engagement) u5) ;; Likes worth 5 points
        })
        
        ;; Check for evolution trigger
        (try! (check-evolution-trigger token-id))
        
        (print {
            event: "like-recorded",
            token-id: token-id,
            total-engagement: (get total-engagement current-engagement)
        })
        
        (ok true)
    )
)

(define-public (record-share (token-id uint))
    (let
        (
            (current-engagement (default-to 
                { views: u0, likes: u0, shares: u0, comments: u0, total-engagement: u0 }
                (map-get? token-engagement token-id)
            ))
        )
        
        (map-set token-engagement token-id {
            views: (get views current-engagement),
            likes: (get likes current-engagement),
            shares: (+ (get shares current-engagement) u1),
            comments: (get comments current-engagement),
            total-engagement: (+ (get total-engagement current-engagement) u10) ;; Shares worth 10 points
        })
        
        ;; Check for evolution trigger
        (try! (check-evolution-trigger token-id))
        
        (ok true)
    )
)

(define-public (record-comment (token-id uint))
    (let
        (
            (current-engagement (default-to 
                { views: u0, likes: u0, shares: u0, comments: u0, total-engagement: u0 }
                (map-get? token-engagement token-id)
            ))
        )
        
        (map-set token-engagement token-id {
            views: (get views current-engagement),
            likes: (get likes current-engagement),
            shares: (get shares current-engagement),
            comments: (+ (get comments current-engagement) u1),
            total-engagement: (+ (get total-engagement current-engagement) u15) ;; Comments worth 15 points
        })
        
        ;; Check for evolution trigger
        (try! (check-evolution-trigger token-id))
        
        (ok true)
    )
)

;; Evolution Logic

(define-private (check-evolution-trigger (token-id uint))
    (let
        (
            (engagement (unwrap! (map-get? token-engagement token-id) err-token-not-found))
            (current-evolution (default-to 
                { level: u0, evolved-uri: none, evolution-timestamp: u0, evolution-count: u0 }
                (map-get? token-evolution token-id)
            ))
            (total-points (get total-engagement engagement))
            (current-level (get level current-evolution))
        )
        
        ;; Check each evolution level
        (if (and (>= total-points platinum-threshold) (< current-level u4))
            (try! (evolve-nft token-id u4))
            (if (and (>= total-points gold-threshold) (< current-level u3))
                (try! (evolve-nft token-id u3))
                (if (and (>= total-points silver-threshold) (< current-level u2))
                    (try! (evolve-nft token-id u2))
                    (if (and (>= total-points bronze-threshold) (< current-level u1))
                        (try! (evolve-nft token-id u1))
                        (ok false)
                    )
                )
            )
        )
    )
)

(define-private (evolve-nft (token-id uint) (new-level uint))
    (let
        (
            (current-evolution (default-to 
                { level: u0, evolved-uri: none, evolution-timestamp: u0, evolution-count: u0 }
                (map-get? token-evolution token-id)
            ))
            (trigger (unwrap! (map-get? evolution-triggers new-level) err-invalid-threshold))
        )
        
        ;; Update evolution state
        (map-set token-evolution token-id {
            level: new-level,
            evolved-uri: (some (get new-uri-pattern trigger)),
            evolution-timestamp: block-height,
            evolution-count: (+ (get evolution-count current-evolution) u1)
        })
        
        (print {
            event: "nft-evolved",
            token-id: token-id,
            new-level: new-level,
            visual-enhancement: (get visual-enhancement trigger),
            block-height: block-height
        })
        
        (ok true)
    )
)

;; Manual Evolution (Admin Override)

(define-public (force-evolve (token-id uint) (new-level uint) (new-uri (string-ascii 256)))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (asserts! (<= new-level u4) err-invalid-threshold)
        
        (map-set token-evolution token-id {
            level: new-level,
            evolved-uri: (some new-uri),
            evolution-timestamp: block-height,
            evolution-count: u1
        })
        
        (print {
            event: "forced-evolution",
            token-id: token-id,
            new-level: new-level
        })
        
        (ok true)
    )
)

;; Read-only Functions

(define-read-only (get-token-engagement (token-id uint))
    (ok (map-get? token-engagement token-id))
)

(define-read-only (get-token-evolution (token-id uint))
    (ok (map-get? token-evolution token-id))
)

(define-read-only (get-evolution-trigger (level uint))
    (ok (map-get? evolution-triggers level))
)

(define-read-only (get-current-level (token-id uint))
    (ok (get level (default-to 
        { level: u0, evolved-uri: none, evolution-timestamp: u0, evolution-count: u0 }
        (map-get? token-evolution token-id)
    )))
)

(define-read-only (get-evolved-uri (token-id uint))
    (ok (get evolved-uri (default-to 
        { level: u0, evolved-uri: none, evolution-timestamp: u0, evolution-count: u0 }
        (map-get? token-evolution token-id)
    )))
)

(define-read-only (calculate-next-evolution (token-id uint))
    (let
        (
            (engagement (unwrap! (map-get? token-engagement token-id) err-token-not-found))
            (current-evolution (default-to 
                { level: u0, evolved-uri: none, evolution-timestamp: u0, evolution-count: u0 }
                (map-get? token-evolution token-id)
            ))
            (total-points (get total-engagement engagement))
            (current-level (get level current-evolution))
        )
        
        (ok {
            current-level: current-level,
            current-points: total-points,
            next-level: (+ current-level u1),
            points-needed: (if (is-eq current-level u0)
                bronze-threshold
                (if (is-eq current-level u1)
                    silver-threshold
                    (if (is-eq current-level u2)
                        gold-threshold
                        (if (is-eq current-level u3)
                            platinum-threshold
                            u0
                        )
                    )
                )
            ),
            can-evolve: (or
                (and (is-eq current-level u0) (>= total-points bronze-threshold))
                (and (is-eq current-level u1) (>= total-points silver-threshold))
                (and (is-eq current-level u2) (>= total-points gold-threshold))
                (and (is-eq current-level u3) (>= total-points platinum-threshold))
            )
        })
    )
)

;; Batch Operations

(define-public (record-batch-engagement 
    (token-id uint)
    (views uint)
    (likes uint)
    (shares uint)
    (comments uint)
)
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        
        (let
            (
                (current-engagement (default-to 
                    { views: u0, likes: u0, shares: u0, comments: u0, total-engagement: u0 }
                    (map-get? token-engagement token-id)
                ))
                (new-total (+ 
                    (get total-engagement current-engagement)
                    (+ views (+ (* likes u5) (+ (* shares u10) (* comments u15))))
                ))
            )
            
            (map-set token-engagement token-id {
                views: (+ (get views current-engagement) views),
                likes: (+ (get likes current-engagement) likes),
                shares: (+ (get shares current-engagement) shares),
                comments: (+ (get comments current-engagement) comments),
                total-engagement: new-total
            })
            
            ;; Check for evolution trigger
            (try! (check-evolution-trigger token-id))
            
            (ok true)
        )
    )
)

;; Admin Functions

(define-public (update-evolution-trigger 
    (level uint)
    (threshold uint)
    (uri-pattern (string-ascii 128))
    (visual-enhancement (string-ascii 64))
)
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        
        (map-set evolution-triggers level {
            threshold: threshold,
            new-uri-pattern: uri-pattern,
            visual-enhancement: visual-enhancement
        })
        
        (ok true)
    )
)

(define-public (set-nft-contract (new-contract principal))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (var-set nft-contract new-contract)
        (ok true)
    )
)
