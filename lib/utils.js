'use strict';

/**
 * Convert gwei to wei
 */
function gweiToWei(gwei) {
  // 1 gwei = 1e9 wei
  const val = Number(gwei) * 1e9;
  return val.toFixed(0);
}

/**
 * Convert wei to eth
 */
const weiToEth = function(wei) {
  const val = Number(wei) / 1e18;
  return val.toFixed(18);
};

// estimate the cost of a transaction in ETH
function estimateCost(gasLimit, gasPriceGwei) {
  const weiCost = Number(gasLimit) * Number(gasPriceGwei) * 1e9;
  return (weiCost / 1e18).toFixed(18);
}

module.exports = { gweiToWei, weiToEth, estimateCost };
