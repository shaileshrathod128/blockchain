import { expect } from "chai";
import { ethers } from "hardhat";

describe("Marketplace", () => {
  it("lists and buys an NFT", async () => {
    const [owner, buyer] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("SimpleERC721");
    const nft = await NFT.deploy(
      "DemoNFT",
      "DNFT",
      "ipfs://base/{id}.json",
      owner.address
    );
    await nft.deployed();

    const M = await ethers.getContractFactory("Marketplace");
    const market = await M.deploy(owner.address, 250, owner.address);
    await market.deployed();

    // Mint to owner and approve
    await (await nft.mint(owner.address)).wait();
    const tokenId = await nft.nextId();
    await (await nft.setApprovalForAll(market.address, true)).wait();

    // List
    const price = ethers.utils.parseEther("1");
    await (await market.list(nft.address, tokenId, price)).wait();

    // Buy from buyer
    await expect(
      market.connect(buyer).buy(nft.address, tokenId, price, { value: price })
    ).to.emit(market, "Purchased");

    // ownership transferred
    expect(await nft.ownerOf(tokenId)).to.equal(buyer.address);
  });
});
