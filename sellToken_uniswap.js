// sellToken.js
require('dotenv').config();
const { ethers } = require('ethers');
const { UNISWAP_V2_ROUTER_ADDRESS, WETH_ADDRESS } = require('./constants');

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const routerAbi = [
  'function swapExactTokensForETH(uint amountIn, uint amountOutMin, address[] calldata path, address to, uint deadline) returns (uint[] memory amounts)'
];
const erc20Abi = [
  'function approve(address spender, uint256 amount) public returns (bool)'
];

async function sellToken() {
  const tokenAddress = '0xaa07f88c782046a2e9a591c77e9e70090a4d247c'; // DAI
  const amountIn = ethers.parseUnits('500', 18); // 10 DAI

  const tokenContract = new ethers.Contract(tokenAddress, erc20Abi, wallet);

  // Approve the router to spend your tokens
  const approveTx = await tokenContract.approve(UNISWAP_V2_ROUTER_ADDRESS, amountIn);
  await approveTx.wait();

  const uniswap = new ethers.Contract(UNISWAP_V2_ROUTER_ADDRESS, routerAbi, wallet);

  const tx = await uniswap.swapExactTokensForETH(
    amountIn,
    0, // min amount of ETH
    [tokenAddress, WETH_ADDRESS], // DAI -> WETH -> ETH
    wallet.address,
    Math.floor(Date.now() / 1000) + 60 * 10
  );

  console.log('Sell TX hash:', tx.hash);
}

sellToken().catch(console.error);
