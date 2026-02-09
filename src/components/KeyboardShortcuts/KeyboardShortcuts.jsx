import React, { useEffect, useCallback } from 'react';
import { useTrading } from '../../contexts/TradingContext';
import { useTheme } from '../../contexts/ThemeContext';

const KeyboardShortcuts = ({ children }) => {
  const { placeOrder, selectedSymbol, currentPrice } = useTrading();
  const { toggleTheme } = useTheme();

  const handleKeyDown = useCallback(async (event) => {
    // Don't trigger shortcuts when typing in input fields
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
      return;
    }

    const key = event.key.toLowerCase();
    const ctrl = event.ctrlKey || event.metaKey;
    const shift = event.shiftKey;
    const alt = event.altKey;

    // Trading shortcuts
    if (alt) {
      switch (key) {
        case 'b': // Alt+B - Buy market order
          event.preventDefault();
          const buyResult = await placeOrder('market', 'buy', 0.01);
          if (buyResult.success) {
            console.info('Market buy order placed');
          }
          break;
        
        case 's': // Alt+S - Sell market order
          event.preventDefault();
          const sellResult = await placeOrder('market', 'sell', 0.01);
          if (sellResult.success) {
            console.info('Market sell order placed');
          }
          break;
        
        case 'l': // Alt+L - Buy limit order
          event.preventDefault();
          const limitBuyResult = await placeOrder('limit', 'buy', 0.01, currentPrice * 0.99);
          if (limitBuyResult.success) {
            console.info('Limit buy order placed');
          }
          break;
        
        case 'k': // Alt+K - Sell limit order
          event.preventDefault();
          const limitSellResult = await placeOrder('limit', 'sell', 0.01, currentPrice * 1.01);
          if (limitSellResult.success) {
            console.info('Limit sell order placed');
          }
          break;
      }
    }

    // Theme shortcuts
    if (ctrl && shift && key === 't') {
      event.preventDefault();
      toggleTheme();
    }

    // Tab navigation shortcuts
    if (ctrl && key >= '1' && key <= '5') {
      event.preventDefault();
      const tabIndex = parseInt(key) - 1;
      const tabs = document.querySelectorAll('.tab-button');
      if (tabs[tabIndex]) {
        tabs[tabIndex].click();
      }
    }

    // Quick amount shortcuts
    if (ctrl && key >= '1' && key <= '5') {
      event.preventDefault();
      const amountInput = document.querySelector('input[placeholder*="amount"]');
      if (amountInput) {
        const amounts = [0.001, 0.01, 0.1, 0.5, 1];
        const amountIndex = parseInt(key) - 1;
        if (amounts[amountIndex]) {
          amountInput.value = amounts[amountIndex].toString();
          amountInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    }

    // Help shortcut
    if (ctrl && key === 'h') {
      event.preventDefault();
      showHelpModal();
    }
  }, [placeOrder, selectedSymbol, currentPrice, toggleTheme]);

  const showHelpModal = () => {
    const shortcuts = [
      { key: 'Alt + B', description: 'Place market buy order' },
      { key: 'Alt + S', description: 'Place market sell order' },
      { key: 'Alt + L', description: 'Place limit buy order' },
      { key: 'Alt + K', description: 'Place limit sell order' },
      { key: 'Ctrl + Shift + T', description: 'Toggle theme' },
      { key: 'Ctrl + 1-5', description: 'Switch tabs' },
      { key: 'Ctrl + 1-5', description: 'Quick amount selection' },
      { key: 'Ctrl + H', description: 'Show this help' },
      { key: 'Escape', description: 'Close modals/panels' },
      { key: 'Space', description: 'Pause/resume updates' }
    ];

    const modal = document.createElement('div');
    modal.className = 'keyboard-shortcuts-modal';
    modal.innerHTML = `
      <div class="modal-overlay">
        <div class="modal-content">
          <div class="modal-header">
            <h3>Keyboard Shortcuts</h3>
            <button class="close-modal">&times;</button>
          </div>
          <div class="modal-body">
            <div class="shortcuts-list">
              ${shortcuts.map(shortcut => `
                <div class="shortcut-item">
                  <div class="shortcut-key">${shortcut.key}</div>
                  <div class="shortcut-description">${shortcut.description}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      .keyboard-shortcuts-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 10000;
      }
      
      .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      
      .modal-content {
        background: var(--background-secondary);
        border-radius: 8px;
        max-width: 500px;
        max-height: 80vh;
        overflow: hidden;
        border: 1px solid var(--border-primary);
      }
      
      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-bottom: 1px solid var(--border-primary);
      }
      
      .modal-header h3 {
        margin: 0;
        color: var(--text-primary);
      }
      
      .close-modal {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: var(--text-secondary);
        cursor: pointer;
        padding: 0.25rem;
      }
      
      .modal-body {
        padding: 1rem;
        max-height: 60vh;
        overflow-y: auto;
      }
      
      .shortcuts-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      
      .shortcut-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        background: var(--background-tertiary);
        border-radius: 4px;
        border: 1px solid var(--border-primary);
      }
      
      .shortcut-key {
        font-family: 'Courier New', monospace;
        font-weight: 600;
        color: var(--accent-blue);
        background: var(--background-primary);
        padding: 0.25rem 0.5rem;
        border-radius: 4px;
        border: 1px solid var(--border-primary);
      }
      
      .shortcut-description {
        color: var(--text-secondary);
      }
    `;
    document.head.appendChild(style);

    // Handle close
    const closeModal = () => {
      document.body.removeChild(modal);
      document.head.removeChild(style);
    };

    modal.querySelector('.close-modal').addEventListener('click', closeModal);
    modal.querySelector('.modal-overlay').addEventListener('click', (e) => {
      if (e.target === modal.querySelector('.modal-overlay')) {
        closeModal();
      }
    });

    // Close on Escape
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        closeModal();
        document.removeEventListener('keydown', handleEscape);
      }
    };
    document.addEventListener('keydown', handleEscape);
  };

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return <>{children}</>;
};

export default KeyboardShortcuts;
