import React, { useMemo, useCallback } from 'react';
import { useTrading } from '../../contexts/TradingContext';
import VirtualList from '../VirtualList/VirtualList';
import './TradeHistory.css';

const TradeHistory = () => {
  const { tradeHistory } = useTrading();

  // Process trade history data
  const processedTrades = useMemo(() => {
    return tradeHistory.map((trade, index) => ({
      ...trade,
      id: trade.id || index,
      time: trade.timestamp.toLocaleTimeString(),
      date: trade.timestamp.toLocaleDateString(),
      priceFormatted: trade.price.toFixed(2),
      amountFormatted: trade.amount.toFixed(6),
      totalFormatted: (trade.price * trade.amount).toFixed(2),
      feeFormatted: trade.fee.toFixed(4)
    }));
  }, [tradeHistory]);

  // Render trade row
  const renderTradeRow = useCallback((index) => {
    const trade = processedTrades[index];
    if (!trade) return null;

    return (
      <div className={`trade-row ${trade.side}`}>
        <div className="trade-time">{trade.time}</div>
        <div className="trade-side">
          <span className={`side-badge ${trade.side}`}>
            {trade.side.toUpperCase()}
          </span>
        </div>
        <div className="trade-price">{trade.priceFormatted}</div>
        <div className="trade-amount">{trade.amountFormatted}</div>
        <div className="trade-total">{trade.totalFormatted}</div>
        <div className="trade-fee">{trade.feeFormatted}</div>
      </div>
    );
  }, [processedTrades]);

  // Calculate statistics
  const statistics = useMemo(() => {
    if (processedTrades.length === 0) {
      return {
        totalTrades: 0,
        totalVolume: 0,
        totalFees: 0,
        buyTrades: 0,
        sellTrades: 0
      };
    }

    const buyTrades = processedTrades.filter(t => t.side === 'buy').length;
    const sellTrades = processedTrades.filter(t => t.side === 'sell').length;
    const totalVolume = processedTrades.reduce((sum, trade) => sum + (trade.price * trade.amount), 0);
    const totalFees = processedTrades.reduce((sum, trade) => sum + trade.fee, 0);

    return {
      totalTrades: processedTrades.length,
      totalVolume,
      totalFees,
      buyTrades,
      sellTrades
    };
  }, [processedTrades]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="trade-history">
      <div className="trade-history-header">
        <h3>Trade History</h3>
        <div className="trade-stats">
          <div className="stat-item">
            <span className="stat-label">Total:</span>
            <span className="stat-value">{statistics.totalTrades}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Volume:</span>
            <span className="stat-value">{formatCurrency(statistics.totalVolume)}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Fees:</span>
            <span className="stat-value">{formatCurrency(statistics.totalFees)}</span>
          </div>
        </div>
      </div>

      <div className="trade-summary">
        <div className="summary-item buy">
          <span className="summary-label">Buy Trades:</span>
          <span className="summary-value">{statistics.buyTrades}</span>
        </div>
        <div className="summary-item sell">
          <span className="summary-label">Sell Trades:</span>
          <span className="summary-value">{statistics.sellTrades}</span>
        </div>
      </div>

      <div className="trade-history-content">
        <div className="trade-header">
          <div className="header-time">Time</div>
          <div className="header-side">Side</div>
          <div className="header-price">Price</div>
          <div className="header-amount">Amount</div>
          <div className="header-total">Total</div>
          <div className="header-fee">Fee</div>
        </div>

        {processedTrades.length > 0 ? (
          <div className="trades-container">
            <VirtualList
              items={processedTrades}
              itemHeight={32}
              itemRenderer={renderTradeRow}
              height={400}
              overscan={10}
            />
          </div>
        ) : (
          <div className="no-trades">
            <div className="no-trades-icon">📊</div>
            <div className="no-trades-text">No trades yet</div>
            <div className="no-trades-subtext">Start trading to see your history here</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeHistory;
