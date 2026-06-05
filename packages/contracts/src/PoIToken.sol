// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract PoIToken is ERC20 {
    address public immutable board;

    error OnlyBoard();

    constructor(address _board) ERC20("Proof of Intent", "POI") {
        board = _board;
    }

    function mint(address to, uint256 amount) external {
        if (msg.sender != board) revert OnlyBoard();
        _mint(to, amount);
    }
}
