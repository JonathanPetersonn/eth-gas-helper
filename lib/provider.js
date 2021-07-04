'use strict';

const axios = require('axios');

const ETHERSCAN_API = 'https://api.etherscan.io/api';
const DEFAULT_RPC = 'https://cloudflare-eth.com';

/**
 * Fetch gas prices from the Etherscan gas oracle.
 * Returns { low, average, fast } in Gwei.
 */
async function fetchGasPrices(opts) {
  const apiKey = (opts && opts.apiKey) ? opts.apiKey : undefined;

  const params = {
    module: 'gastracker',
    action: 'gasoracle',
  };
  if (apiKey) {
    params.apikey = apiKey;
  }

  const resp = await axios.get(ETHERSCAN_API, { params });

  const data = resp.data;
  if (data.status !== '1') {
    throw new Error('Etherscan API error: ' + (data.message || 'unknown'));
  }

  const result = data.result;
  return {
    low: Number(result.SafeGasPrice),
    average: Number(result.ProposeGasPrice),
    fast: Number(result.FastGasPrice),
  };
}

// TODO: maybe add support for other networks later
async function fetchGasPrice(rpcUrl) {
  const url = rpcUrl || DEFAULT_RPC;

  const resp = await axios.post(url, {
    jsonrpc: '2.0',
    method: 'eth_gasPrice',
    params: [],
    id: 1,
  });

  if (resp.data.error) {
    throw new Error('RPC error: ' + resp.data.error.message);
  }

  // result is hex wei, convert to gwei
  const weiHex = resp.data.result;
  const wei = parseInt(weiHex, 16);
  return wei / 1e9;
}

module.exports = { fetchGasPrices, fetchGasPrice };
