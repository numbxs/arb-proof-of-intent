// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/IntentBoard.sol";

contract IntentBoardTest is Test {
    IntentBoard board;

    address alice = address(0xA11CE);
    address bob = address(0xB0B);

    function setUp() public {
        board = new IntentBoard();
    }

    function testCreateIntent() public {
        vm.prank(alice);

        board.createIntent(
            "Build on Arbitrum",
            "Deploy my first useful open-source smart contract.",
            "https://github.com/example/project"
        );

        assertEq(board.getIntentCount(), 1);

        (
            address author,
            string memory title,
            string memory description,
            string memory link,
            uint256 createdAt,
            bool completed
        ) = board.intents(0);

        assertEq(author, alice);
        assertEq(title, "Build on Arbitrum");
        assertEq(description, "Deploy my first useful open-source smart contract.");
        assertEq(link, "https://github.com/example/project");
        assertGt(createdAt, 0);
        assertEq(completed, false);
    }

    function testAuthorCanCompleteIntent() public {
        vm.startPrank(alice);

        board.createIntent(
            "Ship MVP",
            "Create and deploy the first version.",
            "https://github.com/example/project"
        );

        board.completeIntent(0);

        (, , , , , bool completed) = board.intents(0);

        assertEq(completed, true);

        vm.stopPrank();
    }

    function testNonAuthorCannotCompleteIntent() public {
        vm.prank(alice);

        board.createIntent(
            "Ship MVP",
            "Create and deploy the first version.",
            "https://github.com/example/project"
        );

        vm.prank(bob);
        vm.expectRevert("Not author");

        board.completeIntent(0);
    }
}