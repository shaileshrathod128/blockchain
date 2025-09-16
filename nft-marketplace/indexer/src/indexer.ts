import "dotenv/config";
import { ethers } from "ethers";

// ENV: RPC_URL, MARKET_ADDRESS
const RPC = process.env.RPC_URL || "http://127.0.0.1:8545";
const MARKET = process.env.MARKET_ADDRESS!;

const abi = [
  "event Listed(address indexed seller,address indexed token,uint256 indexed tokenId,uint256 price)",
  "event Cancelled(address indexed seller,address indexed token,uint256 indexed tokenId)",
  "event Purchased(address indexed buyer,address indexed token,uint256 indexed tokenId,uint256 price)",
];

async function main() {
  const provider = new ethers.providers.JsonRpcProvider(RPC);
  const contract = new ethers.Contract(MARKET, abi, provider);

  contract.on("Listed", (seller, token, tokenId, price, ev) => {
    console.log("[Listed]", {
      seller,
      token,
      tokenId: tokenId.toString(),
      price: ethers.utils.formatEther(price),
      block: ev.blockNumber,
    });
  });
  contract.on("Cancelled", (seller, token, tokenId, ev) => {
    console.log("[Cancelled]", {
      seller,
      token,
      tokenId: tokenId.toString(),
      block: ev.blockNumber,
    });
  });
  contract.on("Purchased", (buyer, token, tokenId, price, ev) => {
    console.log("[Purchased]", {
      buyer,
      token,
      tokenId: tokenId.toString(),
      price: ethers.utils.formatEther(price),
      block: ev.blockNumber,
    });
  });

  console.log("Indexer listening on", MARKET, "via", RPC);
}

main().catch(console.error);
