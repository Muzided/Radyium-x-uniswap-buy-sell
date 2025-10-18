// buyToken.js
require('dotenv').config();
const { ethers } = require('ethers');
const { UNISWAP_V2_ROUTER_ADDRESS } = require('./constants');
console.log(process.env.RPC_URL)
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const routerAbi = [
  'function swapExactETHForTokens(uint amountOutMin, address[] calldata path, address to, uint deadline) payable returns (uint[] memory amounts)'
];

async function buyToken() {
  const tokenAddress = '0xaa07f88c782046a2e9a591c77e9e70090a4d247c'; // DAI
  // const tokenAddress = '0x6B175474E89094C44Da98b954EedeAC495271d0F'; // DAI
  const amountInETH = ethers.parseEther('0.00001'); // 0.01 ETH

  const uniswap = new ethers.Contract(UNISWAP_V2_ROUTER_ADDRESS, routerAbi, wallet);
// console.log(uniswap,"  ",amountInETH)
  // return
  const tx = await uniswap.swapExactETHForTokens(
    0, // minimum amount of tokens (no slippage protection)
    ['0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', tokenAddress], // WETH -> DAI
    wallet.address,
    Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes deadline
    { value: amountInETH }
  );

  console.log('Buy TX hash:', tx.hash);
}

buyToken().catch(console.error);
