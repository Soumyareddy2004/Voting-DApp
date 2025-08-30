import React from "react";

const Connected = (props) => {
  // Helper function to format time
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  return (
    <div className="connected-container">
      <h1 className="conn-msg">Connected to MetaMask</h1>
      <p className="conn-account">Account: {props.account}</p>
      
      <div className="voting-info">
        <h2>Voting Status</h2>
        <p>Time remaining: {formatTime(props.remainingTime)}</p>
      </div>

      <div className="candidates-section">
        <h2>Candidates</h2>
        {props.candidates.map((candidate) => (
          <div key={candidate.index} className="candidate-card">
            <p><strong>{candidate.name}</strong></p>
            <p>Votes: {candidate.voteCount}</p>
          </div>
        ))}
      </div>

      <div className="voting-section">
        <h2>Cast Your Vote</h2>
        <select 
          value={props.number} 
          onChange={props.handleNumberChange}
          className="candidate-select"
        >
          <option value="">Select a candidate</option>
          {props.candidates.map((candidate) => (
            <option key={candidate.index} value={candidate.index}>
              {candidate.name}
            </option>
          ))}
        </select>
        
        {props.showButton ? (
          <button 
            className="vote-button" 
            onClick={props.voteFunction}
            disabled={!props.number}
          >
            Vote
          </button>
        ) : (
          <p className="voted-message">You have already voted!</p>
        )}
      </div>
    </div>
  );
};

export default Connected;