'use strict';

const { expect } = require('chai');
const nock = require('nock');
const { fetchGasPrices, fetchGasPrice, gweiToWei, weiToEth, estimateCost } = require('../');

describe('utils', function () {
  describe('gweiToWei', function () {
    it('should convert gwei to wei', function () {
      expect(gweiToWei(1)).to.equal('1000000000');
      expect(gweiToWei(20)).to.equal('20000000000');
    });

    it('should handle decimal gwei', function () {
      expect(gweiToWei(1.5)).to.equal('1500000000');
    });

    it('should handle string input', function () {
      expect(gweiToWei('30')).to.equal('30000000000');
    });
  });

  describe('weiToEth', function () {
    it('should convert wei to eth', function () {
      expect(weiToEth('1000000000000000000')).to.equal('1.000000000000000000');
    });

    it('should handle small amounts', function () {
      expect(weiToEth('1000000000')).to.equal('0.000000001000000000');
    });
  });

  describe('estimateCost', function () {
    it('should estimate tx cost in ETH', function () {
      // 21000 gas * 50 gwei = 0.00105 ETH
      const cost = estimateCost(21000, 50);
      expect(cost).to.equal('0.001050000000000000');
    });

    it('should work with large gas limits', function () {
      const cost = estimateCost(200000, 100);
      expect(cost).to.equal('0.020000000000000000');
    });
  });
});

describe('provider', function () {
  afterEach(function () {
    nock.cleanAll();
  });

  describe('fetchGasPrices', function () {
    it('should return gas prices from etherscan', async function () {
      nock('https://api.etherscan.io')
        .get('/api')
        .query({ module: 'gastracker', action: 'gasoracle' })
        .reply(200, {
          status: '1',
          message: 'OK',
          result: {
            SafeGasPrice: '30',
            ProposeGasPrice: '45',
            FastGasPrice: '60',
          },
        });

      const prices = await fetchGasPrices();
      expect(prices.low).to.equal(30);
      expect(prices.average).to.equal(45);
      expect(prices.fast).to.equal(60);
    });

    it('should pass apiKey when provided', async function () {
      nock('https://api.etherscan.io')
        .get('/api')
        .query({ module: 'gastracker', action: 'gasoracle', apikey: 'testkey123' })
        .reply(200, {
          status: '1',
          message: 'OK',
          result: {
            SafeGasPrice: '25',
            ProposeGasPrice: '40',
            FastGasPrice: '55',
          },
        });

      const prices = await fetchGasPrices({ apiKey: 'testkey123' });
      expect(prices.low).to.equal(25);
    });

    it('should throw on API error', async function () {
      nock('https://api.etherscan.io')
        .get('/api')
        .query(true)
        .reply(200, {
          status: '0',
          message: 'NOTOK',
          result: null,
        });

      try {
        await fetchGasPrices();
        expect.fail('should have thrown');
      } catch (err) {
        expect(err.message).to.include('Etherscan API error');
      }
    });
  });

  describe('fetchGasPrice', function () {
    it('should return gas price from RPC in gwei', async function () {
      nock('https://cloudflare-eth.com')
        .post('/', {
          jsonrpc: '2.0',
          method: 'eth_gasPrice',
          params: [],
          id: 1,
        })
        .reply(200, {
          jsonrpc: '2.0',
          id: 1,
          result: '0x2e90edd000', // 200 gwei
        });

      const price = await fetchGasPrice();
      expect(price).to.equal(200);
    });

    it('should use custom RPC url', async function () {
      nock('https://my-node.example.com')
        .post('/')
        .reply(200, {
          jsonrpc: '2.0',
          id: 1,
          result: '0x12a05f200', // 5 gwei
        });

      const price = await fetchGasPrice('https://my-node.example.com');
      expect(price).to.equal(5);
    });
  });
});
