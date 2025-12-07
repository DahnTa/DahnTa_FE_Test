import React, { useState, useMemo, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Loader2,
  Plus,
  Minus,
} from "lucide-react";
import {
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Bar,
} from "recharts";
import { formatKRW, formatNumber, formatCurrency } from "../utils/formatters";
import { MARKET_DATA } from "../utils/marketData";
import { AI_PERSONAS } from "../utils/aiPersonas";
import { getStoredAIAnalysis } from "../utils/aiTemplates";

// Candlestick Custom Shape Component
const Candlestick = (props) => {
  const { x, y, width, height, payload } = props;
  
  if (!payload || payload.open === undefined) return null;
  
  const { open, close, high, low, prevClose } = payload;
  // Compare close with previous day's close (if available, otherwise use open)
  const comparePrice = prevClose !== undefined ? prevClose : open;
  const isRising = close >= comparePrice;
  const fill = isRising ? "#ef4444" : "#3b82f6"; // red : blue
  const candleWidth = Math.max(width * 0.7, 2);
  const centerX = x + width / 2;
  
  // Calculate positions
  const maxPrice = Math.max(open, close);
  const minPrice = Math.min(open, close);
  const priceRange = high - low;
  
  if (priceRange === 0) return null;
  
  // Scale factor to convert price to y-position
  const scale = height / priceRange;
  const topY = y;
  const bodyTop = topY + (high - maxPrice) * scale;
  const bodyBottom = topY + (high - minPrice) * scale;
  const bottomY = topY + (high - low) * scale;
  const bodyHeight = Math.max(bodyBottom - bodyTop, 1);
  
  return (
    <g>
      {/* High-Low line (wick) */}
      <line
        x1={centerX}
        y1={topY}
        x2={centerX}
        y2={bottomY}
        stroke={fill}
        strokeWidth={1}
      />
      {/* Body rectangle */}
      <rect
        x={centerX - candleWidth / 2}
        y={bodyTop}
        width={candleWidth}
        height={bodyHeight}
        fill={fill}
        stroke={fill}
        strokeWidth={1}
      />
    </g>
  );
};

// Custom tooltip for candlestick
const CustomTooltip = ({ active, payload, theme }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const changeAmount = data.prevClose !== undefined ? data.close - data.prevClose : data.close - data.open;
    const changePercent = data.prevClose !== undefined ? ((data.close - data.prevClose) / data.prevClose * 100) : 0;
    const isPositive = changeAmount >= 0;
    
    return (
      <div
        style={{
          backgroundColor: theme.tooltipBg,
          border: `1px solid ${theme.tooltipBorder}`,
          borderRadius: "8px",
          padding: "12px",
          color: theme.tooltipText,
        }}
      >
        <p style={{ color: theme.chartText, marginBottom: "8px", fontSize: "12px", fontWeight: "bold" }}>
          {data.day}
        </p>
        <p style={{ fontSize: "11px", margin: "2px 0" }}>
          시가: <strong>{formatKRW(data.open)}</strong>
        </p>
        <p style={{ fontSize: "11px", margin: "2px 0" }}>
          고가: <strong style={{ color: "#ef4444" }}>{formatKRW(data.high)}</strong>
        </p>
        <p style={{ fontSize: "11px", margin: "2px 0" }}>
          저가: <strong style={{ color: "#3b82f6" }}>{formatKRW(data.low)}</strong>
        </p>
        <p style={{ fontSize: "11px", margin: "2px 0" }}>
          종가: <strong>{formatKRW(data.close)}</strong>
        </p>
        {data.prevClose !== undefined && (
          <p style={{ 
            fontSize: "11px", 
            margin: "6px 0 0 0", 
            paddingTop: "6px", 
            borderTop: "1px solid " + theme.tooltipBorder,
            color: isPositive ? "#ef4444" : "#3b82f6",
            fontWeight: "bold"
          }}>
            전일 대비: {isPositive ? "+" : ""}{formatKRW(changeAmount)} ({isPositive ? "+" : ""}{changePercent.toFixed(2)}%)
          </p>
        )}
      </div>
    );
  }
  return null;
};

const StockDetail = ({
  stockId,
  gameState,
  onBack,
  onOrder,
  isDarkMode,
  toggleWatchlist,
}) => {
  const [amount, setAmount] = useState(1);
  const [persona, setPersona] = useState("integrated");
  const [orderType, setOrderType] = useState("BUY");
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  if (!stockId || !gameState) return null;

  const stock = MARKET_DATA[stockId];
  const currentIdx = gameState.startDayIndex + gameState.currentDayOffset;
  const currentPrice = stock.prices[currentIdx];
  const prevPrice = stock.prices[currentIdx - 1];
  const changeRate = ((currentPrice - prevPrice) / prevPrice) * 100;
  const isWatching = gameState.watchlist?.includes(stock.id);

  const theme = isDarkMode
    ? {
      cardBg: "bg-slate-900",
      cardBorder: "border-slate-800",
      textMain: "text-slate-100",
      textSub: "text-slate-400",
      inputBg: "bg-slate-950",
      inputBorder: "border-slate-700",
      chartGrid: "#1e293b",
      chartText: "#94a3b8",
      tooltipBg: "#0f172a",
      tooltipBorder: "#1e293b",
      tooltipText: "#f1f5f9",
      subCard: "bg-slate-800/50",
      btnBg: "bg-slate-800 hover:bg-slate-700",
      btnText: "text-slate-200",
    }
    : {
      cardBg: "bg-white",
      cardBorder: "border-slate-300",
      textMain: "text-slate-900",
      textSub: "text-slate-500",
      inputBg: "bg-slate-50",
      inputBorder: "border-slate-300",
      chartGrid: "#cbd5e1",
      chartText: "#64748b",
      tooltipBg: "#ffffff",
      tooltipBorder: "#cbd5e1",
      tooltipText: "#0f172a",
      subCard: "bg-slate-50",
      btnBg: "bg-slate-100 hover:bg-slate-200",
      btnText: "text-slate-800",
    };

  // Show 10 days history (D-10 to D-1) + current progress, excluding D0
  const historyDays = 11; // Need 11 days back to get D-10
  const startDataIndex = Math.max(0, gameState.startDayIndex - historyDays);
  const endDataIndex = currentIdx + 1;

  // Generate OHLC data from price history with memoization to prevent regeneration on every render
  const chartData = useMemo(() => {
    // Seeded random function for consistent results
    const seededRandom = (seed) => {
      const x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    };

    const priceSlice = stock.prices.slice(startDataIndex, endDataIndex);
    
    return priceSlice
      .map((closePrice, idx) => {
        const realIdx = startDataIndex + idx;
        const dayNum = realIdx - gameState.startDayIndex + 1;
        
        // Get previous day's close price
        const prevClose = idx > 0 ? priceSlice[idx - 1] : (realIdx > 0 ? stock.prices[realIdx - 1] : undefined);
        
        // Generate realistic OHLC from close price using seeded random
        const volatility = stock.volatility || 0.02;
        const variation = closePrice * volatility * 0.5;
        
        // Use realIdx as seed for consistent random values
        const seed1 = realIdx * 1000 + stockId.charCodeAt(1);
        const seed2 = realIdx * 2000 + stockId.charCodeAt(1);
        const seed3 = realIdx * 3000 + stockId.charCodeAt(1);
        
        // Create OHLC pattern with seeded randomness
        const open = Math.floor(closePrice + (seededRandom(seed1) - 0.5) * variation);
        const high = Math.floor(Math.max(open, closePrice) + seededRandom(seed2) * variation);
        const low = Math.floor(Math.min(open, closePrice) - seededRandom(seed3) * variation);
        
        return {
          day: dayNum > 0 ? `Day ${dayNum}` : `D${dayNum}`,
          open: Math.max(100, open),
          high: Math.max(100, high),
          low: Math.max(100, low),
          close: closePrice,
          prevClose: prevClose,
          isHistory: dayNum <= 0,
          dayNum: dayNum,
        };
      })
      .filter(data => data.dayNum !== 0); // Exclude D0
  }, [stock.prices, stock.volatility, stockId, startDataIndex, endDataIndex, gameState.startDayIndex]);

  const myStock = gameState.portfolio[stockId];
  const myQty = myStock ? myStock.quantity : 0;
  const myAvg = myStock ? myStock.avgPrice : 0;

  const maxAmount = orderType === "SELL" ? myQty : 9999;
  const totalOrderPrice = amount * currentPrice;
  const canBuy = gameState.balance >= totalOrderPrice;
  const canSell = myQty >= amount;

  const handleOrder = () => {
    if (orderType === "BUY" && !canBuy) return;
    if (orderType === "SELL" && !canSell) return;
    onOrder(stockId, orderType, amount, currentPrice);
    setAmount(1);
  };

  const cyclePersona = (dir) => {
    const keys = Object.keys(AI_PERSONAS);
    let idx = keys.indexOf(persona);
    if (dir === "next") idx = (idx + 1) % keys.length;
    else idx = (idx - 1 + keys.length) % keys.length;
    setPersona(keys[idx]);
    setAiAnalysis(null);
  };

  const CurrentPersona = AI_PERSONAS[persona];

  const handleDeepAnalysis = () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);

    // 사전 저장된 백엔드 분석을 가져오는 동작을 모사
    setTimeout(() => {
      const currentDay = gameState.currentDayOffset + 1; // Current game day
      const analysis = getStoredAIAnalysis(persona, stock.id, stock.name, currentDay);
      setAiAnalysis(analysis);
      setIsAnalyzing(false);
    }, 800);
  };

  const incrementAmount = () =>
    setAmount((prev) => Math.min(prev + 1, maxAmount));
  const decrementAmount = () => setAmount((prev) => Math.max(1, prev - 1));

  // Reset AI analysis when day changes
  useEffect(() => {
    setAiAnalysis(null);
  }, [gameState.currentDayOffset]);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto h-full flex flex-col pb-24">
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={onBack}
          className={`flex items-center ${theme.textSub} hover:${theme.textMain} w-fit transition-colors group`}
        >
          <ChevronLeft
            size={20}
            className="group-hover:-translate-x-1 transition-transform"
          />{" "}
          리스트로 돌아가기
        </button>
        <button
          onClick={() => toggleWatchlist(stockId)}
          className={`p-2 rounded-full transition-all ${isWatching
            ? "text-pink-500 bg-pink-500/10 hover:bg-pink-500/20"
            : `${theme.textSub} ${theme.subCard} hover:text-pink-400 hover:bg-opacity-80`
            }`}
        >
          <Heart size={24} fill={isWatching ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Chart Section - Main Column */}
        <div className="flex-1 space-y-6">
          <div
            className={`${theme.cardBg} p-4 md:p-6 rounded-2xl border ${theme.cardBorder} shadow-sm flex flex-col`}
          >
            <div className="flex justify-between items-end mb-6">
              <div>
                <h2
                  className={`text-2xl md:text-3xl font-black ${theme.textMain} flex items-center gap-3`}
                >
                  {stock.name}
                  <span
                    className={`text-base md:text-lg font-bold ${theme.textSub} ${theme.subCard} px-2 py-1 rounded`}
                  >
                    {stock.ticker}
                  </span>
                </h2>
                <div
                  className={`flex items-center gap-2 text-xl md:text-2xl font-mono font-bold mt-2 ${changeRate >= 0 ? "text-red-500" : "text-blue-500"
                    }`}
                >
                  {formatKRW(currentPrice)}
                  <span
                    className={`text-sm font-bold px-2 py-1 rounded ${changeRate >= 0
                      ? "bg-red-500/10 text-red-500"
                      : "bg-blue-500/10 text-blue-500"
                      }`}
                  >
                    {changeRate >= 0 ? "+" : ""}
                    {changeRate.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Fixed height container for Recharts to fallback correctly */}
            <div className="w-full h-[240px] md:h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme.chartGrid}
                    vertical={false}
                    strokeOpacity={0.3}
                  />
                  <ReferenceLine 
                    x="Day 1" 
                    stroke={theme.chartText} 
                    strokeDasharray="3 3" 
                    strokeOpacity={0.5}
                    label={{ 
                      value: "START", 
                      fill: theme.chartText, 
                      fontSize: 10, 
                      position: 'insideTopRight' 
                    }} 
                  />
                  <XAxis
                    dataKey="day"
                    stroke={theme.chartText}
                    tick={{ fill: theme.chartText, fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                    minTickGap={20}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    stroke={theme.chartText}
                    width={60}
                    tickFormatter={(val) => val.toLocaleString()}
                    tick={{ fill: theme.chartText, fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<CustomTooltip theme={theme} />} />
                  <Bar
                    dataKey="high"
                    shape={<Candlestick />}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Insights & Deep Analysis */}
          <div
            className={`${theme.cardBg} p-4 md:p-6 rounded-2xl border ${theme.cardBorder} relative overflow-hidden transition-all shadow-sm`}
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              {CurrentPersona.icon}
            </div>
            <div className="flex justify-between items-center mb-6">
              <h3
                className={`font-bold text-lg flex items-center gap-2 ${theme.textMain}`}
              >
                <Sparkles size={18} className="text-purple-500" />
                AI Analyst
                <span
                  className={`text-xs font-normal ${theme.textSub} px-2 py-1 ${theme.subCard} rounded-full border ${theme.cardBorder}`}
                >
                  {CurrentPersona.name}
                </span>
              </h3>
              <div className={`flex gap-1 ${theme.subCard} p-1 rounded-lg`}>
                <button
                  onClick={() => cyclePersona("prev")}
                  className={`p-1.5 hover:${isDarkMode ? "bg-slate-700" : "bg-slate-200"
                    } rounded ${theme.textSub} hover:${theme.textMain
                    } transition-colors`}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => cyclePersona("next")}
                  className={`p-1.5 hover:${isDarkMode ? "bg-slate-700" : "bg-slate-200"
                    } rounded ${theme.textSub} hover:${theme.textMain
                    } transition-colors`}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className={`border-t ${theme.cardBorder} pt-4`}>
              {!aiAnalysis ? (
                <button
                  onClick={handleDeepAnalysis}
                  disabled={isAnalyzing}
                  className="w-full py-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="animate-spin" size={18} /> 분석
                      중입니다...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} /> {CurrentPersona.name}에게 심층 분석
                      요청
                    </>
                  )}
                </button>
              ) : (
                <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-6 animate-in fade-in slide-in-from-bottom-2">
                  <h4 className="font-bold text-indigo-500 mb-4 flex items-center gap-2 border-b border-indigo-500/20 pb-2">
                    <Sparkles size={16} /> 심층 분석 리포트
                  </h4>
                  <div
                    className={`text-sm ${isDarkMode ? "text-slate-300" : "text-slate-700"
                      } whitespace-pre-wrap leading-relaxed space-y-2`}
                  >
                    {aiAnalysis}
                  </div>
                  <button
                    onClick={() => setAiAnalysis(null)}
                    className={`mt-4 text-xs ${theme.textSub} hover:${theme.textMain} underline`}
                  >
                    리포트 닫기
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Order Panel - Right Column */}
        <div className="lg:w-[350px] space-y-6">
          <div
            className={`${theme.cardBg} p-4 md:p-6 rounded-2xl border ${theme.cardBorder} flex flex-col shadow-xl h-fit sticky top-24`}
          >
            <h3 className={`text-xl font-bold mb-6 ${theme.textMain}`}>
              주문하기
            </h3>

            <div className={`flex ${theme.subCard} p-1 rounded-xl mb-6`}>
              <button
                onClick={() => setOrderType("BUY")}
                className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${orderType === "BUY"
                  ? "bg-red-500 text-white shadow-lg"
                  : `${theme.textSub} hover:${theme.textMain}`
                  }`}
              >
                매수 (Buy)
              </button>
              <button
                onClick={() => setOrderType("SELL")}
                className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${orderType === "SELL"
                  ? "bg-blue-500 text-white shadow-lg"
                  : `${theme.textSub} hover:${theme.textMain}`
                  }`}
              >
                매도 (Sell)
              </button>
            </div>

            <div className="space-y-4 flex-1">
              <div className="flex justify-between text-sm">
                <span className={theme.textSub}>보유 수량</span>
                <span
                  className={`font-mono font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"
                    }`}
                >
                  {myQty} 주
                </span>
              </div>
              {myQty > 0 && (
                <div className="flex justify-between text-sm">
                  <span className={theme.textSub}>평균 단가</span>
                  <span
                    className={`font-mono font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"
                      }`}
                  >
                    {formatCurrency(myAvg)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className={theme.textSub}>주문 가능 금액</span>
                <span
                  className={`font-mono font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"
                    }`}
                >
                  {formatCurrency(gameState.balance)}
                </span>
              </div>

              <div className={`pt-6 border-t ${theme.cardBorder} mt-2`}>
                <label
                  className={`block text-xs font-bold ${theme.textSub} uppercase mb-2`}
                >
                  Quantity
                </label>
                <div
                  className={`flex items-center justify-between ${theme.inputBg} border ${theme.inputBorder} rounded-lg p-2 h-16`}
                >
                  <div className="flex-1 flex justify-center items-center h-full border-r border-slate-700/50">
                    <span
                      className={`font-mono text-2xl font-bold ${theme.textMain}`}
                    >
                      {amount}
                    </span>
                    <span className={`text-sm font-bold ${theme.textSub} ml-2`}>
                      주
                    </span>
                  </div>
                  <div className="flex flex-col h-full w-12 ml-2 gap-1">
                    <button
                      onClick={incrementAmount}
                      disabled={amount >= maxAmount}
                      className={`flex-1 flex items-center justify-center rounded ${theme.btnBg} ${theme.btnText} transition-colors disabled:opacity-50`}
                    >
                      <Plus size={16} />
                    </button>
                    <button
                      onClick={decrementAmount}
                      disabled={amount <= 1}
                      className={`flex-1 flex items-center justify-center rounded ${theme.btnBg} ${theme.btnText} transition-colors disabled:opacity-50`}
                    >
                      <Minus size={16} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center py-4">
                <span className={`font-bold ${theme.textSub}`}>
                  총 주문 금액
                </span>
                <span
                  className={`text-xl font-black font-mono ${orderType === "BUY" ? "text-red-500" : "text-blue-500"
                    }`}
                >
                  {formatCurrency(totalOrderPrice)}
                </span>
              </div>

              <button
                onClick={handleOrder}
                disabled={
                  (orderType === "BUY" && !canBuy) ||
                  (orderType === "SELL" && !canSell)
                }
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg ${orderType === "BUY"
                  ? canBuy
                    ? "bg-red-600 hover:bg-red-500 text-white shadow-red-900/20"
                    : "bg-slate-700 text-slate-500 cursor-not-allowed"
                  : canSell
                    ? "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20"
                    : "bg-slate-700 text-slate-500 cursor-not-allowed"
                  }`}
              >
                {orderType === "BUY" ? "매수하기" : "매도하기"}
              </button>

              {!canBuy && orderType === "BUY" && (
                <p className="text-xs text-center text-red-500 font-bold mt-2">
                  잔액이 부족합니다.
                </p>
              )}
              {!canSell && orderType === "SELL" && (
                <p className="text-xs text-center text-blue-500 font-bold mt-2">
                  보유 수량이 부족합니다.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetail;

