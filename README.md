# eth-gas-helper

Simple helper for fetching and estimating Ethereum gas prices. Pulls data from the Etherscan gas oracle or any JSON-RPC endpoint.

## Install

```
npm install eth-gas-helper
```

## Usage

```js
const { fetchGasPrices, fetchGasPrice, estimateCost, gweiToWei, weiToEth } = require('eth-gas-helper');

// get gas prices from etherscan (no API key needed, but rate limited)
const prices = await fetchGasPrices();
console.log(prices); // { low: 30, average: 45, fast: 60 }

// or with an API key
const prices2 = await fetchGasPrices({ apiKey: 'YOUR_KEY' });

// get gas price from any RPC endpoint
const gwei = await fetchGasPrice(); // uses cloudflare-eth.com by default
const gwei2 = await fetchGasPrice('https://mainnet.infura.io/v3/YOUR_ID');

// estimate transaction cost
const ethCost = estimateCost(21000, 50); // 21k gas at 50 gwei
// => '0.001050000000000000'

// unit helpers
gweiToWei(20);   // '20000000000'
weiToEth('1000000000000000000'); // '1.000000000000000000'
```

## API

### `fetchGasPrices(opts?)`
Fetches gas prices from the Etherscan gas oracle. Returns `{ low, average, fast }` in Gwei.

Options:
- `apiKey` - Etherscan API key (optional, but recommended for production)

### `fetchGasPrice(rpcUrl?)`
Calls `eth_gasPrice` on a JSON-RPC endpoint. Returns the gas price in Gwei as a number. Defaults to `https://cloudflare-eth.com`.

### `estimateCost(gasLimit, gasPriceGwei)`
Returns the estimated transaction cost in ETH as a string.

### `gweiToWei(gwei)` / `weiToEth(wei)`
Unit conversion helpers. Both return strings.

## License

MIT
