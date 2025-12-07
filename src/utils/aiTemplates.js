// Seeded random for consistent fake data generation
const seededRandom = (seed) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// Generate dynamic fake data based on stock and day
const generateFakeData = (stockId, stockName, currentDay) => {
  const seed = stockId.charCodeAt(1) * 1000 + currentDay;
  
  // Generate consistent random values
  const rand1 = seededRandom(seed);
  const rand2 = seededRandom(seed + 1);
  const rand3 = seededRandom(seed + 2);
  const rand4 = seededRandom(seed + 3);
  const rand5 = seededRandom(seed + 4);
  const rand6 = seededRandom(seed + 5);
  
  return {
    // Technical indicators
    rsi: Math.floor(30 + rand1 * 40), // 30-70
    macdSignal: rand2 > 0.5 ? '매수' : '매도',
    volume: Math.floor(5 + rand3 * 15), // 5-20M
    supportLevel: Math.floor(rand4 * 100),
    resistanceLevel: Math.floor(50 + rand5 * 50),
    
    // Sentiment data
    positiveRatio: Math.floor(40 + rand1 * 40), // 40-80%
    mentionCount: Math.floor(500 + rand2 * 2000), // 500-2500
    topKeyword: ['AI혁명', '실적호조', '신제품', '규제우려', '경쟁심화'][Math.floor(rand3 * 5)],
    
    // Financial metrics
    revenueGrowth: (5 + rand4 * 30).toFixed(1), // 5-35%
    profitMargin: (10 + rand5 * 25).toFixed(1), // 10-35%
    peRatio: (15 + rand6 * 25).toFixed(1), // 15-40
    debtRatio: (20 + rand1 * 50).toFixed(1), // 20-70%
    
    // News sentiment
    newsPositive: Math.floor(30 + rand2 * 40), // 30-70%
    newsNegative: Math.floor(10 + rand3 * 20), // 10-30%
    
    // Macro correlation
    interestSensitivity: rand4 > 0.5 ? '높음' : '보통',
    dollarCorrelation: rand5 > 0.6 ? '양의 상관' : '음의 상관',
  };
};

// 백엔드에 사전 저장된 AI 분석을 흉내 내는 동적 데이터
const DEFAULT_ANALYSES = {
  integrated: (stockName, data) =>
    `통합 분석 (Gemini)
━━━━━━━━━━━━━━━━━━━━
📊 기술적 분석
• RSI: ${data.rsi} ${data.rsi > 60 ? '(과매수 구간)' : data.rsi < 40 ? '(과매도 구간)' : '(중립)'}
• MACD: ${data.macdSignal} 신호
• 거래량: ${data.volume}M (전일 대비 ${data.volume > 12 ? '증가' : '감소'})

💡 핵심 포인트
${stockName}는 현재 ${data.rsi > 55 ? '강세' : data.rsi < 45 ? '약세' : '횡보'} 구간으로 분석됩니다. 최근 수급 패턴과 가격 모멘텀을 종합할 때, ${data.macdSignal === '매수' ? '상승 여력이 남아있으나' : '조정 가능성이 있어'} 신중한 접근이 필요합니다.

🎯 투자 전략
• 목표 비중: ${data.rsi > 60 ? '8-12%' : '12-18%'}
• 진입 전략: ${data.rsi < 50 ? '적극적 분할 매수' : '조정 대기 후 매수'}
• 손익 기준: 5일 단위 리밸런싱`,

  news: (stockName, data) =>
    `뉴스 분석 (Gemini)
━━━━━━━━━━━━━━━━━━━━
📰 최신 뉴스 분석 (24시간)
• 긍정적 뉴스: ${data.newsPositive}%
• 부정적 뉴스: ${data.newsNegative}%
• 중립적 뉴스: ${100 - data.newsPositive - data.newsNegative}%

🔍 주요 키워드
"${data.topKeyword}"가 가장 많이 언급되고 있으며, 이는 ${data.newsPositive > 50 ? '긍정적' : '부정적'} 시그널로 해석됩니다.

⚠️ 리스크 요인
${data.newsNegative > 25 ? '규제 및 경쟁 이슈가 부각되고 있어 단기 변동성 확대 가능.' : '뉴스 리스크는 제한적이나, 돌발 이벤트 모니터링 필요.'}

💼 투자 제안
• 이벤트 리스크: ${data.newsNegative > 25 ? '높음 - 보수적 접근' : '보통 - 정상 매매'}
• 포지션 조정: ${data.newsPositive > 60 ? '긍정 모멘텀 활용' : '관망 후 진입'}`,

  reddit: (stockName, data) =>
    `Reddit 센티먼트 (Gemini)
━━━━━━━━━━━━━━━━━━━━
🗣️ 소셜 미디어 분석 (48시간)
• 언급량: ${data.mentionCount.toLocaleString()}건
• 긍정 비율: ${data.positiveRatio}%
• 주요 키워드: "${data.topKeyword}"

📊 커뮤니티 온도
${data.positiveRatio > 65 ? '🔥 매우 뜨거움 - 과열 주의' : data.positiveRatio > 50 ? '😊 긍정적 - 건전한 관심' : '😐 중립적 - 관망세'}

💬 투자자 심리
r/stocks, r/investing 분석 결과 ${stockName}에 대한 개인투자자들의 관심이 ${data.mentionCount > 1500 ? '급증' : '꾸준히 유지'}되고 있습니다. ${data.positiveRatio > 70 ? '과도한 낙관론이 감지되어 단기 조정 가능성' : '건전한 투자 심리 유지 중'}에 주목해야 합니다.

⚡ 전략 제안
• 포지션 크기: ${data.positiveRatio > 70 ? '소규모 (과열 구간)' : '적정 비중 유지'}
• 진입 타이밍: ${data.mentionCount > 1800 ? '과열 경계, 조정 대기' : '정상 매매 가능'}`,

  financial: (stockName, data) =>
    `재무제표 분석 (Gemini)
━━━━━━━━━━━━━━━━━━━━
💰 주요 재무 지표 (최근 4분기)
• 매출 성장률: ${data.revenueGrowth}% YoY
• 영업이익률: ${data.profitMargin}%
• PER: ${data.peRatio}배
• 부채비율: ${data.debtRatio}%

📈 실적 평가
${data.revenueGrowth > 20 ? '높은 성장성을 보이며' : data.revenueGrowth > 10 ? '안정적인 성장을 유지하며' : '성장 둔화가 관찰되며'}, 영업이익률은 ${data.profitMargin > 25 ? '우수한' : data.profitMargin > 15 ? '양호한' : '개선이 필요한'} 수준입니다.

🎯 밸류에이션
현재 PER ${data.peRatio}배는 업종 평균 대비 ${parseFloat(data.peRatio) > 30 ? '고평가' : parseFloat(data.peRatio) > 20 ? '적정' : '저평가'} 구간으로 판단됩니다.

💡 투자 제안
• 재무 건전성: ${parseFloat(data.debtRatio) < 40 ? '우수' : parseFloat(data.debtRatio) < 60 ? '양호' : '주의'}
• 보유 전략: ${data.revenueGrowth > 15 && data.profitMargin > 20 ? '실적 모멘텀 유지 중 - 홀딩' : '실적 추이 모니터링 필요'}
• 목표가 조정: ${parseFloat(data.revenueGrowth) > 20 ? '상향 여력' : '현 수준 유지'}`,

  macro: (stockName, data) =>
    `거시경제 분석 (Gemini)
━━━━━━━━━━━━━━━━━━━━
🌍 거시 환경 영향도
• 금리 민감도: ${data.interestSensitivity}
• 달러 상관관계: ${data.dollarCorrelation}
• 경기 사이클: ${data.rsi > 55 ? '확장기' : '조정기'}

📊 주요 변수 분석
현재 금리 환경에서 ${stockName}는 ${data.interestSensitivity === '높음' ? '금리 변동에 민감하게 반응' : '상대적으로 방어적인 특성'}을 보이고 있습니다. 달러 강세 국면에서는 ${data.dollarCorrelation === '양의 상관' ? '수혜를 받을 것' : '부담이 될 수 있'}으로 예상됩니다.

⚠️ 리스크 시나리오
• 금리 인상: ${data.interestSensitivity === '높음' ? '높은 영향 - 헤지 필요' : '제한적 영향'}
• 경기 둔화: ${data.peRatio > 30 ? '밸류에이션 부담 증가' : '방어적 매력 부각'}

🎯 전략 제안
• 거시 헤지 비중: ${data.interestSensitivity === '높음' ? '25-30%' : '15-20%'}
• 리밸런싱: 주요 경제지표 발표 전후 점검
• 포지션 관리: ${data.rsi > 60 ? '이익 실현 고려' : '저점 매수 기회 대기'}`,
};

const STOCK_SPECIFIC_ANALYSES = {
  S1: {
    integrated:
      "엔비디아 통합 분석 (Gemini)\n- AI 가속기 수요와 ASP 인상분을 반영한 저장본입니다.\n- 데이터센터 수요가 견조해 중기 업사이드가 유지되나, 공급 제약 완화 시 단기 변동성 확대 가능.\n- 제안: 목표 비중 15%, 변동성 스파이크 시 분할 매수로 평균단가 관리.",
    reddit:
      "엔비디아 Reddit 분석 (Gemini)\n- r/nvidia, r/pcmasterrace 언급이 급증했으며, 긍정 키워드가 68%로 우세.\n- 옵션 갤럭시 글이 늘어 변동성 경고 신호도 함께 포착.\n- 제안: 옵션 만기 전후 델타/감마 움직임 주의, 현물 비중만 유지.",
  },
  S6: {
    news:
      "메타 플랫폼스 뉴스 분석 (Gemini)\n- 광고 수요 회복 및 비용 효율화 관련 긍정 헤드라인 비중이 62%.\n- 규제/프라이버시 관련 중립~부정 기사도 동반되어 방향성 혼조.\n- 제안: 실적 발표 전 이벤트 리스크 관리, 발표 후 추세 확인 후 증액.",
    integrated:
      "메타 플랫폼스 통합 분석 (Gemini)\n- 리얼스·광고 알고리즘 개선 효과가 반영된 사전 분석본입니다.\n- MAU/ARPU 개선이 이어지는 한 중립 이상 뷰 유지.\n- 제안: 단기 조정 시 매수, 중장기 비중 12% 내 관리.",
  },
  S9: {
    financial:
      "버크셔 해서웨이 재무제표 분석 (Gemini)\n- 보험 플로트 확대와 현금 포지션, 자사주 매입 기조를 반영했습니다.\n- 투자 포트폴리오 가치 변동성이 커 단기 수익률은 후행적.\n- 제안: 공격적 매수보다는 장기 보유 관점, 현금흐름 안정성에 베팅.",
    macro:
      "버크셔 해서웨이 거시경제 분석 (Gemini)\n- 금리 상승 국면에서도 보험 언더라이팅 마진이 방어적.\n- 장기 국채 수익률 변동이 포트폴리오 가치에 미치는 영향이 큼.\n- 제안: 금리 피크아웃 구간에서는 추가 비중 확대 여지.",
  },
};

export const getStoredAIAnalysis = (personaId, stockId, stockName, currentDay = 1) => {
  // Generate dynamic fake data based on stock and current day
  const fakeData = generateFakeData(stockId, stockName, currentDay);
  
  // Check for stock-specific override (for special cases)
  const stockAnalyses = STOCK_SPECIFIC_ANALYSES[stockId];
  if (stockAnalyses && stockAnalyses[personaId] && currentDay === 1) {
    // Use static template only on day 1 for specific stocks
    return stockAnalyses[personaId];
  }

  // Use dynamic template with fake data
  const template = DEFAULT_ANALYSES[personaId] || DEFAULT_ANALYSES.integrated;
  return template(stockName, fakeData);
};

// 뉴스 헤드라인 템플릿
export const generateNewsHeadline = (stockName, changeRate) => {
  const headlines = {
    positive_high: [
      `🚀 ${stockName} 급등! 투자자들 환호성 "다음 테슬라 탄생?"`,
      `📈 ${stockName}, 하루 만에 ${Math.abs(changeRate).toFixed(1)}% 폭등! 시장 들썩`,
      `🔥 ${stockName} 상한가 근접! "지금이 마지막 기회" 전문가 한목소리`,
      `💰 ${stockName} 돌풍! 개미투자자들 대박 행진`,
      `⚡ ${stockName} 급등에 증권가 긴급분석 "밸류에이션 재평가 시작"`,
    ],
    positive_low: [
      `📊 ${stockName}, 완만한 상승세 지속... 안정적 수익 기대`,
      `✅ ${stockName} 꾸준한 상승 "장기 투자 매력도 UP"`,
      `🎯 ${stockName}, 조용한 강세... 저평가 논란`,
      `📈 ${stockName} 단계적 상승, 전문가 "건전한 상승세"`,
    ],
    negative_high: [
      `💥 ${stockName} ${Math.abs(changeRate).toFixed(1)}% 급락! 무슨 일이?`,
      `⚠️ ${stockName} 폭락에 시장 패닉 "손절 러시"`,
      `😱 ${stockName} 추락... 개미투자자 "멘붕"`,
      `📉 ${stockName} 악재에 직격탄! 급매물 쏟아져`,
      `🔴 ${stockName} 급락 "버블 붕괴 시작?" 우려 확산`,
    ],
    negative_low: [
      `📉 ${stockName} 하락세... 투자심리 위축`,
      `😟 ${stockName}, 조정 국면 진입 "저가 매수 기회?"`,
      `⬇️ ${stockName} 소폭 하락, 시장 "관망세 우세"`,
      `📊 ${stockName} 약세 지속... 반등 시점은?`,
    ],
    neutral: [
      `😐 ${stockName} 보합세... 방향성 찾기 중`,
      `📊 ${stockName} 횡보장 지속 "기다림의 미학"`,
      `⚖️ ${stockName} 균형 유지... 다음 움직임에 주목`,
      `🔍 ${stockName} 변동성 축소, 시장 "숨고르기"`,
    ],
  };

  let category;
  if (changeRate > 5) category = 'positive_high';
  else if (changeRate > 0) category = 'positive_low';
  else if (changeRate < -5) category = 'negative_high';
  else if (changeRate < 0) category = 'negative_low';
  else category = 'neutral';

  const options = headlines[category];
  const randomIndex = Math.floor(Math.random() * options.length);
  return options[randomIndex];
};

