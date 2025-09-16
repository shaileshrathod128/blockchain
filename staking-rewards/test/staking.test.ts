import { expect } from "chai";
import { ethers } from "hardhat";

describe("StakingRewards", function () {
  it("allows staking and rewards accrual", async function () {
    const [owner, alice] = await ethers.getSigners();
    const supply = ethers.utils.parseEther("1000000");

    const STK = await (
      await ethers.getContractFactory("MockERC20")
    ).deploy("STK", "STK", supply);
    const RWD = await (
      await ethers.getContractFactory("MockERC20")
    ).deploy("RWD", "RWD", supply);
    const Pool = await (
      await ethers.getContractFactory("StakingRewards")
    ).deploy(STK.address, RWD.address, owner.address);

    const rewardAmount = ethers.utils.parseEther("10000");
    await RWD.approve(Pool.address, rewardAmount);
    await Pool.notifyRewardAmount(rewardAmount, 60 * 60 * 24 * 7);

    await STK.transfer(alice.address, ethers.utils.parseEther("1000"));
    await STK.connect(alice).approve(
      Pool.address,
      ethers.utils.parseEther("100")
    );
    await Pool.connect(alice).stake(ethers.utils.parseEther("100"));

    await ethers.provider.send("evm_increaseTime", [60 * 60 * 24]);
    await ethers.provider.send("evm_mine", []);

    const earned = await Pool.earned(alice.address);
    expect(earned).to.be.gt(0);
  });
});
