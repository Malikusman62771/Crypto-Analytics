import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useTrading } from '../../contexts/TradingContext';
import './OrderPanel.css';

const OrderPanel = ({ onClose }) => {
  const { currentPrice = 0, selectedSymbol = 'BTC/USDT', placeOrder, portfolio = { balance: 10000, crypto: 0 } } = useTrading();
  const [orderType, setOrderType] = useState('market');
  const [orderSide, setOrderSide] = useState('buy');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderResult, setOrderResult] = useState(null);

  // Update price when current price changes for market orders
  useEffect(() => {
    try {
      if (orderType === 'market' && currentPrice > 0) {
        setPrice(currentPrice.toFixed(2));
      }
    } catch (error) {
      console.error('Error updating price:', error);
    }
  }, [currentPrice, orderType]);

  // Calculate total
  const total = useMemo(() => {
    try {
      const amountValue = parseFloat(amount) || 0;
      const priceValue = parseFloat(price) || 0;
      return amountValue * priceValue;
    } catch (error) {
      console.error('Error calculating total:', error);
      return 0;
    }
  }, [amount, price]);

  // Quick amount buttons
  const quickAmounts = [0.001, 0.01, 0.1, 0.5, 1];

  const handleQuickAmount = useCallback((value) => {
    try {
      setAmount(value.toString());
    } catch (error) {
      console.error('Error setting quick amount:', error);
    }
  }, []);

  const handleMaxAmount = useCallback(() => {
    try {
      const currentPriceValue = parseFloat(price) || currentPrice || 0;
      if (orderSide === 'buy') {
        const maxAmount = (portfolio?.balance || 0) / currentPriceValue;
        setAmount(maxAmount.toFixed(6));
      } else {
        setAmount((portfolio?.crypto || 0).toString());
      }
    } catch (error) {
      console.error('Error calculating max amount:', error);
    }
  }, [orderSide, portfolio, price, currentPrice]);

  const validateOrder = useCallback(() => {
    try {
      if (!amount || parseFloat(amount) <= 0) {
        return { valid: false, error: 'Please enter a valid amount' };
      }

      if (orderType !== 'market' && (!price || parseFloat(price) <= 0)) {
        return { valid: false, error: 'Please enter a valid price' };
      }

      if (orderSide === 'buy') {
        const requiredBalance = total * 1.001; // Including 0.1% fee
        if ((portfolio?.balance || 0) < requiredBalance) {
          return { valid: false, error: 'Insufficient balance' };
        }
      } else {
        if ((portfolio?.crypto || 0) < parseFloat(amount)) {
          return { valid: false, error: 'Insufficient crypto balance' };
        }
      }

      return { valid: true, error: null };
    } catch (error) {
      console.error('Error validating order:', error);
      return { valid: false, error: 'Validation error' };
    }
  }, [amount, price, orderType, orderSide, total, portfolio]);

  const handlePlaceOrder = useCallback(async () => {
    const validation = validateOrder();
    if (!validation.valid) {
      setOrderResult({ success: false, error: validation.error });
      setTimeout(() => setOrderResult(null), 3000);
      return;
    }

    setIsPlacingOrder(true);
    setOrderResult(null);

    try {
      const orderPrice = orderType === 'market' ? null : parseFloat(price);
      const result = await placeOrder(orderType, orderSide, parseFloat(amount), orderPrice);
      
      setOrderResult(result);
      
      if (result.success) {
        // Reset form
        setAmount('');
        if (orderType !== 'market') {
          setPrice('');
        }
      }
    } catch (error) {
      setOrderResult({ success: false, error: 'Failed to place order' });
    } finally {
      setIsPlacingOrder(false);
      setTimeout(() => setOrderResult(null), 5000);
    }
  }, [validateOrder, orderType, orderSide, amount, price, placeOrder]);

  const formatCurrency = (value) => {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value || 0);
    } catch (error) {
      console.error('Error formatting currency:', error, value);
      return '$0.00';
    }
  };

  return (
    <div className="order-panel">
      <div className="order-panel-header">
        <h3>Place Order</h3>
        <button className="close-btn" onClick={onClose} aria-label="Close order panel">
          ×
        </button>
      </div>

      <div className="order-panel-content">
        <div className="symbol-info">
          <span className="symbol">{selectedSymbol}</span>
          <span className="current-price">{formatCurrency(currentPrice)}</span>
        </div>

        <div className="order-type-selector">
          <div className="order-types">
            {['market', 'limit', 'stop-loss', 'take-profit'].map((type) => (
              <button
                key={type}
                className={`type-btn ${orderType === type ? 'active' : ''}`}
                onClick={() => setOrderType(type)}
              >
                {type.replace('-', ' ').toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="order-side-selector">
          <div className="order-sides">
            <button
              className={`side-btn buy ${orderSide === 'buy' ? 'active' : ''}`}
              onClick={() => setOrderSide('buy')}
            >
              Buy
            </button>
            <button
              className={`side-btn sell ${orderSide === 'sell' ? 'active' : ''}`}
              onClick={() => setOrderSide('sell')}
            >
              Sell
            </button>
          </div>
        </div>

        {orderType !== 'market' && (
          <div className="form-group">
            <label>Price (USDT)</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Enter price"
              step="0.01"
              min="0"
            />
          </div>
        )}

        <div className="form-group">
          <label>Amount (BTC)</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            step="0.000001"
            min="0"
          />
          <div className="quick-amounts">
            {quickAmounts.map((value) => (
              <button
                key={value}
                className="quick-amount-btn"
                onClick={() => handleQuickAmount(value)}
              >
                {value}
              </button>
            ))}
            <button className="quick-amount-btn max" onClick={handleMaxAmount}>
              MAX
            </button>
          </div>
        </div>

        <div className="order-summary">
          <div className="summary-row">
            <span>Est. Total:</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <div className="summary-row">
            <span>Fee (0.1%):</span>
            <span>{formatCurrency(total * 0.001)}</span>
          </div>
          <div className="summary-row total">
            <span>Total with Fee:</span>
            <span>{formatCurrency(total * 1.001)}</span>
          </div>
        </div>

        {orderResult && (
          <div className={`order-result ${orderResult.success ? 'success' : 'error'}`}>
            {orderResult.success ? '✓ Order placed successfully!' : `✗ ${orderResult.error}`}
          </div>
        )}

        <button
          className={`place-order-btn ${orderSide} ${isPlacingOrder ? 'loading' : ''}`}
          onClick={handlePlaceOrder}
          disabled={isPlacingOrder || !amount}
        >
          {isPlacingOrder ? 'Placing Order...' : `${orderSide.toUpperCase()} ${selectedSymbol.split('/')[0]}`}
        </button>

        <div className="balance-info">
          <div className="balance-item">
            <span>Available Balance:</span>
            <span>{formatCurrency(portfolio.balance)}</span>
          </div>
          <div className="balance-item">
            <span>Available BTC:</span>
            <span>{portfolio.crypto.toFixed(6)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPanel;
