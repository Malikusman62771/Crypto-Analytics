// Simple encryption for localStorage (not production-grade)
const simpleEncrypt = (data) => {
  try {
    const jsonString = JSON.stringify(data);
    return btoa(jsonString);
  } catch (error) {
    console.error('Encryption error:', error);
    return null;
  }
};

const simpleDecrypt = (encryptedData) => {
  try {
    const jsonString = atob(encryptedData);
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('Decryption error:', error);
    return null;
  }
};

export const storageManager = {
  // Save trading data to localStorage
  async saveTradingData(data) {
    try {
      const encrypted = simpleEncrypt(data);
      if (encrypted) {
        localStorage.setItem('trading_data', encrypted);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error saving trading data:', error);
      return false;
    }
  },

  // Load trading data from localStorage
  async loadTradingData() {
    try {
      const encrypted = localStorage.getItem('trading_data');
      if (encrypted) {
        return simpleDecrypt(encrypted);
      }
      return null;
    } catch (error) {
      console.error('Error loading trading data:', error);
      return null;
    }
  },

  // Save user preferences
  async savePreferences(preferences) {
    try {
      const encrypted = simpleEncrypt(preferences);
      if (encrypted) {
        localStorage.setItem('trading_preferences', encrypted);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error saving preferences:', error);
      return false;
    }
  },

  // Load user preferences
  async loadPreferences() {
    try {
      const encrypted = localStorage.getItem('trading_preferences');
      if (encrypted) {
        return simpleDecrypt(encrypted);
      }
      return {};
    } catch (error) {
      console.error('Error loading preferences:', error);
      return {};
    }
  },

  // Save backtest results
  async saveBacktestResults(results) {
    try {
      const encrypted = simpleEncrypt(results);
      if (encrypted) {
        localStorage.setItem('backtest_results', encrypted);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error saving backtest results:', error);
      return false;
    }
  },

  // Load backtest results
  async loadBacktestResults() {
    try {
      const encrypted = localStorage.getItem('backtest_results');
      if (encrypted) {
        return simpleDecrypt(encrypted);
      }
      return [];
    } catch (error) {
      console.error('Error loading backtest results:', error);
      return [];
    }
  },

  // Clear all data
  async clearAllData() {
    try {
      localStorage.removeItem('trading_data');
      localStorage.removeItem('trading_preferences');
      localStorage.removeItem('backtest_results');
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  },

  // Export data
  async exportData() {
    try {
      const tradingData = await this.loadTradingData();
      const preferences = await this.loadPreferences();
      const backtestResults = await this.loadBacktestResults();
      
      const exportData = {
        tradingData,
        preferences,
        backtestResults,
        exportDate: new Date().toISOString()
      };
      
      return exportData;
    } catch (error) {
      console.error('Error exporting data:', error);
      return null;
    }
  },

  // Import data
  async importData(importData) {
    try {
      if (importData.tradingData) {
        await this.saveTradingData(importData.tradingData);
      }
      if (importData.preferences) {
        await this.savePreferences(importData.preferences);
      }
      if (importData.backtestResults) {
        await this.saveBacktestResults(importData.backtestResults);
      }
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
};
