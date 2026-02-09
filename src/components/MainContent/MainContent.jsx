import React, { useState } from 'react';
import TradingTabs from '../TradingTabs/TradingTabs';
import OrderPanel from '../OrderPanel/OrderPanel';
import './MainContent.css';

const MainContent = () => {
  const [showOrderPanel, setShowOrderPanel] = useState(true);

  return (
    <main className="main-content" role="main">
      <div className="content-area">
        <TradingTabs />
      </div>
      
      {showOrderPanel && (
        <div className="order-panel-area">
          <OrderPanel onClose={() => setShowOrderPanel(false)} />
        </div>
      )}
      
      {!showOrderPanel && (
        <button
          className="restore-order-panel"
          onClick={() => setShowOrderPanel(true)}
          aria-label="Restore order panel"
        >
          📊 Trading Panel
        </button>
      )}
    </main>
  );
};

export default MainContent;
