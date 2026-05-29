// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract IntentBoard {
    struct Intent {
        address author;
        string title;
        string description;
        string link;
        uint256 createdAt;
        bool completed;
    }

    Intent[] public intents;

    event IntentCreated(
        uint256 indexed intentId,
        address indexed author,
        string title,
        string link,
        uint256 createdAt
    );

    event IntentCompleted(
        uint256 indexed intentId,
        address indexed author,
        uint256 completedAt
    );

    function createIntent(
        string calldata title,
        string calldata description,
        string calldata link
    ) external {
        require(bytes(title).length > 0, "Empty title");
        require(bytes(title).length <= 120, "Title too long");
        require(bytes(description).length <= 1000, "Description too long");

        intents.push(
            Intent({
                author: msg.sender,
                title: title,
                description: description,
                link: link,
                createdAt: block.timestamp,
                completed: false
            })
        );

        emit IntentCreated(
            intents.length - 1,
            msg.sender,
            title,
            link,
            block.timestamp
        );
    }

    function completeIntent(uint256 intentId) external {
        require(intentId < intents.length, "Invalid intent");

        Intent storage intent = intents[intentId];

        require(intent.author == msg.sender, "Not author");
        require(!intent.completed, "Already completed");

        intent.completed = true;

        emit IntentCompleted(intentId, msg.sender, block.timestamp);
    }

    function getIntentCount() external view returns (uint256) {
        return intents.length;
    }
}