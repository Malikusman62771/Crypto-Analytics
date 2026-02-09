import React, { useState, useCallback, useMemo } from 'react';
import { generateHistoricalData } from '../../utils/mockData';
import { storageManager } from '../../utils/storageManager';
import './Backtesting.css';

const Backtesting = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [strategy, setStrategy] = useState('ma-crossover');
  const [parameters, setParameters] = useState({
    shortMA: 10,
    longMA: 20,
    initialBalance: 10000
  });
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [savedResults, setSavedResults] = useState([]);

  // Load saved results on mount
  React.useEffect(() => {
    const loadSavedResults = async () => {
      const saved = await storageManager.loadBacktestResults();
      setSavedResults(saved);
    };
    loadSavedResults();
  }, []);

  // Set default dates
  React.useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 30);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  // Moving average crossover strategy
  const maCrossoverStrategy = useCallback((data, params) => {
    const { shortMA, longMA, initialBalance } = params;
    const trades = [];
    let balance = initialBalance;
    let crypto = 0;
    let position = null;

    for (let i = longMA; i < data.length; i++) {
      const shortMAValue = data.slice(i - shortMA + 1, i + 1).reduce((sum, d) => sum + d.close, 0) / shortMA;
      const longMAValue = data.slice(i - longMA + 1, i + 1).reduce((sum, d) => sum + d.close, 0) / longMA;
      const currentPrice = data[i].close;

      // Buy signal: short MA crosses above long MA
      if (shortMAValue > longMAValue && (!position || position.type === 'sell')) {
        if (position && position.type === 'sell') {
          // Close sell position
          const pnl = (position.entryPrice - currentPrice) * position.amount;
          balance += position.amount * position.entryPrice + pnl;
          trades.push({
            type: 'sell',
            entryPrice: position.entryPrice,
            exitPrice: currentPrice,
            amount: position.amount,
            pnl,
            timestamp: data[i].timestamp
          });
        }

        // Open buy position
        const amount = balance / currentPrice * 0.95; // Use 95% of balance
        balance -= amount * currentPrice;
        crypto += amount;
        position = { type: 'buy', entryPrice: currentPrice, amount };
      }
      // Sell signal: short MA crosses below long MA
      else if (shortMAValue < longMAValue && (!position || position.type === 'buy')) {
        if (position && position.type === 'buy') {
          // Close buy position
          const pnl = (currentPrice - position.entryPrice) * position.amount;
          balance += position.amount * currentPrice;
          trades.push({
            type: 'buy',
            entryPrice: position.entryPrice,
            exitPrice: currentPrice,
            amount: position.amount,
            pnl,
            timestamp: data[i].timestamp
          });
        }

        // Open sell position (shorting)
        const amount = balance / currentPrice * 0.95;
        position = { type: 'sell', entryPrice: currentPrice, amount };
      }
    }

    // Close final position
    if (position) {
      const finalPrice = data[data.length - 1].close;
      if (position.type === 'buy') {
        const pnl = (finalPrice - position.entryPrice) * position.amount;
        balance += position.amount * finalPrice;
        trades.push({
          type: 'buy',
          entryPrice: position.entryPrice,
          exitPrice: finalPrice,
          amount: position.amount,
          pnl,
          timestamp: data[data.length - 1].timestamp
        });
      } else {
        const pnl = (position.entryPrice - finalPrice) * position.amount;
        balance += position.amount * position.entryPrice + pnl;
        trades.push({
          type: 'sell',
          entryPrice: position.entryPrice,
          exitPrice: finalPrice,
          amount: position.amount,
          pnl,
          timestamp: data[data.length - 1].timestamp
        });
      }
    }

    const totalPnL = balance - initialBalance;
    const totalReturn = (totalPnL / initialBalance) * 100;
    const winningTrades = trades.filter(t => t.pnl > 0).length;
    const losingTrades = trades.filter(t => t.pnl < 0).length;
    const winRate = trades.length > 0 ? (winningTrades / trades.length) * 100 : 0;

    return {
      totalReturn,
      totalPnL,
      finalBalance: balance,
      trades,
      winRate,
      totalTrades: trades.length,
      winningTrades,
      losingTrades
    };
  }, []);

  // Run backtest
  const runBacktest = useCallback(async () => {
    if (!startDate || !endDate) {
      alert('Please select start and end dates');
      return;
    }

    setIsRunning(true);
    setResults(null);

    try {
      // Generate historical data
      const days = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
      const historicalData = generateHistoricalData(days);

      // Run strategy
      let strategyResults;
      switch (strategy) {
        case 'ma-crossover':
          strategyResults = maCrossoverStrategy(historicalData, parameters);
          break;
        default:
          strategyResults = maCrossoverStrategy(historicalData, parameters);
      }

      setResults(strategyResults);

      // Save results
      const backtestResult = {
        id: Date.now(),
        strategy,
        parameters: { ...parameters },
        startDate,
        endDate,
        results: strategyResults,
        timestamp: new Date()
      };

      const updatedResults = [backtestResult, ...savedResults].slice(0, 10); // Keep last 10 results
      setSavedResults(updatedResults);
      await storageManager.saveBacktestResults(updatedResults);

    } catch (error) {
      console.error('Backtest error:', error);
      alert('Error running backtest');
    } finally {
      setIsRunning(false);
    }
  }, [startDate, endDate, strategy, parameters, maCrossoverStrategy, savedResults]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="backtesting">
      <div className="backtesting-header">
        <h3>Strategy Backtesting</h3>
      </div>

      <div className="backtesting-content">
        <div className="backtesting-form">
          <div className="form-section">
            <h4>Date Range</h4>
            <div className="date-inputs">
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h4>Strategy</h4>
            <div className="strategy-selector">
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
              >
                <option value="ma-crossover">Moving Average Crossover</option>
                <option value="rsi">RSI Mean Reversion</option>
                <option value="bollinger">Bollinger Bands</option>
              </select>
            </div>
          </div>

          <div className="form-section">
            <h4>Parameters</h4>
            <div className="parameter-inputs">
              <div className="form-group">
                <label>Short MA Period</label>
                <input
                  type="number"
                  value={parameters.shortMA}
                  onChange={(e) => setParameters(prev => ({ ...prev, shortMA: parseInt(e.target.value) }))}
                  min="5"
                  max="50"
                />
              </div>
              <div className="form-group">
                <label>Long MA Period</label>
                <input
                  type="number"
                  value={parameters.longMA}
                  onChange={(e) => setParameters(prev => ({ ...prev, longMA: parseInt(e.target.value) }))}
                  min="10"
                  max="100"
                />
              </div>
              <div className="form-group">
                <label>Initial Balance</label>
                <input
                  type="number"
                  value={parameters.initialBalance}
                  onChange={(e) => setParameters(prev => ({ ...prev, initialBalance: parseFloat(e.target.value) }))}
                  min="1000"
                  step="1000"
                />
              </div>
            </div>
          </div>

          <button
            className="run-backtest-btn"
            onClick={runBacktest}
            disabled={isRunning}
          >
            {isRunning ? 'Running Backtest...' : 'Run Backtest'}
          </button>
        </div>

        {results && (
          <div className="backtesting-results">
            <h4>Results</h4>
            <div className="results-grid">
              <div className="result-card">
                <div className="result-label">Total Return</div>
                <div className={`result-value ${results.totalReturn >= 0 ? 'positive' : 'negative'}`}>
                  {results.totalReturn >= 0 ? '+' : ''}{results.totalReturn.toFixed(2)}%
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Total P&L</div>
                <div className={`result-value ${results.totalPnL >= 0 ? 'positive' : 'negative'}`}>
                  {formatCurrency(results.totalPnL)}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Final Balance</div>
                <div className="result-value">
                  {formatCurrency(results.finalBalance)}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Win Rate</div>
                <div className="result-value">
                  {results.winRate.toFixed(1)}%
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Total Trades</div>
                <div className="result-value">
                  {results.totalTrades}
                </div>
              </div>
              <div className="result-card">
                <div className="result-label">Winning Trades</div>
                <div className="result-value positive">
                  {results.winningTrades}
                </div>
              </div>
            </div>
          </div>
        )}

        {savedResults.length > 0 && (
          <div className="saved-results">
            <h4>Previous Results</h4>
            <div className="saved-results-list">
              {savedResults.map((result) => (
                <div key={result.id} className="saved-result-item">
                  <div className="saved-result-header">
                    <span className="strategy-name">{result.strategy}</span>
                    <span className="result-date">
                      {new Date(result.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="saved-result-metrics">
                    <span className={`return ${result.results.totalReturn >= 0 ? 'positive' : 'negative'}`}>
                      {result.results.totalReturn >= 0 ? '+' : ''}{result.results.totalReturn.toFixed(2)}%
                    </span>
                    <span className="trades">{result.results.totalTrades} trades</span>
                    <span className="win-rate">{result.results.winRate.toFixed(1)}% win rate</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Backtesting;
