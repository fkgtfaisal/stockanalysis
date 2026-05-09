import { calculateRSI, calculateSMA, calculateEMA, calculateMACD, calculateBollingerBands, calculateSuperTrend, calculateWilliamsR } from './technical-engine';

export interface BacktestResult {
  totalReturn: number;
  winRate: number;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  maxDrawdown: number;
  benchmarkReturn: number;
  equityCurve: { date: string; value: number }[];
  trades: TradeRecord[];
}

export interface TradeRecord {
  type: 'BUY' | 'SELL';
  date: string;
  price: number;
  profit?: number;
  profitPercent?: number;
}

export type StrategyType = 'RSI' | 'SMA_CROSSOVER' | 'EMA_CROSSOVER' | 'MACD' | 'BOLLINGER_BANDS' | 'SUPERTREND' | 'WILLIAMS_R';

export interface StrategyParams {
  type: StrategyType;
  fastPeriod?: number;
  slowPeriod?: number;
  signalPeriod?: number;
  buyThreshold?: number;
  sellThreshold?: number;
  multiplier?: number;
}

export function runBacktest(prices: any[], params: StrategyParams): BacktestResult {
  const trades: TradeRecord[] = [];
  let balance = 10000; // Starting with 10k SAR
  const initialBalance = balance;
  let position: { entryPrice: number; entryDate: string; quantity: number } | null = null;
  const equityCurve: { date: string; value: number }[] = [];

  // Data prep
  const closePrices = prices.map(p => p.close);
  const highs = prices.map(p => p.high);
  const lows = prices.map(p => p.low);

  let signalsData: any = {};
  if (params.type === 'RSI') {
    signalsData.rsi = calculateRSI(closePrices, params.fastPeriod || 14);
  } else if (params.type === 'SMA_CROSSOVER') {
    signalsData.fast = calculateSMA(closePrices, params.fastPeriod || 50);
    signalsData.slow = calculateSMA(closePrices, params.slowPeriod || 200);
  } else if (params.type === 'EMA_CROSSOVER') {
    signalsData.fast = calculateEMA(closePrices, params.fastPeriod || 9);
    signalsData.slow = calculateEMA(closePrices, params.slowPeriod || 21);
  } else if (params.type === 'MACD') {
    signalsData.macd = calculateMACD(closePrices, params.fastPeriod || 12, params.slowPeriod || 26, params.signalPeriod || 9);
  } else if (params.type === 'BOLLINGER_BANDS') {
    signalsData.bb = calculateBollingerBands(closePrices, params.fastPeriod || 20);
  } else if (params.type === 'SUPERTREND') {
    signalsData.st = calculateSuperTrend(highs, lows, closePrices, params.fastPeriod || 10, params.multiplier || 3);
  } else if (params.type === 'WILLIAMS_R') {
    signalsData.wr = calculateWilliamsR(highs, lows, closePrices, params.fastPeriod || 14);
  }

  // Start from the first point where we have enough data
  const startIdx = Math.max(50, (params.slowPeriod || 0), (params.fastPeriod || 0));

  for (let i = startIdx; i < prices.length; i++) {
    const p = prices[i];
    let signal: 'BUY' | 'SELL' | null = null;

    if (params.type === 'RSI') {
      const rsi = signalsData.rsi[i];
      const prevRsi = signalsData.rsi[i-1];
      if (rsi < (params.buyThreshold || 30) && prevRsi >= (params.buyThreshold || 30)) signal = 'BUY';
      if (rsi > (params.sellThreshold || 70) && prevRsi <= (params.sellThreshold || 70)) signal = 'SELL';
    } 
    else if (params.type === 'SMA_CROSSOVER' || params.type === 'EMA_CROSSOVER') {
      const f_now = signalsData.fast[i];
      const s_now = signalsData.slow[i];
      const f_prev = signalsData.fast[i-1];
      const s_prev = signalsData.slow[i-1];
      if (f_now > s_now && f_prev <= s_prev) signal = 'BUY';
      if (f_now < s_now && f_prev >= s_prev) signal = 'SELL';
    }
    else if (params.type === 'MACD') {
      const macd = signalsData.macd.macdLine[i];
      const sig = signalsData.macd.signalLine[i];
      const prevMacd = signalsData.macd.macdLine[i-1];
      const prevSig = signalsData.macd.signalLine[i-1];
      if (macd > sig && prevMacd <= prevSig) signal = 'BUY';
      if (macd < sig && prevMacd >= prevSig) signal = 'SELL';
    }
    else if (params.type === 'BOLLINGER_BANDS') {
      const lower = signalsData.bb.lower[i];
      const upper = signalsData.bb.upper[i];
      if (p.close <= lower) signal = 'BUY';
      if (p.close >= upper) signal = 'SELL';
    }
    else if (params.type === 'SUPERTREND') {
      const trend = signalsData.st.trend[i];
      const prevTrend = signalsData.st.trend[i-1];
      if (trend === 1 && prevTrend === -1) signal = 'BUY';
      if (trend === -1 && prevTrend === 1) signal = 'SELL';
    }
    else if (params.type === 'WILLIAMS_R') {
      const wr = signalsData.wr[i];
      const prevWr = signalsData.wr[i-1];
      if (wr < (params.buyThreshold || -80) && prevWr >= (params.buyThreshold || -80)) signal = 'BUY';
      if (wr > (params.sellThreshold || -20) && prevWr <= (params.sellThreshold || -20)) signal = 'SELL';
    }

    // Execute Trade
    if (signal === 'BUY' && !position) {
      const quantity = balance / p.close;
      position = { entryPrice: p.close, entryDate: p.date, quantity };
      trades.push({ type: 'BUY', date: p.date, price: p.close });
    } 
    else if (signal === 'SELL' && position) {
      const profit = (p.close - position.entryPrice) * position.quantity;
      const profitPercent = ((p.close - position.entryPrice) / position.entryPrice) * 100;
      balance += profit;
      trades.push({ 
        type: 'SELL', 
        date: p.date, 
        price: p.close, 
        profit, 
        profitPercent 
      });
      position = null;
    }

    const currentEquity = position ? position.quantity * p.close : balance;
    equityCurve.push({ date: p.date, value: currentEquity });
  }

  // Stats calculation
  const sellTrades = trades.filter(t => t.type === 'SELL');
  const totalTradesCount = sellTrades.length;
  const winningTradesCount = sellTrades.filter(t => (t.profit || 0) > 0).length;
  const totalReturn = ((balance - initialBalance) / initialBalance) * 100;
  
  const actualStartIdx = Math.min(startIdx, prices.length - 1);
  const benchmarkReturn = ((prices[prices.length - 1].close - prices[actualStartIdx].close) / prices[actualStartIdx].close) * 100;

  let maxEquity = initialBalance;
  let maxDD = 0;
  equityCurve.forEach(e => {
    if (e.value > maxEquity) maxEquity = e.value;
    const dd = (maxEquity - e.value) / (maxEquity || 1);
    if (dd > maxDD) maxDD = dd;
  });

  return {
    totalReturn,
    winRate: totalTradesCount > 0 ? (winningTradesCount / totalTradesCount) * 100 : 0,
    totalTrades: totalTradesCount,
    winningTrades: winningTradesCount,
    losingTrades: totalTradesCount - winningTradesCount,
    maxDrawdown: maxDD * 100,
    benchmarkReturn,
    equityCurve,
    trades
  };
}
