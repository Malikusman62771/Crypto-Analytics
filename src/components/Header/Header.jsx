import React, { useState, useEffect, useCallback } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useTrading } from "../../contexts/TradingContext";
import "./Header.css";

const Header = () => {
  const { theme, toggleTheme } = useTheme();
  const { currentPrice, selectedSymbol, portfolio, priceData } = useTrading();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(price);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
  };

  const calculatePriceChange = () => {
    if (priceData.length < 2) return { change: 0, percentage: 0, direction: "neutral" };
    
    const current = priceData[priceData.length - 1].close;
    const previous = priceData[priceData.length - 2].close;
    const change = current - previous;
    const percentage = (change / previous) * 100;
    const direction = change > 0 ? "positive" : change < 0 ? "negative" : "neutral";
    
    return { change, percentage, direction };
  };

  const { change, percentage, direction } = calculatePriceChange();

  const totalPortfolioValue = portfolio.balance + (portfolio.crypto * currentPrice);
  const portfolioPnL = totalPortfolioValue - 10000; // Initial balance was 10000
  const portfolioPnLPercentage = (portfolioPnL / 10000) * 100;

  return (
    <header className="header" role="banner">
      <div className="header-left">
        <div className="logo">
          <h1>CryptoTrader</h1>
        </div>
        <div className="symbol-info">
          <span className="symbol">{selectedSymbol}</span>
          <div className="price-container">
            <span className="price">{formatPrice(currentPrice)}</span>
            <span className={`price-change ${direction}`}>
              {direction === "positive" ? "+" : ""}{Math.abs(percentage).toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      <div className="header-center">
        <div className="market-status">
          <span className="status-indicator online"></span>
          <span>Market Open</span>
        </div>
        <div className="current-time">
          <span className="time-label">UTC</span>
          {formatTime(currentTime)}
        </div>
      </div>

      <div className="header-right">
        <div className="portfolio-summary">
          <div className="portfolio-item">
            <span className="label">Balance:</span>
            <span className="value">{formatPrice(portfolio.balance)}</span>
          </div>
          <div className="portfolio-item">
            <span className="label">Crypto:</span>
            <span className="value">{portfolio.crypto.toFixed(6)}</span>
          </div>
          <div className="portfolio-item total-value">
            <span className="label">Total Value:</span>
            <span className="value">{formatPrice(totalPortfolioValue)}</span>
          </div>
          <div className={`portfolio-item pnl ${portfolioPnL >= 0 ? "positive" : "negative"}`}>
            <span className="label">P&L:</span>
            <span className="value">
              {portfolioPnL >= 0 ? "+" : ""}{formatPrice(Math.abs(portfolioPnL))}
            </span>
            <span className="percentage">({portfolioPnLPercentage >= 0 ? "+" : ""}{portfolioPnLPercentage.toFixed(2)}%)</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "" : ""}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
