import React, { useMemo, useCallback } from 'react';
import { useTrading } from '../../contexts/TradingContext';
import { tradingEngine } from '../../utils/tradingEngine';
import './Portfolio.css';

const Portfolio = () => {
  const { portfolio = { balance: 10000, crypto: 0 }, currentPrice = 0, tradeHistory = [] } = useTrading();

  // Calculate portfolio metrics
  const portfolioMetrics = useMemo(() => {
    try {
      const totalValue = (portfolio?.balance || 0) + ((portfolio?.crypto || 0) * currentPrice);
      const initialBalance = 10000;
      const pnl = totalValue - initialBalance;
      const pnlPercentage = initialBalance > 0 ? (pnl / initialBalance) * 100 : 0;
    
    // Calculate average entry price
    let totalCryptoBought = 0;
    let totalCost = 0;
    
    tradeHistory.forEach(trade => {
      if (trade.side === 'buy') {
        totalCryptoBought += trade.amount;
        totalCost += (trade.price * trade.amount) + trade.fee;
      }
    });
    
    const averageEntryPrice = totalCryptoBought > 0 ? totalCost / totalCryptoBought : currentPrice;
    const unrealizedPnL = tradingEngine.calculatePnL(portfolio, averageEntryPrice, currentPrice);
    const unrealizedROI = tradingEngine.calculateROI(portfolio, averageEntryPrice, currentPrice);
    
    return {
      totalValue,
      pnl,
      pnlPercentage,
      averageEntryPrice,
      unrealizedPnL,
      unrealizedROI,
      totalCryptoBought,
      totalCost
    };
    } catch (error) {
      console.error('Error calculating portfolio metrics:', error);
      return {
        totalValue: portfolio?.balance || 10000,
        pnl: 0,
        pnlPercentage: 0,
        averageEntryPrice: currentPrice,
        unrealizedPnL: 0,
        unrealizedROI: 0,
        totalCryptoBought: 0,
        totalCost: 0
      };
    }
  }, [portfolio, currentPrice, tradeHistory]);

  // Calculate asset allocation
  const assetAllocation = useMemo(() => {
    try {
      const totalValue = portfolioMetrics.totalValue || 0;
      const cryptoValue = (portfolio?.crypto || 0) * currentPrice;
      const cashPercentage = totalValue > 0 ? ((portfolio?.balance || 0) / totalValue) * 100 : 0;
      const cryptoPercentage = totalValue > 0 ? (cryptoValue / totalValue) * 100 : 0;
      
      return {
        cash: { value: portfolio?.balance || 0, percentage: cashPercentage },
        crypto: { value: cryptoValue, percentage: cryptoPercentage }
      };
    } catch (error) {
      console.error('Error calculating asset allocation:', error);
      return {
        cash: { value: portfolio?.balance || 10000, percentage: 100 },
        crypto: { value: 0, percentage: 0 }
      };
    }
  }, [portfolio, currentPrice, portfolioMetrics.totalValue]);

  // Recent trades summary
  const recentTrades = useMemo(() => {
    try {
      return (tradeHistory || []).slice(0, 10).map(trade => ({
        ...trade,
        time: trade?.timestamp?.toLocaleTimeString() || '',
        priceFormatted: (trade?.price || 0).toFixed(2),
        amountFormatted: (trade?.amount || 0).toFixed(6),
        totalFormatted: ((trade?.price || 0) * (trade?.amount || 0)).toFixed(2)
      }));
    } catch (error) {
      console.error('Error processing recent trades:', error);
      return [];
    }
  }, [tradeHistory]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const formatPercentage = (value) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  return (
    <div className="portfolio">
      <div className="portfolio-header">
        <h3>Portfolio Overview</h3>
      </div>

      <div className="portfolio-metrics">
        <div className="metric-card total-value">
          <div className="metric-label">Total Value</div>
          <div className="metric-value">{formatCurrency(portfolioMetrics.totalValue)}</div>
        </div>

        <div className={`metric-card pnl ${portfolioMetrics.pnl >= 0 ? 'positive' : 'negative'}`}>
          <div className="metric-label">Total P&L</div>
          <div className="metric-value">
            {formatCurrency(portfolioMetrics.pnl)}
            <span className="percentage">
              {formatPercentage(portfolioMetrics.pnlPercentage)}
            </span>
          </div>
        </div>

        <div className={`metric-card unrealized ${portfolioMetrics.unrealizedPnL >= 0 ? 'positive' : 'negative'}`}>
          <div className="metric-label">Unrealized P&L</div>
          <div className="metric-value">
            {formatCurrency(portfolioMetrics.unrealizedPnL)}
            <span className="percentage">
              {formatPercentage(portfolioMetrics.unrealizedROI)}
            </span>
          </div>
        </div>
      </div>

      <div className="asset-allocation">
        <h4>Asset Allocation</h4>
        <div className="allocation-chart">
          <div className="allocation-bar">
            <div 
              className="allocation-segment cash"
              style={{ width: `${assetAllocation.cash.percentage}%` }}
            >
              <span className="allocation-label">
                Cash {assetAllocation.cash.percentage.toFixed(1)}%
              </span>
            </div>
            <div 
              className="allocation-segment crypto"
              style={{ width: `${assetAllocation.crypto.percentage}%` }}
            >
              <span className="allocation-label">
                Crypto {assetAllocation.crypto.percentage.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
        
        <div className="allocation-details">
          <div className="allocation-item">
            <span className="item-label">Cash Balance:</span>
            <span className="item-value">{formatCurrency(assetAllocation.cash.value)}</span>
          </div>
          <div className="allocation-item">
            <span className="item-label">Crypto Holdings:</span>
            <span className="item-value">
              {portfolio.crypto.toFixed(6)} BTC
            </span>
          </div>
          <div className="allocation-item">
            <span className="item-label">Crypto Value:</span>
            <span className="item-value">{formatCurrency(assetAllocation.crypto.value)}</span>
          </div>
          <div className="allocation-item">
            <span className="item-label">Avg Entry Price:</span>
            <span className="item-value">{formatCurrency(portfolioMetrics.averageEntryPrice)}</span>
          </div>
        </div>
      </div>

      <div className="recent-trades">
        <h4>Recent Trades</h4>
        {recentTrades.length > 0 ? (
          <div className="trades-list">
            {recentTrades.map((trade, index) => (
              <div key={trade.id || index} className={`trade-item ${trade.side}`}>
                <div className="trade-time">{trade.time}</div>
                <div className="trade-side">
                  <span className={`side-badge ${trade.side}`}>
                    {trade.side.toUpperCase()}
                  </span>
                </div>
                <div className="trade-details">
                  <span className="trade-amount">{trade.amountFormatted}</span>
                  <span className="trade-price">@ {trade.priceFormatted}</span>
                </div>
                <div className="trade-total">{trade.totalFormatted}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-trades">
            <div className="no-trades-text">No recent trades</div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Portfolio;
