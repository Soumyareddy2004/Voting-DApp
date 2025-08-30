import hre from "hardhat";

async function verifyContract() {
  const contractAddress = "0xBe68A1AE6D5B0f895bD5C1253e8Cd2819B6dB66B";
  
  try {
    console.log("🔍 Verifying contract at:", contractAddress);
    console.log("🌐 Network:", hre.network.name);
    
    // Get provider
    const provider = hre.ethers.provider;
    
    // 1. Check if contract exists (has bytecode)
    const code = await provider.getCode(contractAddress);
    console.log("\n📄 Contract bytecode exists:", code !== "0x" ? "✅ YES" : "❌ NO");
    
    if (code === "0x") {
      console.log("❌ No contract found at this address!");
      return;
    }
    
    // 2. Get contract instance
    const contractAbi = [
      {
        "inputs": [],
        "name": "getAllVotesOfCandiates",
        "outputs": [
          {
            "components": [
              {
                "internalType": "string",
                "name": "name",
                "type": "string"
              },
              {
                "internalType": "uint256",
                "name": "voteCount",
                "type": "uint256"
              }
            ],
            "internalType": "struct Voting.Candidate[]",
            "name": "",
            "type": "tuple[]"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "getVotingStatus",
        "outputs": [
          {
            "internalType": "bool",
            "name": "",
            "type": "bool"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "getRemainingTime",
        "outputs": [
          {
            "internalType": "uint256",
            "name": "",
            "type": "uint256"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "votingStart",
        "outputs": [
          {
            "internalType": "uint256",
            "name": "",
            "type": "uint256"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      },
      {
        "inputs": [],
        "name": "votingEnd",
        "outputs": [
          {
            "internalType": "uint256",
            "name": "",
            "type": "uint256"
          }
        ],
        "stateMutability": "view",
        "type": "function"
      }
    ];
    
    const contract = new hre.ethers.Contract(contractAddress, contractAbi, provider);
    
    // 3. Test contract functions
    console.log("\n🧪 Testing contract functions:");
    
    const votingStatus = await contract.getVotingStatus();
    console.log("✅ Voting Status:", votingStatus);
    
    const candidates = await contract.getAllVotesOfCandiates();
    console.log("✅ Candidates:", candidates.map(c => ({
      name: c.name,
      votes: c.voteCount.toString()
    })));
    
    const remainingTime = await contract.getRemainingTime();
    console.log("✅ Remaining Time:", remainingTime.toString(), "seconds");
    
    const votingStart = await contract.votingStart();
    console.log("✅ Voting Start:", new Date(Number(votingStart) * 1000).toLocaleString());
    
    const votingEnd = await contract.votingEnd();
    console.log("✅ Voting End:", new Date(Number(votingEnd) * 1000).toLocaleString());
    
    // 4. Check contract balance
    const balance = await provider.getBalance(contractAddress);
    console.log("💰 Contract Balance:", hre.ethers.formatEther(balance), "ETH");
    
    console.log("\n🎉 Contract verification complete!");
    console.log("🔗 View on Etherscan: https://sepolia.etherscan.io/address/" + contractAddress);
    
  } catch (error) {
    console.error("❌ Verification failed:", error.message);
  }
}

// Run verification
verifyContract()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });