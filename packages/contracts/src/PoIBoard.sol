// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {PoIToken} from "./PoIToken.sol";

contract PoIBoard is ReentrancyGuard {
    // -------------------------------------------------------------------------
    // Types
    // -------------------------------------------------------------------------

    enum Status {
        Open,
        Completed,
        Penalized
    }

    struct Commitment {
        address author;
        string title;
        string description;
        string link;
        uint256 createdAt;
        uint256 deadline; // 0 = no deadline
        uint256 stake; // msg.value at creation
        uint256 totalDonated; // running sum of all donations
        Status status;
    }

    // -------------------------------------------------------------------------
    // Storage
    // -------------------------------------------------------------------------

    Commitment[] public commitments;

    mapping(uint256 => mapping(address => uint256)) public donations;
    mapping(uint256 => address[]) private _donors;

    mapping(uint256 => mapping(address => bool)) public attestations;
    mapping(uint256 => uint256) public attestationCount;

    mapping(address => uint256) public claimable;

    address public immutable treasury;
    PoIToken public token;
    bool private _tokenSet;

    uint256 public constant REWARD_AMOUNT = 100e18;
    uint256 public constant MAX_DONORS = 50;
    uint256 public constant TREASURY_BPS = 2000; // 20%
    uint256 public constant DONOR_BPS = 8000; // 80%

    // -------------------------------------------------------------------------
    // Events
    // -------------------------------------------------------------------------

    event CommitmentCreated(
        uint256 indexed commitmentId,
        address indexed author,
        string title,
        uint256 deadline,
        uint256 stake,
        uint256 createdAt
    );

    event CommitmentCompleted(
        uint256 indexed commitmentId,
        address indexed author,
        uint256 completedAt
    );

    event Donated(
        uint256 indexed commitmentId,
        address indexed donor,
        uint256 amount
    );

    event Attested(
        uint256 indexed commitmentId,
        address indexed attester
    );

    event Penalized(
        uint256 indexed commitmentId,
        address indexed caller,
        uint256 totalSlashed,
        uint256 penalizedAt
    );

    event Withdrawn(address indexed recipient, uint256 amount);

    // -------------------------------------------------------------------------
    // Errors
    // -------------------------------------------------------------------------

    error EmptyTitle();
    error TitleTooLong();
    error DescriptionTooLong();
    error InvalidCommitment();
    error NotAuthor();
    error AlreadyClosed();
    error DeadlineInPast();
    error DeadlineNotReached();
    error NoPenalty();
    error AlreadyAttested();
    error SelfAttestation();
    error TooManyDonors();
    error TokenAlreadySet();
    error NothingToWithdraw();

    // -------------------------------------------------------------------------
    // Constructor
    // -------------------------------------------------------------------------

    constructor(address _treasury) {
        treasury = _treasury;
    }

    // -------------------------------------------------------------------------
    // Admin
    // -------------------------------------------------------------------------

    function setToken(address tokenAddress) external {
        if (_tokenSet) revert TokenAlreadySet();
        _tokenSet = true;
        token = PoIToken(tokenAddress);
    }

    // -------------------------------------------------------------------------
    // Write functions
    // -------------------------------------------------------------------------

    function createCommitment(
        string calldata title,
        string calldata description,
        string calldata link,
        uint256 deadline
    ) external payable nonReentrant {
        if (bytes(title).length == 0) revert EmptyTitle();
        if (bytes(title).length > 120) revert TitleTooLong();
        if (bytes(description).length > 1000) revert DescriptionTooLong();
        if (deadline != 0 && deadline <= block.timestamp) revert DeadlineInPast();

        commitments.push(
            Commitment({
                author: msg.sender,
                title: title,
                description: description,
                link: link,
                createdAt: block.timestamp,
                deadline: deadline,
                stake: msg.value,
                totalDonated: 0,
                status: Status.Open
            })
        );

        uint256 commitmentId = commitments.length - 1;
        emit CommitmentCreated(commitmentId, msg.sender, title, deadline, msg.value, block.timestamp);
    }

    function complete(uint256 commitmentId) external {
        if (commitmentId >= commitments.length) revert InvalidCommitment();
        Commitment storage c = commitments[commitmentId];
        if (msg.sender != c.author) revert NotAuthor();
        if (c.status != Status.Open) revert AlreadyClosed();

        c.status = Status.Completed;
        claimable[c.author] += c.stake + c.totalDonated;

        if (_tokenSet) {
            token.mint(c.author, REWARD_AMOUNT);
        }

        emit CommitmentCompleted(commitmentId, c.author, block.timestamp);
    }

    function donate(uint256 commitmentId) external payable {
        if (commitmentId >= commitments.length) revert InvalidCommitment();
        Commitment storage c = commitments[commitmentId];
        if (c.status != Status.Open) revert AlreadyClosed();

        if (donations[commitmentId][msg.sender] == 0) {
            if (_donors[commitmentId].length >= MAX_DONORS) revert TooManyDonors();
            _donors[commitmentId].push(msg.sender);
        }

        donations[commitmentId][msg.sender] += msg.value;
        c.totalDonated += msg.value;

        emit Donated(commitmentId, msg.sender, msg.value);
    }

    function attest(uint256 commitmentId) external {
        if (commitmentId >= commitments.length) revert InvalidCommitment();
        Commitment storage c = commitments[commitmentId];
        if (msg.sender == c.author) revert SelfAttestation();
        if (attestations[commitmentId][msg.sender]) revert AlreadyAttested();

        attestations[commitmentId][msg.sender] = true;
        attestationCount[commitmentId] += 1;

        emit Attested(commitmentId, msg.sender);
    }

    function penalize(uint256 commitmentId) external {
        if (commitmentId >= commitments.length) revert InvalidCommitment();
        Commitment storage c = commitments[commitmentId];
        if (c.deadline == 0) revert NoPenalty();
        if (block.timestamp <= c.deadline) revert DeadlineNotReached();
        if (c.status != Status.Open) revert AlreadyClosed();

        c.status = Status.Penalized;

        uint256 totalPot = c.stake + c.totalDonated;

        if (totalPot > 0) {
            uint256 treasuryShare = (totalPot * TREASURY_BPS) / 10000;
            claimable[treasury] += treasuryShare;

            uint256 donorPool = totalPot - treasuryShare;

            if (c.totalDonated > 0) {
                address[] storage donors = _donors[commitmentId];
                uint256 donorCount = donors.length;
                for (uint256 i = 0; i < donorCount; i++) {
                    address donor = donors[i];
                    uint256 donorShare = (donations[commitmentId][donor] * donorPool) / c.totalDonated;
                    claimable[donor] += donorShare;
                }
            } else {
                // No donors — entire donor pool goes to treasury
                claimable[treasury] += donorPool;
            }
        }

        emit Penalized(commitmentId, msg.sender, totalPot, block.timestamp);
    }

    function withdraw() external nonReentrant {
        uint256 amount = claimable[msg.sender];
        if (amount == 0) revert NothingToWithdraw();
        claimable[msg.sender] = 0;
        (bool ok,) = msg.sender.call{value: amount}("");
        require(ok, "transfer failed");
        emit Withdrawn(msg.sender, amount);
    }

    // -------------------------------------------------------------------------
    // View functions
    // -------------------------------------------------------------------------

    function getCommitmentCount() external view returns (uint256) {
        return commitments.length;
    }

    function getDonors(uint256 commitmentId) external view returns (address[] memory) {
        return _donors[commitmentId];
    }
}
