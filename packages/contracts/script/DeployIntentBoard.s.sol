// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {IntentBoard} from "../src/IntentBoard.sol";

contract DeployIntentBoard is Script {
    function run() external returns (IntentBoard board) {
        vm.startBroadcast();

        board = new IntentBoard();

        vm.stopBroadcast();

        console2.log("IntentBoard deployed at:", address(board));
    }
}