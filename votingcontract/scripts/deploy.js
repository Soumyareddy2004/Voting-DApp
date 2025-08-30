import hre from "hardhat";

async function main() {
  try {
    // Compile contract
    await hre.run("compile");

    // Get contract factory
    const Voting = await hre.ethers.getContractFactory("Voting");

    // Candidates and voting duration
    const candidateNames = ["Alice", "Bob", "Charlie"];
    const votingDuration = 60; // minutes

    console.log("Deploying Voting contract...");
    console.log("Candidates:", candidateNames);
    console.log("Duration:", votingDuration, "minutes");

    // Deploy contract with gas settings (Ethers v6 syntax)
    const voting = await Voting.deploy(candidateNames, votingDuration, {
      gasLimit: 2100000,
      gasPrice: hre.ethers.parseUnits("10", "gwei") // 10 gwei
    });
    
    // Wait for deployment to be mined (Ethers v6)
    await voting.waitForDeployment();
    
    // Get the deployed contract address (Ethers v6)
    const contractAddress = await voting.getAddress();

    console.log("Voting contract deployed to:", contractAddress);
    
    // Get deployment transaction details
    const deploymentTx = voting.deploymentTransaction();
    console.log("Transaction hash:", deploymentTx.hash);
    
    // Verify deployment by calling contract methods
    console.log("\nVerifying deployment...");
    
    const votingStatus = await voting.getVotingStatus();
    console.log("Initial voting status:", votingStatus);
    
    const candidates = await voting.getAllVotesOfCandiates();
    console.log("Initial candidates:", candidates.map(c => ({ name: c.name, votes: c.voteCount.toString() })));
    
    const remainingTime = await voting.getRemainingTime();
    console.log("Remaining time (seconds):", remainingTime.toString());
    
    console.log("\n✅ Contract deployed and verified successfully!");
    console.log("📝 Update your frontend constant.js with this address:", contractAddress);
    
  } catch (error) {
    console.error("❌ Deployment failed:", error);
    throw error;
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });