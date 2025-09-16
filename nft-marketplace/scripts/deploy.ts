import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const NFT = await ethers.getContractFactory("SimpleERC721");
  const base = "ipfs://QmDemo/{id}.json";
  const nft = await NFT.deploy("DemoNFT", "DNFT", base, deployer.address);
  await nft.deployed();

  const M = await ethers.getContractFactory("Marketplace");
  const market = await M.deploy(deployer.address, 250, deployer.address); // 2.5% fee
  await market.deployed();

  // mint a couple to the deployer for demo
  await (await nft.mint(deployer.address)).wait();
  await (await nft.mint(deployer.address)).wait();

  console.log("NFT:", nft.address);
  console.log("Marketplace:", market.address);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
