// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test, console2} from "forge-std/Test.sol";
import {PoIBoard} from "../src/PoIBoard.sol";
import {PoIToken} from "../src/PoIToken.sol";

contract MaliciousReceiver {
    PoIBoard public board;
    bool public attacked;

    constructor(address _board) {
        board = PoIBoard(_board);
    }

    receive() external payable {
        if (!attacked) {
            attacked = true;
            board.withdraw();
        }
    }
}

contract PoIBoardTest is Test {
    PoIBoard public board;
    PoIToken public token;

    address public alice = address(0xA11CE);
    address public bob = address(0xB0B);
    address public carol = address(0xCA401);
    address public treasury = address(0x7EA504);

    uint256 public constant ONE_DAY = 1 days;
    uint256 public constant STAKE = 0.1 ether;
    uint256 public constant DONATION = 0.01 ether;

    function setUp() public {
        board = new PoIBoard(treasury);
        token = new PoIToken(address(board));
        board.setToken(address(token));

        vm.deal(alice, 10 ether);
        vm.deal(bob, 10 ether);
        vm.deal(carol, 10 ether);
    }

    // -------------------------------------------------------------------------
    // createCommitment
    // -------------------------------------------------------------------------

    function testCreateCommitment_noStakeNoDeadline() public {
        vm.prank(alice);
        board.createCommitment("Build on Arbitrum", "My first dApp", "https://github.com", 0);

        assertEq(board.getCommitmentCount(), 1);
        (address author,,,,, uint256 deadline, uint256 stake,, PoIBoard.Status status) = board.commitments(0);
        assertEq(author, alice);
        assertEq(deadline, 0);
        assertEq(stake, 0);
        assertEq(uint256(status), uint256(PoIBoard.Status.Open));
    }

    function testCreateCommitment_withStake() public {
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", 0);

        (,,,,, , uint256 stake,,) = board.commitments(0);
        assertEq(stake, STAKE);
        assertEq(address(board).balance, STAKE);
    }

    function testCreateCommitment_withDeadline() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        (,,,, , uint256 storedDeadline,,,) = board.commitments(0);
        assertEq(storedDeadline, deadline);
    }

    function testCreateCommitment_revertsEmptyTitle() public {
        vm.prank(alice);
        vm.expectRevert(PoIBoard.EmptyTitle.selector);
        board.createCommitment("", "Desc", "link", 0);
    }

    function testCreateCommitment_revertsTitleTooLong() public {
        string memory longTitle = new string(121);
        vm.prank(alice);
        vm.expectRevert(PoIBoard.TitleTooLong.selector);
        board.createCommitment(longTitle, "Desc", "link", 0);
    }

    function testCreateCommitment_revertsDescTooLong() public {
        string memory longDesc = new string(1001);
        vm.prank(alice);
        vm.expectRevert(PoIBoard.DescriptionTooLong.selector);
        board.createCommitment("Title", longDesc, "link", 0);
    }

    function testCreateCommitment_revertsDeadlineInPast() public {
        vm.warp(1000); // ensure block.timestamp > 1 so past deadline is non-zero
        vm.prank(alice);
        vm.expectRevert(PoIBoard.DeadlineInPast.selector);
        board.createCommitment("Title", "Desc", "link", block.timestamp - 1);
    }

    // -------------------------------------------------------------------------
    // complete
    // -------------------------------------------------------------------------

    function testComplete_returnsStakeAndDonationsToClaimable() public {
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", 0);

        vm.prank(bob);
        board.donate{value: DONATION}(0);

        vm.prank(alice);
        board.complete(0);

        assertEq(board.claimable(alice), STAKE + DONATION);
    }

    function testComplete_mintsTokenReward() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(alice);
        board.complete(0);

        assertEq(token.balanceOf(alice), board.REWARD_AMOUNT());
    }

    function testComplete_setsStatusCompleted() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(alice);
        board.complete(0);

        (,,,,,,,, PoIBoard.Status status) = board.commitments(0);
        assertEq(uint256(status), uint256(PoIBoard.Status.Completed));
    }

    function testComplete_revertsIfNotAuthor() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(bob);
        vm.expectRevert(PoIBoard.NotAuthor.selector);
        board.complete(0);
    }

    function testComplete_revertsIfAlreadyClosed() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(alice);
        board.complete(0);

        vm.prank(alice);
        vm.expectRevert(PoIBoard.AlreadyClosed.selector);
        board.complete(0);
    }

    function testComplete_revertsIfInvalidId() public {
        vm.prank(alice);
        vm.expectRevert(PoIBoard.InvalidCommitment.selector);
        board.complete(99);
    }

    // -------------------------------------------------------------------------
    // donate
    // -------------------------------------------------------------------------

    function testDonate_incrementsTotalDonated() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(bob);
        board.donate{value: DONATION}(0);

        (,,,,,,,uint256 totalDonated,) = board.commitments(0);
        assertEq(totalDonated, DONATION);
    }

    function testDonate_addsDonorOnce() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(bob);
        board.donate{value: DONATION}(0);

        vm.prank(bob);
        board.donate{value: DONATION}(0);

        address[] memory donors = board.getDonors(0);
        assertEq(donors.length, 1);
        assertEq(board.donations(0, bob), DONATION * 2);
    }

    function testDonate_revertsOnCompletedCommitment() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(alice);
        board.complete(0);

        vm.prank(bob);
        vm.expectRevert(PoIBoard.AlreadyClosed.selector);
        board.donate{value: DONATION}(0);
    }

    function testDonate_revertsAtMaxDonors() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        for (uint160 i = 1; i <= 50; i++) {
            address donor = address(i + 1000);
            vm.deal(donor, 1 ether);
            vm.prank(donor);
            board.donate{value: 0.001 ether}(0);
        }

        address overflow = address(9999);
        vm.deal(overflow, 1 ether);
        vm.prank(overflow);
        vm.expectRevert(PoIBoard.TooManyDonors.selector);
        board.donate{value: 0.001 ether}(0);
    }

    // -------------------------------------------------------------------------
    // attest
    // -------------------------------------------------------------------------

    function testAttest_storesAttestation() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(bob);
        board.attest(0);

        assertTrue(board.attestations(0, bob));
        assertEq(board.attestationCount(0), 1);
    }

    function testAttest_revertsOnSelfAttestation() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(alice);
        vm.expectRevert(PoIBoard.SelfAttestation.selector);
        board.attest(0);
    }

    function testAttest_revertsIfAlreadyAttested() public {
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", 0);

        vm.prank(bob);
        board.attest(0);

        vm.prank(bob);
        vm.expectRevert(PoIBoard.AlreadyAttested.selector);
        board.attest(0);
    }

    // -------------------------------------------------------------------------
    // penalize
    // -------------------------------------------------------------------------

    function _createExpiredCommitment() internal returns (uint256 commitmentId) {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);
        commitmentId = board.getCommitmentCount() - 1;
        vm.warp(deadline + 1);
    }

    function testPenalize_revertsIfNoDeadline() public {
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", 0);

        vm.expectRevert(PoIBoard.NoPenalty.selector);
        board.penalize(0);
    }

    function testPenalize_revertsIfDeadlineNotReached() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        vm.expectRevert(PoIBoard.DeadlineNotReached.selector);
        board.penalize(0);
    }

    function testPenalize_revertsIfAlreadyClosed() public {
        _createExpiredCommitment();

        board.penalize(0);

        vm.expectRevert(PoIBoard.AlreadyClosed.selector);
        board.penalize(0);
    }

    function testPenalize_setsStatusPenalized() public {
        _createExpiredCommitment();
        board.penalize(0);

        (,,,,,,,, PoIBoard.Status status) = board.commitments(0);
        assertEq(uint256(status), uint256(PoIBoard.Status.Penalized));
    }

    function testPenalize_treasuryGets20PercentWithDonor() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        vm.prank(bob);
        board.donate{value: DONATION}(0);

        vm.warp(deadline + 1);
        board.penalize(0);

        uint256 totalPot = STAKE + DONATION;
        uint256 expectedTreasury = totalPot * 20 / 100;
        assertEq(board.claimable(treasury), expectedTreasury);
    }

    function testPenalize_noStakeGoesAllToTreasury() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment("Title", "Desc", "link", deadline);
        vm.warp(deadline + 1);

        board.penalize(0);

        assertEq(board.claimable(treasury), 0);
    }

    function testPenalize_noDonors_allStakeToTreasury() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        vm.warp(deadline + 1);
        board.penalize(0);

        // No donors — entire pot goes to treasury
        assertEq(board.claimable(treasury), STAKE);
        assertEq(board.claimable(alice), 0);
    }

    function testPenalize_treasuryShareWithDonor() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        vm.prank(bob);
        board.donate{value: DONATION}(0);

        vm.warp(deadline + 1);
        board.penalize(0);

        uint256 totalPot = STAKE + DONATION;
        uint256 treasuryShare = totalPot * 20 / 100;
        uint256 donorPool = totalPot - treasuryShare;

        assertEq(board.claimable(treasury), treasuryShare);
        assertEq(board.claimable(bob), donorPool);
        assertEq(board.claimable(alice), 0);
    }

    function testPenalize_twoDonorsProRata() public {
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        vm.prank(bob);
        board.donate{value: 0.02 ether}(0); // 2x

        vm.prank(carol);
        board.donate{value: 0.01 ether}(0); // 1x

        vm.warp(deadline + 1);
        board.penalize(0);

        uint256 totalPot = STAKE + 0.03 ether;
        uint256 donorPool = totalPot - totalPot * 20 / 100;

        // Bob: 2/3 of donor pool; Carol: 1/3
        assertEq(board.claimable(bob), donorPool * 2 / 3);
        assertEq(board.claimable(carol), donorPool / 3);
    }

    // -------------------------------------------------------------------------
    // withdraw
    // -------------------------------------------------------------------------

    function testWithdraw_transfersClaimable() public {
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", 0);

        vm.prank(alice);
        board.complete(0);

        uint256 balanceBefore = alice.balance;

        vm.prank(alice);
        board.withdraw();

        assertEq(alice.balance, balanceBefore + STAKE);
        assertEq(board.claimable(alice), 0);
    }

    function testWithdraw_revertsIfNothingToClaim() public {
        vm.prank(alice);
        vm.expectRevert(PoIBoard.NothingToWithdraw.selector);
        board.withdraw();
    }

    function testWithdraw_blocksReentrancy() public {
        MaliciousReceiver attacker = new MaliciousReceiver(address(board));
        vm.deal(address(attacker), 1 ether);

        // Give attacker some claimable ETH via donation + penalize path
        uint256 deadline = block.timestamp + ONE_DAY;
        vm.prank(alice);
        board.createCommitment{value: STAKE}("Title", "Desc", "link", deadline);

        vm.prank(address(attacker));
        board.donate{value: DONATION}(0);

        vm.warp(deadline + 1);
        board.penalize(0);

        assertTrue(board.claimable(address(attacker)) > 0);

        vm.prank(address(attacker));
        vm.expectRevert();
        board.withdraw();
    }

    // -------------------------------------------------------------------------
    // setToken
    // -------------------------------------------------------------------------

    function testSetToken_revertsIfCalledTwice() public {
        vm.expectRevert(PoIBoard.TokenAlreadySet.selector);
        board.setToken(address(token));
    }
}
