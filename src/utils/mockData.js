export const generateMockData = (count) => {
  const data = [];
  const now = new Date();
  let basePrice = 45000 + Math.random() * 5000;
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 60000); // 1 minute intervals
    
    const volatility = 0.02; // 2% volatility
    const trend = Math.sin(i * 0.01) * 0.001; // Slight trend
    
    const open = basePrice;
    const change = (Math.random() - 0.5) * basePrice * volatility + trend * basePrice;
    const close = basePrice + change;
    const high = Math.max(open, close) + Math.random() * basePrice * 0.005;
    const low = Math.min(open, close) - Math.random() * basePrice * 0.005;
    const volume = Math.random() * 1000 + 100;
    
    data.push({
      timestamp,
      open: Math.max(0.01, open),
      high: Math.max(0.01, high),
      low: Math.max(0.01, low),
      close: Math.max(0.01, close),
      volume: Math.max(0.01, volume)
    });
    
    basePrice = close;
  }
  
  return data;
};

export const generateHistoricalData = (days) => {
  const data = [];
  const now = new Date();
  let basePrice = 45000 + Math.random() * 5000;
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    
    const volatility = 0.05; // 5% daily volatility
    const trend = Math.sin(i * 0.1) * 0.002;
    
    const open = basePrice;
    const change = (Math.random() - 0.5) * basePrice * volatility + trend * basePrice;
    const close = basePrice + change;
    const high = Math.max(open, close) + Math.random() * basePrice * 0.02;
    const low = Math.min(open, close) - Math.random() * basePrice * 0.02;
    const volume = Math.random() * 10000 + 1000;
    
    data.push({
      timestamp: date,
      open: Math.max(0.01, open),
      high: Math.max(0.01, high),
      low: Math.max(0.01, low),
      close: Math.max(0.01, close),
      volume: Math.max(0.01, volume)
    });
    
    basePrice = close;
  }
  
  return data;
};

export const symbols = [
  { symbol: 'BTC/USDT', name: 'Bitcoin', baseAsset: 'BTC', quoteAsset: 'USDT' },
  { symbol: 'ETH/USDT', name: 'Ethereum', baseAsset: 'ETH', quoteAsset: 'USDT' },
  { symbol: 'BNB/USDT', name: 'Binance Coin', baseAsset: 'BNB', quoteAsset: 'USDT' },
  { symbol: 'ADA/USDT', name: 'Cardano', baseAsset: 'ADA', quoteAsset: 'USDT' },
  { symbol: 'SOL/USDT', name: 'Solana', baseAsset: 'SOL', quoteAsset: 'USDT' },
  { symbol: 'XRP/USDT', name: 'Ripple', baseAsset: 'XRP', quoteAsset: 'USDT' },
  { symbol: 'DOT/USDT', name: 'Polkadot', baseAsset: 'DOT', quoteAsset: 'USDT' },
  { symbol: 'DOGE/USDT', name: 'Dogecoin', baseAsset: 'DOGE', quoteAsset: 'USDT' }
];

export const timeframes = [
  { value: '1m', label: '1 Minute', seconds: 60 },
  { value: '5m', label: '5 Minutes', seconds: 300 },
  { value: '15m', label: '15 Minutes', seconds: 900 },
  { value: '1h', label: '1 Hour', seconds: 3600 },
  { value: '4h', label: '4 Hours', seconds: 14400 },
  { value: '1d', label: '1 Day', seconds: 86400 }
];
