import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { useTrading } from '../../contexts/TradingContext';
import './CandlestickChart.css';

const CandlestickChart = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const { priceData = [], currentPrice = 0 } = useTrading();
  const [dimensions, setDimensions] = useState({ width: 800, height: 400 });
  const [crosshair, setCrosshair] = useState({ x: null, y: null });
  const [hoveredCandle, setHoveredCandle] = useState(null);
  const [showMA, setShowMA] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [chartType, setChartType] = useState('candlestick'); // candlestick, line, area

  // Chart configuration
  const padding = useMemo(() => ({
    top: 20,
    right: 60,
    bottom: 40,
    left: 10
  }), []);

  // Update dimensions on resize
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setDimensions({ width, height });
      }
    };

    updateDimensions();
    const resizeObserver = new ResizeObserver(updateDimensions);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, []);

  // Calculate chart bounds
  const chartBounds = useMemo(() => {
    const chartWidth = Math.max(100, dimensions.width - padding.left - padding.right);
    const chartHeight = Math.max(100, dimensions.height - padding.top - padding.bottom);
    
    if (!priceData || priceData.length === 0) {
      return {
        minPrice: 0,
        maxPrice: 100,
        minTime: 0,
        maxTime: 1,
        chartWidth,
        chartHeight
      };
    }

    try {
      const prices = priceData.flatMap(d => [d?.high || 0, d?.low || 0]);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);
      const priceRange = maxPrice - minPrice;
      
      const firstCandle = priceData[0];
      const lastCandle = priceData[priceData.length - 1];
      const minTime = firstCandle?.timestamp?.getTime() || 0;
      const maxTime = lastCandle?.timestamp?.getTime() || Date.now();

      return {
        minPrice: Math.max(0, minPrice - priceRange * 0.1),
        maxPrice: maxPrice + priceRange * 0.1,
        minTime,
        maxTime,
        chartWidth,
        chartHeight
      };
    } catch (error) {
      console.error('Error calculating chart bounds:', error);
      return {
        minPrice: 0,
        maxPrice: 100,
        minTime: 0,
        maxTime: 1,
        chartWidth,
        chartHeight
      };
    }
  }, [dimensions, priceData, padding]);

  // Calculate technical indicators
  const technicalIndicators = useMemo(() => {
    if (!priceData || priceData.length < 20) return { sma20: [], ema12: [], volume: [] };

    const closes = priceData.map(d => d.close);
    const volumes = priceData.map(d => d.volume);
    
    // Simple Moving Average (20 period)
    const sma20 = [];
    for (let i = 19; i < priceData.length; i++) {
      const last20 = closes.slice(i - 19, i + 1);
      const avg = last20.reduce((sum, val) => sum + val, 0) / 20;
      sma20.push({ x: i, y: avg });
    }

    // Exponential Moving Average (12 period)
    const ema12 = [];
    let ema = closes[0];
    const multiplier = 2 / (12 + 1);
    for (let i = 0; i < priceData.length; i++) {
      ema = (closes[i] * multiplier) + (ema * (1 - multiplier));
      ema12.push({ x: i, y: ema });
    }

    // Volume profile
    const volume = volumes.map((vol, i) => ({ x: i, y: vol }));

    return { sma20, ema12, volume };
  }, [priceData]);

  // Draw the chart
  const drawChart = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = dimensions;
    if (!width || !height) return;

    try {
      // Set canvas size
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      // Clear canvas
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background-primary');
      ctx.fillRect(0, 0, width, height);

      if (!priceData || priceData.length === 0) return;

      const { minPrice, maxPrice, minTime, maxTime, chartWidth, chartHeight } = chartBounds;
      const candleWidth = Math.max(1, chartWidth / priceData.length * 0.6);
      const candleSpacing = chartWidth / priceData.length;

    // Draw grid lines
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--chart-grid');
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (chartHeight / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + chartWidth, y);
      ctx.stroke();
    }

    // Vertical grid lines
    for (let i = 0; i <= 10; i++) {
      const x = padding.left + (chartWidth / 10) * i;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, padding.top + chartHeight);
      ctx.stroke();
    }

    ctx.setLineDash([]);

    // Draw price labels
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--chart-text');
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';

    for (let i = 0; i <= 5; i++) {
      const price = maxPrice - ((maxPrice - minPrice) / 5) * i;
      const y = padding.top + (chartHeight / 5) * i;
      ctx.fillText(price.toFixed(2), padding.left + chartWidth + 5, y + 3);
    }

    // Draw candles
    priceData.forEach((candle, index) => {
      const x = padding.left + index * candleSpacing + candleSpacing / 2;
      const yOpen = padding.top + ((maxPrice - candle.open) / (maxPrice - minPrice)) * chartHeight;
      const yClose = padding.top + ((maxPrice - candle.close) / (maxPrice - minPrice)) * chartHeight;
      const yHigh = padding.top + ((maxPrice - candle.high) / (maxPrice - minPrice)) * chartHeight;
      const yLow = padding.top + ((maxPrice - candle.low) / (maxPrice - minPrice)) * chartHeight;

      const isGreen = candle.close >= candle.open;
      const color = isGreen 
        ? getComputedStyle(document.documentElement).getPropertyValue('--accent-green')
        : getComputedStyle(document.documentElement).getPropertyValue('--accent-red');

      // Draw wick
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      // Draw body
      ctx.fillStyle = color;
      const bodyTop = Math.min(yOpen, yClose);
      const bodyHeight = Math.abs(yClose - yOpen);
      
      if (bodyHeight < 1) {
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, 1);
      } else {
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
      }
    });

    // Draw current price line
    const currentY = padding.top + ((maxPrice - currentPrice) / (maxPrice - minPrice)) * chartHeight;
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-blue');
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(padding.left, currentY);
    ctx.lineTo(padding.left + chartWidth, currentY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw current price label
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-blue');
    ctx.fillRect(padding.left + chartWidth + 5, currentY - 8, 50, 16);
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText(currentPrice.toFixed(2), padding.left + chartWidth + 30, currentY + 3);

    // Draw crosshair
    if (crosshair.x !== null && crosshair.y !== null) {
      ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-tertiary');
      ctx.lineWidth = 0.5;
      ctx.setLineDash([2, 2]);

      // Vertical line
      ctx.beginPath();
      ctx.moveTo(crosshair.x, padding.top);
      ctx.lineTo(crosshair.x, padding.top + chartHeight);
      ctx.stroke();

      // Horizontal line
      ctx.beginPath();
      ctx.moveTo(padding.left, crosshair.y);
      ctx.lineTo(padding.left + chartWidth, crosshair.y);
      ctx.stroke();

      ctx.setLineDash([]);

      // Draw crosshair labels
      const priceAtCrosshair = maxPrice - ((crosshair.y - padding.top) / chartHeight) * (maxPrice - minPrice);
      const timeAtCrosshair = minTime + ((crosshair.x - padding.left) / chartWidth) * (maxTime - minTime);
      
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--background-secondary');
      ctx.fillRect(crosshair.x + 10, crosshair.y - 10, 60, 20);
      ctx.fillRect(crosshair.x - 40, padding.top + chartHeight + 5, 80, 20);
      
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--text-primary');
      ctx.textAlign = 'left';
      ctx.fillText(priceAtCrosshair.toFixed(2), crosshair.x + 15, crosshair.y + 3);
      ctx.textAlign = 'center';
      ctx.fillText(new Date(timeAtCrosshair).toLocaleTimeString(), crosshair.x, padding.top + chartHeight + 18);
    }

    } catch (error) {
      console.error('Error drawing chart:', error);
    }
  }, [dimensions, priceData, currentPrice, chartBounds, crosshair, padding]);

  // Handle mouse move
  const handleMouseMove = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCrosshair({ x, y });

    // Find hovered candle
    const { chartWidth, minTime, maxTime } = chartBounds;
    if (x >= padding.left && x <= padding.left + chartWidth) {
      const timeAtX = minTime + ((x - padding.left) / chartWidth) * (maxTime - minTime);
      const hoveredCandle = priceData.find(candle => 
        Math.abs(candle.timestamp.getTime() - timeAtX) < 30000 // 30 seconds tolerance
      );
      setHoveredCandle(hoveredCandle);
    } else {
      setHoveredCandle(null);
    }
  }, [chartBounds, padding, priceData]);

  // Handle mouse leave
  const handleMouseLeave = useCallback(() => {
    setCrosshair({ x: null, y: null });
    setHoveredCandle(null);
  }, []);

  // Redraw chart when data changes
  useEffect(() => {
    drawChart();
  }, [drawChart]);

  return (
    <div className="candlestick-chart" ref={containerRef}>
      {/* Chart Controls */}
      <div className="chart-controls">
        <div className="control-group">
          <label>Chart Type:</label>
          <select value={chartType} onChange={(e) => setChartType(e.target.value)}>
            <option value="candlestick">Candlestick</option>
            <option value="line">Line</option>
            <option value="area">Area</option>
          </select>
        </div>
        <div className="control-group">
          <label>
            <input 
              type="checkbox" 
              checked={showMA} 
              onChange={(e) => setShowMA(e.target.checked)} 
            />
            Moving Averages
          </label>
        </div>
        <div className="control-group">
          <label>
            <input 
              type="checkbox" 
              checked={showVolume} 
              onChange={(e) => setShowVolume(e.target.checked)} 
            />
            Volume
          </label>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="chart-canvas"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ width: dimensions.width, height: dimensions.height }}
      />
      
      {hoveredCandle && (
        <div className="candle-tooltip">
          <div className="tooltip-row">
            <span>Time:</span>
            <span>{hoveredCandle.timestamp.toLocaleTimeString()}</span>
          </div>
          <div className="tooltip-row">
            <span>Open:</span>
            <span>{hoveredCandle.open.toFixed(2)}</span>
          </div>
          <div className="tooltip-row">
            <span>High:</span>
            <span>{hoveredCandle.high.toFixed(2)}</span>
          </div>
          <div className="tooltip-row">
            <span>Low:</span>
            <span>{hoveredCandle.low.toFixed(2)}</span>
          </div>
          <div className="tooltip-row">
            <span>Close:</span>
            <span className={hoveredCandle.close >= hoveredCandle.open ? 'green' : 'red'}>
              {hoveredCandle.close.toFixed(2)}
            </span>
          </div>
          <div className="tooltip-row">
            <span>Volume:</span>
            <span>{hoveredCandle.volume.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandlestickChart;
