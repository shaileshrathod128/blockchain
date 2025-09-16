import { expect } from "chai";
import { ethers } from "hardhat";

describe("SyntheticAsset", () => {
  it("mints and burns sUSD with ETH collateral", async () => {
    const [owner, alice] = await ethers.getSigners();
    const Synth = await ethers.getContractFactory("SyntheticAsset");
    const synth = await Synth.deploy(owner.address);

    // Alice mints 100 sUSD
    const usdAmount = 100;
    const requiredETH = ethers.utils.parseEther("0.075"); // ~75 USD of ETH
    await synth.connect(alice).mint(usdAmount, { value: requiredETH });

    expect(await synth.balanceOf(alice.address)).to.equal(
      ethers.utils.parseEther("100")
    );

    // Burn half
    await synth.connect(alice).burn(50);
    expect(await synth.balanceOf(alice.address)).to.equal(
      ethers.utils.parseEther("50")
    );
  });
});
