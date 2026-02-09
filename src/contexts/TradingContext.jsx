import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { tradingEngine } from '../utils/tradingEngine';
import { generateMockData } from '../utils/mockData';
import { storageManager } from '../utils/storageManager';

const TradingContext = createContext();

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
};

export const TradingProvider = ({ children }) => {
  const [priceData, setPriceData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [] });
  const [tradeHistory, setTradeHistory] = useState([]);
  const [portfolio, setPortfolio] = useState({ balance: 10000, crypto: 0 });
  const [orders, setOrders] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState('BTC/USDT');
  const [timeframe, setTimeframe] = useState('1m');

  // Initialize data
  useEffect(() => {
    const initializeData = async () => {
      try {
        // Load saved data from storage
        const savedData = await storageManager.loadTradingData();
        if (savedData) {
          setPortfolio(savedData.portfolio || { balance: 10000, crypto: 0 });
          setOrders(savedData.orders || []);
          setTradeHistory(savedData.tradeHistory || []);
        }

        // Generate initial mock data
        const mockData = generateMockData(500);
        if (mockData && mockData.length > 0) {
          setPriceData(mockData);
          setCurrentPrice(mockData[mockData.length - 1].close);
        }

        // Initialize order book
        if (tradingEngine && tradingEngine.generateOrderBook) {
          const initialOrderBook = tradingEngine.generateOrderBook();
          setOrderBook(initialOrderBook);
        }
      } catch (error) {
        console.error('Error initializing trading data:', error);
        // Set fallback values to prevent crashes
        const fallbackData = generateMockData(100);
        if (fallbackData && fallbackData.length > 0) {
          setPriceData(fallbackData);
          setCurrentPrice(fallbackData[fallbackData.length - 1].close || 45000);
        }
        setOrderBook({ bids: [], asks: [] });
      }
    };

    initializeData();
  }, []);

  // Real-time price simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setPriceData(prevData => {
        try {
          const newData = [...prevData];
          const lastCandle = newData[newData.length - 1];
          
          if (lastCandle) {
            const priceChange = (Math.random() - 0.5) * lastCandle.close * 0.001;
            const newPrice = Math.max(0.01, lastCandle.close + priceChange);
            
            // Update current candle or create new one
            const now = new Date();
            if (now.getTime() - lastCandle.timestamp.getTime() >= 60000) {
              // Create new candle
              newData.push({
                timestamp: now,
                open: lastCandle.close,
                high: Math.max(lastCandle.close, newPrice),
                low: Math.min(lastCandle.close, newPrice),
                close: newPrice,
                volume: Math.random() * 1000
              });
              
              // Keep only last 500 candles
              if (newData.length > 500) {
                newData.shift();
              }
            } else {
              // Update current candle
              newData[newData.length - 1] = {
                ...lastCandle,
                high: Math.max(lastCandle.high, newPrice),
                low: Math.min(lastCandle.low, newPrice),
                close: newPrice,
                volume: lastCandle.volume + Math.random() * 10
              };
            }
            
            setCurrentPrice(newPrice);
          }
          
          return newData;
        } catch (error) {
          console.error('Error updating price data:', error);
          return prevData; // Return previous data on error
        }
      });

      // Update order book
      try {
        setOrderBook(prev => {
          if (tradingEngine && tradingEngine.updateOrderBook) {
            return tradingEngine.updateOrderBook(prev);
          }
          return prev;
        });
      } catch (error) {
        console.error('Error updating order book:', error);
      }

    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Save data to storage
  useEffect(() => {
    const saveData = async () => {
      try {
        await storageManager.saveTradingData({
          portfolio,
          orders,
          tradeHistory
        });
      } catch (error) {
        console.error('Error saving trading data:', error);
      }
    };

    const timeoutId = setTimeout(saveData, 1000);
    return () => clearTimeout(timeoutId);
  }, [portfolio, orders, tradeHistory]);

  const placeOrder = useCallback((orderType, side, amount, price = null) => {
    try {
      if (!tradingEngine || !tradingEngine.placeOrder) {
        return { success: false, error: 'Trading engine not available' };
      }

      const result = tradingEngine.placeOrder({
        type: orderType,
        side,
        amount,
        price,
        symbol: selectedSymbol,
        timestamp: new Date()
      }, portfolio);

      if (result.success) {
        setPortfolio(result.newPortfolio);
        setOrders(prev => [...prev, result.order]);
        
        if (result.trade) {
          setTradeHistory(prev => [result.trade, ...prev]);
        }

        // Update order book
        try {
          setOrderBook(prev => {
            if (tradingEngine.updateOrderBookAfterTrade) {
              return tradingEngine.updateOrderBookAfterTrade(prev, result.trade);
            }
            return prev;
          });
        } catch (error) {
          console.error('Error updating order book after trade:', error);
        }

        return { success: true, order: result.order };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error placing order:', error);
      return { success: false, error: error.message || 'Failed to place order' };
    }
  }, [portfolio, selectedSymbol]);

  const cancelOrder = useCallback((orderId) => {
    try {
      if (!tradingEngine || !tradingEngine.cancelOrder) {
        return { success: false, error: 'Trading engine not available' };
      }

      const result = tradingEngine.cancelOrder(orderId, orders);
      if (result.success) {
        setOrders(prev => prev.filter(order => order.id !== orderId));
        return { success: true };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      return { success: false, error: error.message || 'Failed to cancel order' };
    }
  }, [orders]);

  const value = useMemo(() => ({
    priceData,
    currentPrice,
    orderBook,
    tradeHistory,
    portfolio,
    orders,
    selectedSymbol,
    timeframe,
    setSelectedSymbol,
    setTimeframe,
    placeOrder,
    cancelOrder
  }), [
    priceData,
    currentPrice,
    orderBook,
    tradeHistory,
    portfolio,
    orders,
    selectedSymbol,
    timeframe,
    placeOrder,
    cancelOrder
  ]);

  return (
    <TradingContext.Provider value={value}>
      {children}
    </TradingContext.Provider>
  );
};
