import React from 'react';
import Header from '../Header/Header';
import Sidebar from '../Sidebar/Sidebar';
import MainContent from '../MainContent/MainContent';
import KeyboardShortcuts from '../KeyboardShortcuts/KeyboardShortcuts';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { TradingProvider } from '../../contexts/TradingContext';
import './Layout.css';

const Layout = () => {
  return (
    <ThemeProvider>
      <TradingProvider>
        <KeyboardShortcuts>
          <div className="layout">
            <Header />
            <div className="layout-body">
              <Sidebar />
              <MainContent />
            </div>
          </div>
        </KeyboardShortcuts>
      </TradingProvider>
    </ThemeProvider>
  );
};

export default Layout;
