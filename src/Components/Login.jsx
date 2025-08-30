import React from "react";

const Login = (props) => {
  return (
    <div className="login-container">
      <h1 className="wel-msg">Welcome to Decentralized Voting App</h1>
      <button 
        className="loggin-butt" 
        onClick={props.connectWallet}
      >
        Connect to MetaMask
      </button>
    </div>
  );
};

export default Login;