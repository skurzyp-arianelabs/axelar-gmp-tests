const hre = require("hardhat");
const crypto = require("crypto");
const {
  AxelarQueryAPI,
  Environment,
  EvmChain,
  GasToken,
} = require("@axelar-network/axelarjs-sdk");
const { ethers } = require("hardhat");
const interchainTokenServiceContractABI = require("./utils/interchainTokenServiceABI");
const interchainTokenFactoryContractABI = require("./utils/interchainTokenFactoryABI");
const customTokenContractABI = require("./utils/customTokenABI");


/*
 * This file was created based on the following tutorial:
 * https://docs.axelar.dev/dev/send-tokens/interchain-tokens/developer-guides/programmatically-create-a-canonical-token
 * To create an ERC-20 token use: `../src/its-erc.sol`
 * Make sure to deploy it on the source chain first and use its address below as `customTokenAddress`
 */

const MINT_BURN = 0;
const LOCK_UNLOCK = 2;

// Addresses on mainnet/testnet
const interchainTokenServiceContractAddress =
    "0xB5FB4BE02232B1bBA4dC8f81dc24C26980dE9e3C";
const interchainTokenFactoryContractAddress =
    "0x83a93500d23Fbc3e82B410aD07A6a9F7A0670D66";
const customTokenAddress = "0xc9F3C1da655e6236fCcFe3356AeF9070384D1BF4"; // token on avalanche (new)



async function getSigner() {
  const [signer] = await ethers.getSigners();
  return signer;
}


async function getContractInstance(contractAddress, contractABI, signer) {
  return new ethers.Contract(contractAddress, contractABI, signer);
}

// Register Canonical Interchain Token to the BSC chain.
async function registerCanonicalInterchainToken() {
  // Get a signer to sign the transaction
  const signer = await getSigner();

  // Create contract instances
  const interchainTokenFactoryContract = await getContractInstance(
      interchainTokenFactoryContractAddress,
      interchainTokenFactoryContractABI,
      signer,
  );
  const interchainTokenServiceContract = await getContractInstance(
      interchainTokenServiceContractAddress,
      interchainTokenServiceContractABI,
      signer,
  );

  // Register a new Canonical Interchain Token
  const deployTxData =
      await interchainTokenFactoryContract.registerCanonicalInterchainToken(
          customTokenAddress, // Your token address
      );

  // Retrieve the token ID of the newly registered token
  const tokenId =
      await interchainTokenFactoryContract.canonicalInterchainTokenId(
          customTokenAddress,
      );

  const expectedTokenManagerAddress =
      await interchainTokenServiceContract.tokenManagerAddress(tokenId);

  console.log(
      `
  Transaction Hash: ${deployTxData.hash},
  Token ID: ${tokenId},
  Expected Token Manager Address: ${expectedTokenManagerAddress},
     `,
  );
}

async function main() {
  const functionName = process.env.FUNCTION_NAME;
  switch (functionName) {
    case "registerCanonicalInterchainToken":
      await registerCanonicalInterchainToken();
      break;
    case "deployRemoteCanonicalInterchainToken":
      await deployRemoteCanonicalInterchainToken();
      break;
    default:
      console.error(`Unknown function: ${functionName}`);
      process.exitCode = 1;
      return;
  }
}

const api = new AxelarQueryAPI({ environment: Environment.TESTNET });

// Estimate gas costs.
// AXELAR SDK does not support Hedera yet, so this is just a placeholder.
// this can be used to estimate gas for supported pairs of chains f.e. Avalanche and Optimism
async function gasEstimator() {
  const gas = await api.estimateGasFee(
      EvmChain.AVALANCHE,
      'Hedera',
      GasToken.ETH,
      700000,
      1.1,
  );

  return ethers.BigNumber.from(gas); // ensure it’s a BigNumber
}

// deployRemoteCanonicalInterchainToken: On Avalanche Fuji
async function deployRemoteCanonicalInterchainToken() {
  // Get a signer for authorizing transactions
  const signer = await getSigner();

  // Get contract for remote deployment
  const interchainTokenFactoryContract = await getContractInstance(
      interchainTokenFactoryContractAddress,
      interchainTokenFactoryContractABI,
      signer,
  );

  // Estimate gas fees - we are using a hardcoded value for now
  // const gasAmount = await gasEstimator();
  const gasAmount = ethers.utils.parseUnits("0.01", "ether"); // 0.01 AVAX
  // const gasAmount = ethers.utils.parseUnits("1", "ether"); // 1 HBAR


  // Execute the transaction with  HEDERA TX
  const txn = await interchainTokenFactoryContract[
      "deployRemoteCanonicalInterchainToken(address,string,uint256)"
      ](
      customTokenAddress,
      "hedera",
      gasAmount,
      {
        value: gasAmount,
      },
  );

  console.log(`Transaction Hash: ${txn.hash}`);
}


main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});