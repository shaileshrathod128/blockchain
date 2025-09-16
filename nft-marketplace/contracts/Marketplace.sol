// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract Marketplace is ReentrancyGuard, Ownable {
    struct Listing {
        address seller;
        address token;
        uint256 tokenId;
        uint256 price; // wei
        bool active;
    }

    uint96 public feeBps; // e.g., 250 = 2.5%
    address public feeRecipient;
    mapping(bytes32 => Listing) public listings;

    event Listed(
        address indexed seller,
        address indexed token,
        uint256 indexed tokenId,
        uint256 price
    );
    event Cancelled(
        address indexed seller,
        address indexed token,
        uint256 indexed tokenId
    );
    event Purchased(
        address indexed buyer,
        address indexed token,
        uint256 indexed tokenId,
        uint256 price
    );

    constructor(
        address _feeRecipient,
        uint96 _feeBps,
        address owner_
    ) Ownable(owner_) {
        feeRecipient = _feeRecipient;
        feeBps = _feeBps;
    }

    function _key(
        address token,
        uint256 tokenId
    ) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(token, tokenId));
    }

    function list(
        address token,
        uint256 tokenId,
        uint256 price
    ) external nonReentrant {
        require(price > 0, "price=0");
        IERC721 nft = IERC721(token);
        require(nft.ownerOf(tokenId) == msg.sender, "not owner");
        require(
            nft.isApprovedForAll(msg.sender, address(this)) ||
                nft.getApproved(tokenId) == address(this),
            "not approved"
        );

        bytes32 k = _key(token, tokenId);
        listings[k] = Listing({
            seller: msg.sender,
            token: token,
            tokenId: tokenId,
            price: price,
            active: true
        });
        emit Listed(msg.sender, token, tokenId, price);
    }

    function cancel(address token, uint256 tokenId) external nonReentrant {
        bytes32 k = _key(token, tokenId);
        Listing memory L = listings[k];
        require(L.active, "not listed");
        require(L.seller == msg.sender, "not seller");
        delete listings[k];
        emit Cancelled(msg.sender, token, tokenId);
    }

    function buy(address token, uint256 tokenId) external payable nonReentrant {
        bytes32 k = _key(token, tokenId);
        Listing memory L = listings[k];
        require(L.active, "not listed");
        require(msg.value == L.price, "bad payment");

        delete listings[k];

        uint256 fee = (L.price * feeBps) / 10_000;
        if (fee > 0) payable(feeRecipient).transfer(fee);
        payable(L.seller).transfer(L.price - fee);

        IERC721(L.token).safeTransferFrom(L.seller, msg.sender, L.tokenId);
        emit Purchased(msg.sender, token, tokenId, L.price);
    }

    function setFee(address recipient, uint96 bps) external onlyOwner {
        require(bps <= 1000, "fee too high");
        feeRecipient = recipient;
        feeBps = bps;
    }

    function getListing(
        address token,
        uint256 tokenId
    ) external view returns (Listing memory) {
        return listings[_key(token, tokenId)];
    }
}
