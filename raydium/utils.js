"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.printSimulateInfo = exports.isValidCpmm = void 0;
var raydium_sdk_v2_1 = require("@raydium-io/raydium-sdk-v2");
var VALID_PROGRAM_ID = new Set([raydium_sdk_v2_1.CREATE_CPMM_POOL_PROGRAM.toBase58(), raydium_sdk_v2_1.DEV_CREATE_CPMM_POOL_PROGRAM.toBase58()]);
var isValidCpmm = function (id) { return VALID_PROGRAM_ID.has(id); };
exports.isValidCpmm = isValidCpmm;
var printSimulateInfo = function () {
    console.log('you can paste simulate tx string here: https://explorer.solana.com/tx/inspector and click simulate to check transaction status');
    console.log('if tx simulate successful but did not went through successfully after running execute(xxx), usually means your txs were expired, try set up higher priority fees');
    console.log('strongly suggest use paid rpcs would get you better performance');
};
exports.printSimulateInfo = printSimulateInfo;
