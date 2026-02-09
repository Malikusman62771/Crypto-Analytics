import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { useTrading } from '../../contexts/TradingContext';
import VirtualList from '../VirtualList/VirtualList';
import './OrderBook.css';

const OrderBook = () => {
  const { orderBook = { bids: [], asks: [] }, currentPrice = 0 } = useTrading();
  const [depth, setDepth] = useState(15);

  // Calculate spread and spread percentage
  const spread = useMemo(() => {
    try {
      if (orderBook?.bids?.length > 0 && orderBook?.asks?.length > 0) {
        const bestBid = orderBook.bids[0]?.price || 0;
        const bestAsk = orderBook.asks[0]?.price || 0;
        if (bestAsk > 0) {
          return {
            value: bestAsk - bestBid,
            percentage: ((bestAsk - bestBid) / bestAsk) * 100
          };
        }
      }
      return { value: 0, percentage: 0 };
    } catch (error) {
      console.error('Error calculating spread:', error);
      return { value: 0, percentage: 0 };
    }
  }, [orderBook]);

  // Calculate cumulative volumes for depth visualization
  const processedData = useMemo(() => {
    try {
      const bids = (orderBook?.bids || []).slice(0, depth).map((bid, index) => {
        const cumulative = (orderBook?.bids || []).slice(0, index + 1).reduce((sum, b) => sum + (b?.amount || 0), 0);
        return { ...bid, cumulative };
      });

      const asks = (orderBook?.asks || []).slice(0, depth).map((ask, index) => {
        const cumulative = (orderBook?.asks || []).slice(0, index + 1).reduce((sum, a) => sum + (a?.amount || 0), 0);
        return { ...ask, cumulative };
      });

      const maxCumulative = Math.max(
        ...bids.map(b => b?.cumulative || 0),
        ...asks.map(a => a?.cumulative || 0)
      );

      return { bids, asks, maxCumulative };
    } catch (error) {
      console.error('Error processing order book data:', error);
      return { bids: [], asks: [], maxCumulative: 0 };
    }
  }, [orderBook, depth]);

  // Render order book row
  const renderOrderRow = useCallback((item, type, index) => {
    if (!item) return null;
    
    const depthPercentage = processedData.maxCumulative > 0 ? (item.cumulative / processedData.maxCumulative) * 100 : 0;
    const isCurrentPrice = type === 'bid' 
      ? item.price <= currentPrice && (index === 0 || (orderBook?.bids?.[index - 1]?.price || 0) > currentPrice)
      : item.price >= currentPrice && (index === 0 || (orderBook?.asks?.[index - 1]?.price || 0) < currentPrice);

    return (
      <div
        key={`${type}-${index}`}
        className={`order-row ${type} ${isCurrentPrice ? 'current-price' : ''}`}
      >
        <div className="depth-bar" style={{ width: `${depthPercentage}%` }} />
        <div className="price">{(item.price || 0).toFixed(2)}</div>
        <div className="amount">{(item.amount || 0).toFixed(4)}</div>
        <div className="total">{(item.total || 0).toFixed(2)}</div>
        <div className="cumulative">{(item.cumulative || 0).toFixed(4)}</div>
      </div>
    );
  }, [processedData.maxCumulative, currentPrice, orderBook]);

  // Virtual list item renderer for bids
  const bidItemRenderer = useCallback((index) => {
    const bid = processedData.bids[index];
    return renderOrderRow(bid, 'bid', index);
  }, [processedData.bids, renderOrderRow]);

  // Virtual list item renderer for asks
  const askItemRenderer = useCallback((index) => {
    const ask = processedData.asks[index];
    return renderOrderRow(ask, 'ask', index);
  }, [processedData.asks, renderOrderRow]);

  const handleDepthChange = useCallback((newDepth) => {
    setDepth(newDepth);
  }, []);

  return (
    <div className="order-book">
      <div className="order-book-header">
        <h3>Order Book</h3>
        <div className="spread-info">
          <span className="spread-label">Spread:</span>
          <span className="spread-value">{spread.value.toFixed(2)}</span>
          <span className="spread-percentage">({spread.percentage.toFixed(3)}%)</span>
        </div>
      </div>

      <div className="depth-controls">
        <span className="depth-label">Depth:</span>
        {[10, 15, 20, 50].map((d) => (
          <button
            key={d}
            className={`depth-btn ${depth === d ? 'active' : ''}`}
            onClick={() => handleDepthChange(d)}
            aria-label={`Show ${d} levels`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="order-book-content">
        <div className="order-header">
          <div className="price">Price</div>
          <div className="amount">Amount</div>
          <div className="total">Total</div>
          <div className="cumulative">Cumulative</div>
        </div>

        <div className="order-section">
          <div className="section-header bids-header">
            <span>Bids</span>
            <span className="total-volume">
              Total: {processedData.bids.reduce((sum, bid) => sum + bid.amount, 0).toFixed(4)}
            </span>
          </div>
          
          <div className="orders-container bids-container">
            <VirtualList
              items={processedData.bids}
              itemHeight={24}
              itemRenderer={bidItemRenderer}
              height={300}
              overscan={5}
            />
          </div>
        </div>

        <div className="current-price-line">
          <span className="price-label">Current:</span>
          <span className="price-value">{currentPrice.toFixed(2)}</span>
        </div>

        <div className="order-section">
          <div className="section-header asks-header">
            <span>Asks</span>
            <span className="total-volume">
              Total: {processedData.asks.reduce((sum, ask) => sum + ask.amount, 0).toFixed(4)}
            </span>
          </div>
          
          <div className="orders-container asks-container">
            <VirtualList
              items={processedData.asks}
              itemHeight={24}
              itemRenderer={askItemRenderer}
              height={300}
              overscan={5}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderBook;
