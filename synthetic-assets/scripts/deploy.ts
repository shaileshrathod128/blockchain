import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  const Synth = await ethers.getContractFactory("SyntheticAsset");
  const synth = await Synth.deploy(deployer.address);
  await synth.deployed();
  console.log("SyntheticAsset deployed at:", synth.address);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
