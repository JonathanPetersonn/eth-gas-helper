'use strict';

const { fetchGasPrices, fetchGasPrice } = require('./lib/provider');
const { gweiToWei, weiToEth, estimateCost } = require('./lib/utils');

module.exports = {
  fetchGasPrices,
  fetchGasPrice,
  gweiToWei,
  weiToEth,
  estimateCost,
};
