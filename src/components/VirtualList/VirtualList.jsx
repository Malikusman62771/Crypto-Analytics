import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import './VirtualList.css';

const VirtualList = ({ items = [], itemHeight = 40, height = 400, itemRenderer, overscan = 5 }) => {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);

  // Calculate visible range
  const visibleRange = useMemo(() => {
    try {
      const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
      const endIndex = Math.min(
        items.length - 1,
        Math.ceil((scrollTop + height) / itemHeight) + overscan
      );
      
      return { startIndex, endIndex };
    } catch (error) {
      console.error('Error calculating visible range:', error);
      return { startIndex: 0, endIndex: 0 };
    }
  }, [scrollTop, itemHeight, height, items.length, overscan]);

  // Handle scroll events
  const handleScroll = useCallback((e) => {
    try {
      setScrollTop(e.target?.scrollTop || 0);
    } catch (error) {
      console.error('Error handling scroll:', error);
    }
  }, []);

  // Render visible items
  const visibleItems = useMemo(() => {
    try {
      const rendered = [];
      for (let i = visibleRange.startIndex; i <= visibleRange.endIndex; i++) {
        if (items[i] !== undefined) {
          rendered.push({
            index: i,
            key: items[i]?.id || i,
            content: itemRenderer(i)
          });
        }
      }
      return rendered;
    } catch (error) {
      console.error('Error rendering visible items:', error);
      return [];
    }
  }, [visibleRange, itemRenderer, items]);

  // Total height of all items
  const totalHeight = Math.max(0, items.length * itemHeight);

  return (
    <div
      ref={containerRef}
      className="virtual-list"
      style={{ height }}
      onScroll={handleScroll}
    >
      <div
        className="virtual-list-spacer"
        style={{ height: totalHeight }}
      >
        <div
          className="virtual-list-content"
          style={{
            transform: `translateY(${Math.max(0, visibleRange.startIndex) * itemHeight}px)`,
            height: Math.max(0, (visibleRange.endIndex - visibleRange.startIndex + 1) * itemHeight)
          }}
        >
          {visibleItems.map(({ index, key, content }) => (
            <div
              key={key}
              className="virtual-list-item"
              style={{ height: itemHeight }}
              data-index={index}
            >
              {content}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VirtualList;
