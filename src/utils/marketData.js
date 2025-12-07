// --- Seeded Random Generator for Deterministic Market Data ---
class SeededRandom {
  constructor(seed) {
    this.seed = seed;
  }
  next() {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }
}

// --- Stock Information ---
export const STOCK_INFO = [
  { name: "엔비디아", ticker: "NVDA", basePrice: 135 },
  { name: "애플", ticker: "AAPL", basePrice: 185 },
  { name: "마이크로소프트", ticker: "MSFT", basePrice: 420 },
  { name: "알파벳(구글)", ticker: "GOOGL", basePrice: 165 },
  { name: "아마존", ticker: "AMZN", basePrice: 180 },
  { name: "메타 플랫폼스", ticker: "META", basePrice: 520 },
  { name: "브로드컴", ticker: "AVGO", basePrice: 215 },
  { name: "테슬라", ticker: "TSLA", basePrice: 340 },
  { name: "버크셔 해서웨이", ticker: "BRK.B", basePrice: 455 },
  { name: "월마트", ticker: "WMT", basePrice: 85 },
];

// --- Generate Realistic Market Data ---
export const generateMarketData = () => {
  const rng = new SeededRandom(12345);
  const stocks = {};

  STOCK_INFO.forEach((stockInfo, index) => {
    const id = `S${index + 1}`;
    const basePrice = stockInfo.basePrice;
    const baseVolatility = 0.015 + rng.next() * 0.025; // 1.5% - 4%
    const prices = [basePrice];
    
    // Trend parameters
    let trendStrength = 0; // -1 to 1, negative = downtrend, positive = uptrend
    let trendDuration = 0;
    let momentum = 0;
    
    for (let day = 1; day < 365; day++) {
      const prevPrice = prices[day - 1];
      
      // Update trend every 5-15 days
      if (trendDuration <= 0) {
        trendStrength = (rng.next() - 0.5) * 1.5; // -0.75 to 0.75
        trendDuration = Math.floor(5 + rng.next() * 10); // 5-15 days
      }
      trendDuration--;
      
      // Mean reversion force (pull towards base price)
      const priceDeviation = (prevPrice - basePrice) / basePrice;
      const meanReversionForce = -priceDeviation * 0.05; // 5% pull back
      
      // Random daily change
      const randomChange = (rng.next() - 0.5) * 2 * baseVolatility;
      
      // Trend component (0.3% per day in trend direction)
      const trendComponent = trendStrength * 0.003;
      
      // Momentum (previous day's change influences today)
      momentum = momentum * 0.3 + randomChange * 0.7;
      const momentumComponent = momentum * 0.2;
      
      // Occasional large events (5% chance)
      const isEvent = rng.next() < 0.05;
      const eventImpact = isEvent ? (rng.next() - 0.5) * 0.08 : 0; // ±4% event
      
      // Combine all forces
      const totalChange = randomChange + trendComponent + meanReversionForce + momentumComponent + eventImpact;
      
      // Apply change with realistic constraints
      let newPrice = Math.round(prevPrice * (1 + totalChange));
      
      // Ensure minimum price
      if (newPrice < 100) newPrice = 100;
      
      // Ensure price changes (no consecutive identical prices)
      if (newPrice === prevPrice) {
        const direction = totalChange >= 0 ? 1 : -1;
        newPrice = prevPrice + direction;
        if (newPrice < 100) newPrice = 100;
      }
      
      // Limit extreme daily moves (±15% max)
      const dailyChange = Math.abs((newPrice - prevPrice) / prevPrice);
      if (dailyChange > 0.15) {
        const maxChange = prevPrice * 0.15;
        newPrice = newPrice > prevPrice 
          ? Math.round(prevPrice + maxChange)
          : Math.round(prevPrice - maxChange);
      }
      
      prices.push(newPrice);
    }

    // Final pass: smooth out any remaining anomalies
    for (let i = 1; i < prices.length - 1; i++) {
      if (prices[i] === prices[i - 1]) {
        const direction = (prices[i + 1] - prices[i - 1]) >= 0 ? 1 : -1;
        prices[i] = Math.max(100, prices[i] + direction);
      }
    }

    stocks[id] = {
      id,
      name: stockInfo.name,
      ticker: stockInfo.ticker,
      prices,
      volatility: baseVolatility,
    };
  });

  return stocks;
};

export const MARKET_DATA = generateMarketData();

