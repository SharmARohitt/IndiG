import { Clarinet, Tx, Chain, Account, types } from 'https://deno.land/x/clarinet@v1.0.0/index.ts';
import { assertEquals } from 'https://deno.land/std@0.90.0/testing/asserts.ts';

Clarinet.test({
    name: "Ensure that NFT can be minted",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const deployer = accounts.get('deployer')!;
        const artist = accounts.get('wallet_1')!;
        
        let block = chain.mineBlock([
            Tx.contractCall(
                'indig-nft',
                'mint-artwork',
                [
                    types.ascii("ipfs://QmTest123"),
                    types.ascii("Yanomami"),
                    types.ascii("Amazon"),
                    types.ascii("-2.5000"),
                    types.ascii("-62.0000"),
                    types.buff(new Uint8Array(32))
                ],
                artist.address
            )
        ]);
        
        assertEquals(block.receipts.length, 1);
        assertEquals(block.height, 2);
        
        block.receipts[0].result.expectOk().expectUint(1);
    },
});

Clarinet.test({
    name: "Ensure that token metadata is stored correctly",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const artist = accounts.get('wallet_1')!;
        
        let block = chain.mineBlock([
            Tx.contractCall(
                'indig-nft',
                'mint-artwork',
                [
                    types.ascii("ipfs://QmTest123"),
                    types.ascii("Yanomami"),
                    types.ascii("Amazon"),
                    types.ascii("-2.5000"),
                    types.ascii("-62.0000"),
                    types.buff(new Uint8Array(32))
                ],
                artist.address
            )
        ]);
        
        let metadata = chain.callReadOnlyFn(
            'indig-nft',
            'get-token-metadata',
            [types.uint(1)],
            artist.address
        );
        
        metadata.result.expectOk().expectSome();
    },
});

Clarinet.test({
    name: "Ensure that NFT can be listed for sale",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const artist = accounts.get('wallet_1')!;
        
        let block = chain.mineBlock([
            Tx.contractCall(
                'indig-nft',
                'mint-artwork',
                [
                    types.ascii("ipfs://QmTest123"),
                    types.ascii("Yanomami"),
                    types.ascii("Amazon"),
                    types.ascii("-2.5000"),
                    types.ascii("-62.0000"),
                    types.buff(new Uint8Array(32))
                ],
                artist.address
            ),
            Tx.contractCall(
                'indig-nft',
                'list-for-sale',
                [
                    types.uint(1),
                    types.uint(2500000) // 2.5 STX in microSTX
                ],
                artist.address
            )
        ]);
        
        assertEquals(block.receipts.length, 2);
        block.receipts[1].result.expectOk().expectBool(true);
    },
});

Clarinet.test({
    name: "Ensure that NFT can be purchased",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const artist = accounts.get('wallet_1')!;
        const buyer = accounts.get('wallet_2')!;
        
        let block = chain.mineBlock([
            Tx.contractCall(
                'indig-nft',
                'mint-artwork',
                [
                    types.ascii("ipfs://QmTest123"),
                    types.ascii("Yanomami"),
                    types.ascii("Amazon"),
                    types.ascii("-2.5000"),
                    types.ascii("-62.0000"),
                    types.buff(new Uint8Array(32))
                ],
                artist.address
            ),
            Tx.contractCall(
                'indig-nft',
                'list-for-sale',
                [
                    types.uint(1),
                    types.uint(2500000)
                ],
                artist.address
            ),
            Tx.contractCall(
                'indig-nft',
                'purchase-artwork',
                [types.uint(1)],
                buyer.address
            )
        ]);
        
        assertEquals(block.receipts.length, 3);
        block.receipts[2].result.expectOk().expectBool(true);
        
        // Verify ownership changed
        let owner = chain.callReadOnlyFn(
            'indig-nft',
            'get-owner',
            [types.uint(1)],
            buyer.address
        );
        
        owner.result.expectOk().expectSome().expectPrincipal(buyer.address);
    },
});

Clarinet.test({
    name: "Ensure that only owner can list NFT for sale",
    async fn(chain: Chain, accounts: Map<string, Account>) {
        const artist = accounts.get('wallet_1')!;
        const nonOwner = accounts.get('wallet_2')!;
        
        let block = chain.mineBlock([
            Tx.contractCall(
                'indig-nft',
                'mint-artwork',
                [
                    types.ascii("ipfs://QmTest123"),
                    types.ascii("Yanomami"),
                    types.ascii("Amazon"),
                    types.ascii("-2.5000"),
                    types.ascii("-62.0000"),
                    types.buff(new Uint8Array(32))
                ],
                artist.address
            ),
            Tx.contractCall(
                'indig-nft',
                'list-for-sale',
                [
                    types.uint(1),
                    types.uint(2500000)
                ],
                nonOwner.address
            )
        ]);
        
        assertEquals(block.receipts.length, 2);
        block.receipts[1].result.expectErr().expectUint(101); // err-not-token-owner
    },
});
