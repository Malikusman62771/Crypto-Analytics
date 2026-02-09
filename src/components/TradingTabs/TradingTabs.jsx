import React, { useState, useCallback, useMemo } from 'react';
import CandlestickChart from '../CandlestickChart/CandlestickChart';
import OrderBook from '../OrderBook/OrderBook';
import TradeHistory from '../TradeHistory/TradeHistory';
import Portfolio from '../Portfolio/Portfolio';
import Backtesting from '../Backtesting/Backtesting';
import './TradingTabs.css';

const TradingTabs = () => {
  const [activeTab, setActiveTab] = useState('chart');
  const [tabLayout, setTabLayout] = useState('single');

  const tabs = useMemo(() => [
    { id: 'chart', label: 'Chart', icon: '📈' },
    { id: 'orderbook', label: 'Order Book', icon: '📊' },
    { id: 'trades', label: 'Trades', icon: '💱' },
    { id: 'portfolio', label: 'Portfolio', icon: '💼' },
    { id: 'backtest', label: 'Backtest', icon: '🔬' }
  ], []);

  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
  }, []);

  const renderTabContent = useCallback(() => {
    switch (activeTab) {
      case 'chart':
        return <CandlestickChart />;
      case 'orderbook':
        return <OrderBook />;
      case 'trades':
        return <TradeHistory />;
      case 'portfolio':
        return <Portfolio />;
      case 'backtest':
        return <Backtesting />;
      default:
        return <CandlestickChart />;
    }
  }, [activeTab]);

  const handleLayoutChange = useCallback((layout) => {
    setTabLayout(layout);
  }, []);

  return (
    <div className="trading-tabs">
      <div className="tabs-header">
        <div className="tabs-navigation">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => handleTabChange(tab.id)}
              aria-label={`Switch to ${tab.label} tab`}
              aria-selected={activeTab === tab.id}
              role="tab"
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="layout-controls">
          <button
            className={`layout-btn ${tabLayout === 'single' ? 'active' : ''}`}
            onClick={() => handleLayoutChange('single')}
            aria-label="Single view"
            title="Single view"
          >
            ⊞
          </button>
          <button
            className={`layout-btn ${tabLayout === 'dual' ? 'active' : ''}`}
            onClick={() => handleLayoutChange('dual')}
            aria-label="Dual view"
            title="Dual view"
          >
            ⊟
          </button>
        </div>
      </div>

      <div className="tabs-content">
        {tabLayout === 'single' ? (
          <div className="tab-panel single">
            {renderTabContent()}
          </div>
        ) : (
          <div className="tab-panel dual">
            <div className="dual-left">
              {activeTab === 'chart' && <CandlestickChart />}
              {activeTab === 'orderbook' && <OrderBook />}
              {activeTab === 'trades' && <TradeHistory />}
            </div>
            <div className="dual-right">
              {activeTab === 'chart' && <OrderBook />}
              {activeTab === 'orderbook' && <TradeHistory />}
              {activeTab === 'trades' && <Portfolio />}
              {activeTab === 'portfolio' && <CandlestickChart />}
              {activeTab === 'backtest' && <Portfolio />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TradingTabs;
