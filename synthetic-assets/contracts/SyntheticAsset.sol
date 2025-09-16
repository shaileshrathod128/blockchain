// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title Synthetic USD backed by ETH collateral
contract SyntheticAsset is ERC20, Ownable {
    mapping(address => uint256) public collateralETH;
    mapping(address => uint256) public debtUSD;

    uint256 public constant COLLATERAL_RATIO = 150; // 150%
    uint256 public constant PRICE_ETH = 2000e18; // mocked ETH/USD price (2,000)
    uint256 public constant DECIMALS = 1e18;

    constructor(
        address owner_
    ) ERC20("Synthetic USD", "sUSD") Ownable(owner_) {}

    /// @notice Deposit ETH and mint sUSD against it
    function mint(uint256 usdAmount) external payable {
        require(usdAmount > 0, "zero amount");
        uint256 required = (usdAmount * COLLATERAL_RATIO * DECIMALS) /
            (100 * PRICE_ETH);
        require(msg.value >= required, "insufficient collateral");

        collateralETH[msg.sender] += msg.value;
        debtUSD[msg.sender] += usdAmount;

        _mint(msg.sender, usdAmount * DECIMALS);
    }

    /// @notice Burn sUSD and withdraw ETH
    function burn(uint256 usdAmount) external {
        require(debtUSD[msg.sender] >= usdAmount, "too much burn");

        _burn(msg.sender, usdAmount * DECIMALS);
        debtUSD[msg.sender] -= usdAmount;

        uint256 release = (usdAmount * COLLATERAL_RATIO * DECIMALS) /
            (100 * PRICE_ETH);
        if (release > collateralETH[msg.sender])
            release = collateralETH[msg.sender];

        collateralETH[msg.sender] -= release;
        payable(msg.sender).transfer(release);
    }

    /// @notice Liquidate under-collateralized positions
    function liquidate(address user) external {
        require(collateralRatio(user) < COLLATERAL_RATIO, "healthy");
        uint256 c = collateralETH[user];
        collateralETH[user] = 0;
        debtUSD[user] = 0;
        payable(msg.sender).transfer(c); // liquidator takes collateral
    }

    function collateralRatio(address user) public view returns (uint256) {
        if (debtUSD[user] == 0) return type(uint256).max;
        uint256 usdValue = (collateralETH[user] * PRICE_ETH) / DECIMALS;
        return (usdValue * 100) / debtUSD[user];
    }

    receive() external payable {}
}
