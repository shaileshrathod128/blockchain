import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const supply = ethers.utils.parseEther("1000000");
  const STK = await (
    await ethers.getContractFactory("MockERC20")
  ).deploy("StakeToken", "STK", supply);
  await STK.deployed();

  const RWD = await (
    await ethers.getContractFactory("MockERC20")
  ).deploy("RewardToken", "RWD", supply);
  await RWD.deployed();

  const Staking = await (
    await ethers.getContractFactory("StakingRewards")
  ).deploy(STK.address, RWD.address, deployer.address);
  await Staking.deployed();

  console.log("STK:", STK.address);
  console.log("RWD:", RWD.address);
  console.log("StakingRewards:", Staking.address);

  const rewardAmount = ethers.utils.parseEther("100000");
  const duration = 30 * 24 * 60 * 60; // 30 days
  await RWD.approve(Staking.address, rewardAmount);
  await Staking.notifyRewardAmount(rewardAmount, duration);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
