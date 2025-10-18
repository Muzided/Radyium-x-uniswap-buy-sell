"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.swap = void 0;
var raydium_sdk_v2_1 = require("@raydium-io/raydium-sdk-v2");
var config_1 = require("./config");
var bn_js_1 = require("bn.js");
var utils_1 = require("./utils");
var spl_token_1 = require("@solana/spl-token");
var web3_js_1 = require("@solana/web3.js");
var swap = function () { return __awaiter(void 0, void 0, void 0, function () {
    var raydium, poolId, totalInput, feePercent, feeRecipient, inputMint, feeAmount, amountAfterFee, poolInfo, poolKeys, rpcData, data, data, baseIn, swapResultwithoutFee, swapResult;
    var _a, _b;
    return __generator(this, function (_c) {
        switch (_c.label) {
            case 0: return [4 /*yield*/, (0, config_1.initSdk)()];
            case 1:
                raydium = _c.sent();
                poolId = '7JuwJuNU88gurFnyWeiyGKbFmExMWcmRZntn9imEzdny';
                totalInput = new bn_js_1.default(1000000000);
                feePercent = 1;
                feeRecipient = new web3_js_1.PublicKey('EZ7HiVm2c3BdsoNV6vbLry1MbgvEZfPbn5zTdw6jYNBh');
                inputMint = spl_token_1.NATIVE_MINT.toBase58();
                // ==============
                console.log("111111111");
                feeAmount = totalInput.muln(feePercent).divn(100);
                amountAfterFee = totalInput.sub(feeAmount);
                console.log("Charging 1% fee (".concat(feeAmount.toString(), " lamports) to: ").concat(feeRecipient.toBase58()));
                if (!(raydium.cluster === 'mainnet')) return [3 /*break*/, 4];
                return [4 /*yield*/, raydium.api.fetchPoolById({ ids: poolId })];
            case 2:
                data = _c.sent();
                poolInfo = data[0];
                if (!(0, utils_1.isValidCpmm)(poolInfo.programId))
                    throw new Error('Target pool is not CPMM');
                return [4 /*yield*/, raydium.cpmm.getRpcPoolInfo(poolInfo.id, true)];
            case 3:
                rpcData = _c.sent();
                return [3 /*break*/, 6];
            case 4: return [4 /*yield*/, raydium.cpmm.getPoolInfoFromRpc(poolId)];
            case 5:
                data = _c.sent();
                poolInfo = data.poolInfo;
                poolKeys = data.poolKeys;
                rpcData = data.rpcData;
                _c.label = 6;
            case 6:
                console.log("2222222222222222");
                if (inputMint !== poolInfo.mintA.address && inputMint !== poolInfo.mintB.address) {
                    throw new Error('Input mint does not match pool');
                }
                baseIn = inputMint === poolInfo.mintA.address;
                swapResultwithoutFee = raydium_sdk_v2_1.CurveCalculator.swap(totalInput, baseIn ? rpcData.baseReserve : rpcData.quoteReserve, baseIn ? rpcData.quoteReserve : rpcData.baseReserve, (_a = rpcData.configInfo) === null || _a === void 0 ? void 0 : _a.tradeFeeRate);
                swapResult = raydium_sdk_v2_1.CurveCalculator.swap(amountAfterFee, baseIn ? rpcData.baseReserve : rpcData.quoteReserve, baseIn ? rpcData.quoteReserve : rpcData.baseReserve, (_b = rpcData.configInfo) === null || _b === void 0 ? void 0 : _b.tradeFeeRate);
                console.log("Token Recieved for 1 sol without fee", swapResultwithoutFee.destinationAmountSwapped.toNumber());
                console.log("Token Recieved for 1 sol with fee", swapResult.destinationAmountSwapped.toNumber());
                console.log("1 percent Fee in Sol deducted", feeAmount.toNumber());
                process.exit();
                return [2 /*return*/];
        }
    });
}); };
exports.swap = swap;
// Run the function
(0, exports.swap)();
