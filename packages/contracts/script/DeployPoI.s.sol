// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {PoIBoard} from "../src/PoIBoard.sol";
import {PoIToken} from "../src/PoIToken.sol";

contract DeployPoI is Script {
    function run() external returns (PoIBoard board, PoIToken token) {
        address treasury = vm.envAddress("TREASURY_ADDRESS");

        vm.startBroadcast();

        board = new PoIBoard(treasury);
        token = new PoIToken(address(board));
        board.setToken(address(token));

        vm.stopBroadcast();

        console2.log("PoIBoard:", address(board));
        console2.log("PoIToken:", address(token));
        console2.log("Treasury:", treasury);
    }
}
