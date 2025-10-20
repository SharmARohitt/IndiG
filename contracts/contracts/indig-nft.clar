;; IndiG NFT Contract - SIP-009 Implementation with GeoNFT Metadata
;; Implements cultural provenance tracking and royalty automation

;; Traits
(impl-trait 'SP2PABAF9FTAJYNFZH93XENAJ8FVY99RRM50D2JG9.nft-trait.nft-trait)

;; Constants
(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-not-token-owner (err u101))
(define-constant err-token-exists (err u102))
(define-constant err-token-not-found (err u103))
(define-constant err-invalid-metadata (err u104))
(define-constant err-transfer-failed (err u105))

;; Data Variables
(define-data-var last-token-id uint u0)
(define-data-var platform-fee-percentage uint u5) ;; 5% platform fee

;; Data Maps
(define-map token-owners uint principal)
(define-map token-metadata uint {
    artist: principal,
    uri: (string-ascii 256),
    tribe: (string-ascii 64),
    region: (string-ascii 64),
    latitude: (string-ascii 32),
    longitude: (string-ascii 32),
    creation-timestamp: uint,
    cultural-story-hash: (buff 32)
})

(define-map token-royalties uint {
    artist-percentage: uint,
    dao-percentage: uint,
    conservation-percentage: uint
})

(define-map artist-profiles principal {
    name: (string-utf8 128),
    tribe: (string-ascii 64),
    wallet: principal,
    total-minted: uint,
    verified: bool
})

(define-map token-sale-price uint uint)

;; SIP-009 Functions

(define-read-only (get-last-token-id)
    (ok (var-get last-token-id))
)

(define-read-only (get-token-uri (token-id uint))
    (ok (some (get uri (unwrap! (map-get? token-metadata token-id) (err err-token-not-found)))))
)

(define-read-only (get-owner (token-id uint))
    (ok (map-get? token-owners token-id))
)

(define-public (transfer (token-id uint) (sender principal) (recipient principal))
    (begin
        (asserts! (is-eq sender tx-sender) err-not-token-owner)
        (asserts! (is-eq sender (unwrap! (map-get? token-owners token-id) err-token-not-found)) err-not-token-owner)
        
        ;; Execute royalty payment if sale price exists
        (match (map-get? token-sale-price token-id)
            sale-price (try! (execute-royalty-split token-id sale-price sender))
            true
        )
        
        ;; Transfer ownership
        (map-set token-owners token-id recipient)
        
        ;; Clear sale price
        (map-delete token-sale-price token-id)
        
        (print {
            event: "transfer",
            token-id: token-id,
            sender: sender,
            recipient: recipient
        })
        
        (ok true)
    )
)

;; Custom Functions

(define-public (mint-artwork 
    (uri (string-ascii 256))
    (tribe (string-ascii 64))
    (region (string-ascii 64))
    (latitude (string-ascii 32))
    (longitude (string-ascii 32))
    (cultural-story-hash (buff 32))
)
    (let
        (
            (token-id (+ (var-get last-token-id) u1))
            (artist tx-sender)
        )
        
        ;; Validate inputs
        (asserts! (> (len uri) u0) err-invalid-metadata)
        (asserts! (> (len tribe) u0) err-invalid-metadata)
        
        ;; Set token metadata
        (map-set token-metadata token-id {
            artist: artist,
            uri: uri,
            tribe: tribe,
            region: region,
            latitude: latitude,
            longitude: longitude,
            creation-timestamp: block-height,
            cultural-story-hash: cultural-story-hash
        })
        
        ;; Set default royalty split: 90% artist, 5% DAO, 5% conservation
        (map-set token-royalties token-id {
            artist-percentage: u90,
            dao-percentage: u5,
            conservation-percentage: u5
        })
        
        ;; Set initial owner
        (map-set token-owners token-id artist)
        
        ;; Update artist profile
        (match (map-get? artist-profiles artist)
            existing-profile (map-set artist-profiles artist (merge existing-profile {
                total-minted: (+ (get total-minted existing-profile) u1)
            }))
            (map-set artist-profiles artist {
                name: u"",
                tribe: tribe,
                wallet: artist,
                total-minted: u1,
                verified: false
            })
        )
        
        ;; Increment token ID
        (var-set last-token-id token-id)
        
        (print {
            event: "mint",
            token-id: token-id,
            artist: artist,
            tribe: tribe,
            region: region
        })
        
        (ok token-id)
    )
)

(define-public (list-for-sale (token-id uint) (price uint))
    (begin
        (asserts! (is-eq tx-sender (unwrap! (map-get? token-owners token-id) err-token-not-found)) err-not-token-owner)
        (asserts! (> price u0) (err u106))
        
        (map-set token-sale-price token-id price)
        
        (print {
            event: "listed",
            token-id: token-id,
            price: price,
            seller: tx-sender
        })
        
        (ok true)
    )
)

(define-public (purchase-artwork (token-id uint))
    (let
        (
            (owner (unwrap! (map-get? token-owners token-id) err-token-not-found))
            (price (unwrap! (map-get? token-sale-price token-id) (err u107)))
            (buyer tx-sender)
        )
        
        (asserts! (not (is-eq buyer owner)) (err u108))
        
        ;; Transfer payment to seller (royalty split happens in transfer function)
        (try! (stx-transfer? price buyer owner))
        
        ;; Transfer NFT
        (try! (transfer token-id owner buyer))
        
        (print {
            event: "purchase",
            token-id: token-id,
            price: price,
            buyer: buyer,
            seller: owner
        })
        
        (ok true)
    )
)

(define-private (execute-royalty-split (token-id uint) (sale-price uint) (seller principal))
    (let
        (
            (metadata (unwrap! (map-get? token-metadata token-id) err-token-not-found))
            (royalties (unwrap! (map-get? token-royalties token-id) err-token-not-found))
            (artist (get artist metadata))
            (artist-amount (/ (* sale-price (get artist-percentage royalties)) u100))
            (dao-amount (/ (* sale-price (get dao-percentage royalties)) u100))
            (conservation-amount (/ (* sale-price (get conservation-percentage royalties)) u100))
        )
        
        ;; Only execute royalty split on secondary sales (when seller != artist)
        (if (not (is-eq seller artist))
            (begin
                ;; Pay artist royalty
                (try! (stx-transfer? artist-amount seller artist))
                
                ;; Pay DAO (using contract owner as DAO treasury for now)
                (try! (stx-transfer? dao-amount seller contract-owner))
                
                ;; Pay conservation fund (using contract owner as conservation vault for now)
                (try! (stx-transfer? conservation-amount seller contract-owner))
                
                (print {
                    event: "royalty-split",
                    token-id: token-id,
                    artist-amount: artist-amount,
                    dao-amount: dao-amount,
                    conservation-amount: conservation-amount
                })
            )
            true
        )
        
        (ok true)
    )
)

;; Read-only functions

(define-read-only (get-token-metadata (token-id uint))
    (ok (map-get? token-metadata token-id))
)

(define-read-only (get-token-royalties (token-id uint))
    (ok (map-get? token-royalties token-id))
)

(define-read-only (get-artist-profile (artist principal))
    (ok (map-get? artist-profiles artist))
)

(define-read-only (get-sale-price (token-id uint))
    (ok (map-get? token-sale-price token-id))
)

(define-read-only (get-artist (token-id uint))
    (ok (get artist (unwrap! (map-get? token-metadata token-id) err-token-not-found)))
)

;; Admin functions

(define-public (update-artist-verification (artist principal) (verified bool))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        
        (match (map-get? artist-profiles artist)
            existing-profile (begin
                (map-set artist-profiles artist (merge existing-profile { verified: verified }))
                (ok true)
            )
            (err u109)
        )
    )
)

(define-public (update-platform-fee (new-fee uint))
    (begin
        (asserts! (is-eq tx-sender contract-owner) err-owner-only)
        (asserts! (<= new-fee u10) (err u110)) ;; Max 10% fee
        (var-set platform-fee-percentage new-fee)
        (ok true)
    )
)
