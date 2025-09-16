# 🚀 Web3 DeFi Contracts Collection

This repository contains three **Solidity-based DeFi applications**, each with its own smart contracts, Hardhat environment, deploy scripts, and unit tests. They serve as minimal yet production-ready examples of staking vaults, NFT marketplaces, and synthetic assets.

---

## 📂 Projects

### 1. `staking-rewards/`

- **Purpose**: Stake ERC-20 tokens to earn reward tokens over time.
- **Features**:
  - Gas-efficient reward accrual math.
  - Secure staking vault with reentrancy protection.
  - Configurable reward programs funded by the owner.
- **Tech**: Solidity, Hardhat, TypeScript, Ethers.js

---

### 2. `nft-marketplace/`

- **Purpose**: Basic fixed-price NFT marketplace prototype.
- **Features**:
  - ERC-721 NFT contract with minting and metadata.
  - Marketplace contract for listing, buying, and cancelling NFTs.
  - Configurable fee structure with percentage cut.
  - Event indexer using Node.js + Ethers.js to log and track listings.
- **Tech**: Solidity, Hardhat, TypeScript, Node.js, Ethers.js

---

### 3. `synthetic-assets/`

- **Purpose**: Synthetic USD (sUSD) minting system backed by ETH collateral.
- **Features**:
  - Collateralized debt positions with a 150% ratio.
  - Mint and burn synthetic tokens.
  - Liquidation of under-collateralized positions.
  - Mock ETH/USD price feed (can be extended to Chainlink oracles).
- **Tech**: Solidity, Hardhat, TypeScript, Ethers.js

---

## ⚙️ Setup & Run

Each project is independent. To run a project:

```bash
cd <project-folder>
npm install
```
