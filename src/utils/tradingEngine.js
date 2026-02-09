export const tradingEngine = {
  // Order matching engine
  placeOrder(order, portfolio) {
    try {
      const fee = 0.001; // 0.1% trading fee
      
      if (order.type === 'market') {
        return this.executeMarketOrder(order, portfolio, fee);
      } else if (order.type === 'limit') {
        return this.executeLimitOrder(order, portfolio, fee);
      } else if (order.type === 'stop-loss') {
        return this.executeStopLossOrder(order, portfolio, fee);
      } else if (order.type === 'take-profit') {
        return this.executeTakeProfitOrder(order, portfolio, fee);
      }
      
      return { success: false, error: 'Invalid order type' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  executeMarketOrder(order, portfolio, fee) {
    const { side, amount } = order;
    const estimatedPrice = this.getMarketPrice(side);
    const totalCost = amount * estimatedPrice;
    const feeAmount = totalCost * fee;
    
    if (side === 'buy') {
      if (portfolio.balance < totalCost + feeAmount) {
        return { success: false, error: 'Insufficient balance' };
      }
      
      const newBalance = portfolio.balance - (totalCost + feeAmount);
      const newCrypto = portfolio.crypto + amount;
      
      return {
        success: true,
        order: { ...order, id: this.generateOrderId(), status: 'filled', price: estimatedPrice },
        newPortfolio: { balance: newBalance, crypto: newCrypto },
        trade: {
          id: this.generateTradeId(),
          symbol: order.symbol,
          side: 'buy',
          amount,
          price: estimatedPrice,
          fee: feeAmount,
          timestamp: new Date()
        }
      };
    } else {
      if (portfolio.crypto < amount) {
        return { success: false, error: 'Insufficient crypto balance' };
      }
      
      const newBalance = portfolio.balance + (totalCost - feeAmount);
      const newCrypto = portfolio.crypto - amount;
      
      return {
        success: true,
        order: { ...order, id: this.generateOrderId(), status: 'filled', price: estimatedPrice },
        newPortfolio: { balance: newBalance, crypto: newCrypto },
        trade: {
          id: this.generateTradeId(),
          symbol: order.symbol,
          side: 'sell',
          amount,
          price: estimatedPrice,
          fee: feeAmount,
          timestamp: new Date()
        }
      };
    }
  },

  executeLimitOrder(order, portfolio, fee) {
    const { side, amount, price } = order;
    const totalCost = amount * price;
    const feeAmount = totalCost * fee;
    
    if (side === 'buy') {
      if (portfolio.balance < totalCost + feeAmount) {
        return { success: false, error: 'Insufficient balance' };
      }
      
      return {
        success: true,
        order: { ...order, id: this.generateOrderId(), status: 'open' },
        newPortfolio: portfolio
      };
    } else {
      if (portfolio.crypto < amount) {
        return { success: false, error: 'Insufficient crypto balance' };
      }
      
      return {
        success: true,
        order: { ...order, id: this.generateOrderId(), status: 'open' },
        newPortfolio: portfolio
      };
    }
  },

  executeStopLossOrder(order, portfolio, fee) {
    // For demo purposes, treat as market order
    return this.executeMarketOrder({ ...order, type: 'market' }, portfolio, fee);
  },

  executeTakeProfitOrder(order, portfolio, fee) {
    // For demo purposes, treat as market order
    return this.executeMarketOrder({ ...order, type: 'market' }, portfolio, fee);
  },

  cancelOrder(orderId, orders) {
    const order = orders.find(o => o.id === orderId);
    if (!order) {
      return { success: false, error: 'Order not found' };
    }
    
    if (order.status === 'filled') {
      return { success: false, error: 'Cannot cancel filled order' };
    }
    
    return { success: true };
  },

  generateOrderBook() {
    const basePrice = 45000 + Math.random() * 5000;
    const bids = [];
    const asks = [];
    
    // Generate bids (buy orders)
    for (let i = 0; i < 20; i++) {
      const price = basePrice - (i + 1) * 10;
      const amount = Math.random() * 2 + 0.1;
      bids.push({ price, amount, total: price * amount });
    }
    
    // Generate asks (sell orders)
    for (let i = 0; i < 20; i++) {
      const price = basePrice + (i + 1) * 10;
      const amount = Math.random() * 2 + 0.1;
      asks.push({ price, amount, total: price * amount });
    }
    
    return { bids: bids.sort((a, b) => b.price - a.price), asks: asks.sort((a, b) => a.price - b.price) };
  },

  updateOrderBook(currentOrderBook) {
    const newOrderBook = { ...currentOrderBook };
    
    // Randomly update some orders
    if (Math.random() > 0.7) {
      const bidIndex = Math.floor(Math.random() * newOrderBook.bids.length);
      if (newOrderBook.bids[bidIndex]) {
        const amountChange = (Math.random() - 0.5) * 0.2;
        newOrderBook.bids[bidIndex].amount = Math.max(0.01, newOrderBook.bids[bidIndex].amount + amountChange);
        newOrderBook.bids[bidIndex].total = newOrderBook.bids[bidIndex].price * newOrderBook.bids[bidIndex].amount;
      }
    }
    
    if (Math.random() > 0.7) {
      const askIndex = Math.floor(Math.random() * newOrderBook.asks.length);
      if (newOrderBook.asks[askIndex]) {
        const amountChange = (Math.random() - 0.5) * 0.2;
        newOrderBook.asks[askIndex].amount = Math.max(0.01, newOrderBook.asks[askIndex].amount + amountChange);
        newOrderBook.asks[askIndex].total = newOrderBook.asks[askIndex].price * newOrderBook.asks[askIndex].amount;
      }
    }
    
    return newOrderBook;
  },

  updateOrderBookAfterTrade(orderBook, trade) {
    if (!trade) return orderBook;
    
    const newOrderBook = { ...orderBook };
    
    // Remove filled orders from order book (simplified)
    if (trade.side === 'buy') {
      newOrderBook.asks = newOrderBook.asks.map(ask => {
        if (ask.price <= trade.price) {
          const remainingAmount = ask.amount - trade.amount;
          return remainingAmount > 0 ? { ...ask, amount: remainingAmount, total: ask.price * remainingAmount } : null;
        }
        return ask;
      }).filter(Boolean);
    } else {
      newOrderBook.bids = newOrderBook.bids.map(bid => {
        if (bid.price >= trade.price) {
          const remainingAmount = bid.amount - trade.amount;
          return remainingAmount > 0 ? { ...bid, amount: remainingAmount, total: bid.price * remainingAmount } : null;
        }
        return bid;
      }).filter(Boolean);
    }
    
    return newOrderBook;
  },

  getMarketPrice(side) {
    // Simulate market price with slippage
    const basePrice = 45000 + Math.random() * 5000;
    const slippage = side === 'buy' ? 0.001 : -0.001; // 0.1% slippage
    return basePrice * (1 + slippage);
  },

  generateOrderId() {
    return 'order_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  generateTradeId() {
    return 'trade_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  // P&L Calculation
  calculatePnL(portfolio, entryPrice, currentPrice) {
    if (!portfolio.crypto || !entryPrice) return 0;
    
    const currentValue = portfolio.crypto * currentPrice;
    const initialValue = portfolio.crypto * entryPrice;
    return currentValue - initialValue;
  },

  calculateROI(portfolio, entryPrice, currentPrice) {
    if (!entryPrice) return 0;
    return ((currentPrice - entryPrice) / entryPrice) * 100;
  }
};
