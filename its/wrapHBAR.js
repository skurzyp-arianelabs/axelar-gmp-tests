const { ethers } = require("hardhat");
require("dotenv").config();

const WHBAR_ADDRESS = "0xb1F616b8134F602c3Bb465fB5b5e6565cCAd37Ed"; // Testnet/Mainnet

const WHBAR_ABI = [
  "function deposit() payable",
  "function balanceOf(address) view returns (uint256)"
];

async function getSigner() {
  const [signer] = await ethers.getSigners();
  return signer;
}

async function wrap20HBAR() {
  const signer = await getSigner();
  const whbar = new ethers.Contract(WHBAR_ADDRESS, WHBAR_ABI, signer);

  // 20 HBAR → 20 * 10^18 weibars
  const amountWeibars = ethers.utils.parseUnits("20", 18);

  console.log("Wrapping 20 HBAR into WHBAR...");
  const tx = await whbar.deposit({ value: amountWeibars });
  console.log("Transaction Hash:", tx.hash);

  await tx.wait();
  console.log("✅ 20 HBAR successfully wrapped into WHBAR");

  // Show WHBAR balance
  const balance = await whbar.balanceOf(signer.address);
  console.log("Current WHBAR Balance (tinybars, 8 decimals):", balance.toString());
}

wrap20HBAR().catch((err) => {
  console.error(err);
  process.exit(1);
});
