import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { contractAbi, contractAddress } from './Constant/constant';
import Login from './Components/Login';
import Finished from './Components/Finished';
import Connected from './Components/Connected';
import './App.css';

function App() {
  const [provider, setProvider] = useState(null);
  const [account, setAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [votingStatus, setVotingStatus] = useState(true);
  const [remainingTime, setremainingTime] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [number, setNumber] = useState('');
  const [CanVote, setCanVote] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fixed useEffect with proper dependency array
  useEffect(() => {
    if (isConnected && account) {
      initializeContractData();
    }
    
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
    }

    return() => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      }
    }
  }, [isConnected, account]); // Only run when connection changes

  // Initialize all contract data
  async function initializeContractData() {
    try {
      setLoading(true);
      setError(null);
      
      await Promise.all([
        getCandidates(),
        getRemainingTime(),
        getCurrentStatus(),
        canVote()
      ]);
    } catch (err) {
      console.error("Error initializing contract data:", err);
      setError(`Failed to load contract data: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  // Helper function to get contract instance (Ethers v6)
  async function getContractInstance() {
    if (!window.ethereum) {
      throw new Error("MetaMask not detected");
    }
    
    // Ethers v6 syntax
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    
    const contractInstance = new ethers.Contract(
      contractAddress, contractAbi, signer
    );
    
    return { contractInstance, signer, provider };
  }

  async function vote() {
    try {
      setLoading(true);
      setError(null);
      
      if (!number || number === '') {
        throw new Error("Please select a candidate");
      }
      
      const { contractInstance } = await getContractInstance();
      
      console.log("Voting for candidate index:", number);
      const tx = await contractInstance.vote(number);
      console.log("Transaction sent:", tx.hash);
      
      await tx.wait();
      console.log("Vote submitted successfully!");
      
      // Refresh data after voting
      await Promise.all([
        canVote(),
        getCandidates()
      ]);
      
    } catch (err) {
      console.error("Error voting:", err);
      setError(`Failed to submit vote: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function canVote() {
    try {
      const { contractInstance, signer } = await getContractInstance();
      const address = await signer.getAddress();
      const voteStatus = await contractInstance.voters(address);
      console.log("Vote status for", address, ":", voteStatus);
      // Note: voters() returns true if already voted, so CanVote should be !voteStatus
      setCanVote(!voteStatus);
    } catch (err) {
      console.error("Error checking vote status:", err);
    }
  }

  async function getCandidates() {
    try {
      const { contractInstance } = await getContractInstance();
      const candidatesList = await contractInstance.getAllVotesOfCandiates();
      
      const formattedCandidates = candidatesList.map((candidate, index) => {
        return {
          index: index,
          name: candidate.name,
          voteCount: Number(candidate.voteCount) // Ethers v6: BigInt to Number
        }
      });
      
      setCandidates(formattedCandidates);
    } catch (err) {
      console.error("Error fetching candidates:", err);
      throw err;
    }
  }

  async function getCurrentStatus() {
    try {
      const { contractInstance } = await getContractInstance();
      const status = await contractInstance.getVotingStatus();
      console.log("Voting status:", status);
      setVotingStatus(status);
    } catch (err) {
      console.error("Error fetching voting status:", err);
      throw err;
    }
  }

  async function getRemainingTime() {
    try {
      const { contractInstance } = await getContractInstance();
      const time = await contractInstance.getRemainingTime();
      const timeInSeconds = Number(time); // Ethers v6: BigInt to Number
      setremainingTime(timeInSeconds);
    } catch (err) {
      console.error("Error fetching remaining time:", err);
      throw err;
    }
  }

  function handleAccountsChanged(accounts) {
    console.log("Accounts changed:", accounts);
    if (accounts.length > 0 && account !== accounts[0]) {
      setAccount(accounts[0]);
      setIsConnected(true);
    } else {
      setIsConnected(false);
      setAccount(null);
      setError(null);
    }
  }

  async function connectToMetamask() {
    if (window.ethereum) {
      try {
        setLoading(true);
        setError(null);
        
        // Ethers v6 syntax
        const provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(provider);
        
        // Request account access
        await window.ethereum.request({ method: 'eth_requestAccounts' });
        
        const signer = await provider.getSigner();
        const address = await signer.getAddress();
        setAccount(address);
        console.log("MetaMask Connected:", address);
        setIsConnected(true);
        
      } catch (err) {
        console.error("MetaMask connection error:", err);
        setError(`Failed to connect to MetaMask: ${err.message}`);
      } finally {
        setLoading(false);
      }
    } else {
      setError("MetaMask is not detected in the browser");
    }
  }

  function handleNumberChange(e) {
    setNumber(e.target.value);
  }

  // Show error state
  if (error) {
    return (
      <div className="App">
        <div className="error-container" style={{padding: '20px', textAlign: 'center', color: 'red'}}>
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => {
            setError(null);
            if (isConnected) {
              initializeContractData();
            }
          }}>Try Again</button>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="App">
        <div className="loading-container" style={{padding: '20px', textAlign: 'center'}}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      {votingStatus ? (
        isConnected ? (
          <Connected 
            account={account}
            candidates={candidates}
            remainingTime={remainingTime}
            number={number}
            handleNumberChange={handleNumberChange}
            voteFunction={vote}
            showButton={CanVote}
          />
        ) : (
          <Login connectWallet={connectToMetamask} />
        )
      ) : (
        <Finished />
      )}
    </div>
  );
}

export default App;