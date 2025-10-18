import {
  ApiV3PoolInfoStandardItemCpmm,
  CpmmKeys,
  CpmmRpcData,
  CurveCalculator,
  TxVersion
} from '@raydium-io/raydium-sdk-v2';
import { initSdk } from './config';
import BN from 'bn.js';
import { isValidCpmm, printSimulateInfo } from './utils';
import { NATIVE_MINT } from '@solana/spl-token';
import { SystemProgram, PublicKey } from '@solana/web3.js';

export const swap = async () => {
  // @ts-ignore
  const raydium = await initSdk();

  // === CONFIG ===
  const poolId = '7JuwJuNU88gurFnyWeiyGKbFmExMWcmRZntn9imEzdny'; // SOL-USDC pool
  const totalInput = new BN(1000_000_000); // e.g., 1 SOL in lamports
  const feePercent = 1; // 1%  setup in config
  const feeRecipient = new PublicKey('EZ7HiVm2c3BdsoNV6vbLry1MbgvEZfPbn5zTdw6jYNBh'); // <-- Replace this
  const inputMint = NATIVE_MINT.toBase58(); // Native SOL
  // ==============

  console.log("111111111")
  // Calculate fee
  const feeAmount = totalInput.muln(feePercent).divn(100); // 1%
  const amountAfterFee = totalInput.sub(feeAmount);
  console.log(`Charging 1% fee (${feeAmount.toString()} lamports) to: ${feeRecipient.toBase58()}`);

  let poolInfo;
  let poolKeys;
  let rpcData;
  if (raydium.cluster === 'mainnet') {
    const data = await raydium.api.fetchPoolById({ ids: poolId });
    poolInfo = data[0];
    if (!isValidCpmm(poolInfo.programId)) throw new Error('Target pool is not CPMM');
    rpcData = await raydium.cpmm.getRpcPoolInfo(poolInfo.id, true);
  } else {
    const data = await raydium.cpmm.getPoolInfoFromRpc(poolId);
    poolInfo = data.poolInfo;
    poolKeys = data.poolKeys;
    rpcData = data.rpcData;
  }
  console.log("2222222222222222")

  if (inputMint !== poolInfo.mintA.address && inputMint !== poolInfo.mintB.address) {
    throw new Error('Input mint does not match pool');
  }

  const baseIn = inputMint === poolInfo.mintA.address;


  const swapResultwithoutFee = CurveCalculator.swap(
    totalInput,
    baseIn ? rpcData.baseReserve : rpcData.quoteReserve,
    baseIn ? rpcData.quoteReserve : rpcData.baseReserve,
    rpcData.configInfo?.tradeFeeRate
  );

  const swapResult = CurveCalculator.swap(
    amountAfterFee,
    baseIn ? rpcData.baseReserve : rpcData.quoteReserve,
    baseIn ? rpcData.quoteReserve : rpcData.baseReserve,
    rpcData.configInfo?.tradeFeeRate
  );
  console.log("Token Recieved for 1 sol without fee",swapResultwithoutFee.destinationAmountSwapped.toNumber())
  console.log("Token Recieved for 1 sol with fee",swapResult.destinationAmountSwapped.toNumber())
console.log("1 percent Fee in Sol deducted",feeAmount.toNumber())
  

  process.exit();
};

// Run the function
swap();
