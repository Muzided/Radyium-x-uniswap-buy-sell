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
  const totalInput = new BN(10000);
  const feePercent = 1; // 1%  setup in config
  const feeRecipient = new PublicKey('EZ7HiVm2c3BdsoNV6vbLry1MbgvEZfPbn5zTdw6jYNBh'); // <-- Replace this
  
  // ==============

  console.log("111111111")
  // // Calculate fee
  // const feeAmount = totalInput.muln(feePercent).divn(100); // 1%
  // const amountAfterFee = totalInput.sub(feeAmount);
  // console.log(`Charging 1% fee (${feeAmount.toString()} lamports) to: ${feeRecipient.toBase58()}`);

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

 

  const baseIn = poolInfo.mintB.address;

  const swapResult = CurveCalculator.swap(

    BN(totalInput),
    baseIn ? rpcData.baseReserve : rpcData.quoteReserve,
    baseIn ? rpcData.quoteReserve : rpcData.baseReserve,
    rpcData.configInfo?.tradeFeeRate
  );

  console.log('swapResult:', swapResult);
const solReceived = swapResult.destinationAmountSwapped;
const feeAmount = solReceived.muln(feePercent).divn(100); // 1% fee
console.log("Fee transferred",feeAmount)
  const result = await raydium.cpmm.swap({
    poolInfo,
    poolKeys,
    inputAmount: totalInput,
    swapResult,
    slippage: 0.001,
    baseIn,
    makeTxVersion: TxVersion.V0,
    connection: raydium.connection,
    wallet: raydium.wallet,
    computeBudgetConfig: {
      units: 600000,
      microLamports: 4659150,
    },
  });
  const transaction = result.transaction; // this is the Transaction object
  const feeInstruction = SystemProgram.transfer({

    fromPubkey: raydium?.owner?.publicKey,
    toPubkey: feeRecipient,
    lamports: feeAmount.toNumber(),
  });
  transaction.instructions.unshift(feeInstruction); // Inject fee instruction at beginning


  printSimulateInfo();

  // Set fee payer and recent blockhash
  const keypair = raydium.owner._owner;

  transaction.feePayer = keypair.publicKey;
  transaction.recentBlockhash = (await raydium.connection.getLatestBlockhash()).blockhash;
  transaction.sign(keypair);

  const txId = await raydium.connection.sendRawTransaction(transaction.serialize(), {
    skipPreflight: false,
  });

  console.log(`Transaction sent. Awaiting confirmation for: https://explorer.solana.com/tx/${txId}`);

  // Await confirmation
  const latestBlockhash = await raydium.connection.getLatestBlockhash();
  await raydium.connection.confirmTransaction({
    signature: txId,
    blockhash: latestBlockhash.blockhash,
    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
  }, 'confirmed');

  console.log(`✅ Transaction confirmed: https://explorer.solana.com/tx/${txId}`);
  process.exit();
};

// Run the function
swap();
