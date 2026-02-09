import React, { useState } from 'react';
import { symbols, timeframes } from '../../utils/mockData';
import { useTrading } from '../../contexts/TradingContext';
import './Sidebar.css';

const Sidebar = () => {
  const { selectedSymbol, setSelectedSymbol, timeframe, setTimeframe } = useTrading();
  const [activeSection, setActiveSection] = useState('symbols');

  const handleSymbolSelect = (symbol) => {
    setSelectedSymbol(symbol);
  };

  const handleTimeframeSelect = (tf) => {
    setTimeframe(tf.value);
  };

  return (
    <aside className="sidebar" role="complementary">
      <div className="sidebar-tabs">
        <button
          className={`tab ${activeSection === 'symbols' ? 'active' : ''}`}
          onClick={() => setActiveSection('symbols')}
          aria-label="Show symbols"
        >
          Symbols
        </button>
        <button
          className={`tab ${activeSection === 'timeframes' ? 'active' : ''}`}
          onClick={() => setActiveSection('timeframes')}
          aria-label="Show timeframes"
        >
          Timeframes
        </button>
      </div>

      <div className="sidebar-content">
        {activeSection === 'symbols' && (
          <div className="symbols-section">
            <h3>Trading Pairs</h3>
            <div className="symbols-list">
              {symbols.map((symbol) => (
                <div
                  key={symbol.symbol}
                  className={`symbol-item ${selectedSymbol === symbol.symbol ? 'active' : ''}`}
                  onClick={() => handleSymbolSelect(symbol.symbol)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleSymbolSelect(symbol.symbol);
                    }
                  }}
                  aria-label={`Select ${symbol.name}`}
                  aria-pressed={selectedSymbol === symbol.symbol}
                >
                  <div className="symbol-info">
                    <span className="symbol">{symbol.symbol}</span>
                    <span className="name">{symbol.name}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSection === 'timeframes' && (
          <div className="timeframes-section">
            <h3>Chart Timeframes</h3>
            <div className="timeframes-list">
              {timeframes.map((tf) => (
                <div
                  key={tf.value}
                  className={`timeframe-item ${timeframe === tf.value ? 'active' : ''}`}
                  onClick={() => handleTimeframeSelect(tf)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      handleTimeframeSelect(tf);
                    }
                  }}
                  aria-label={`Select ${tf.label} timeframe`}
                  aria-pressed={timeframe === tf.value}
                >
                  <span className="timeframe-label">{tf.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
