const detectAEM = (html = '', headers = {}) => {
  const source = `${html} ${JSON.stringify(headers)}`.toLowerCase();
  let confidence = 0;

  const signals = [
    { pattern: '/content/', weight: 25 },
    { pattern: 'cq:', weight: 25 },
    { pattern: 'adobe experience manager', weight: 30 },
    { pattern: 'clientlibs', weight: 25 },
  ];

  signals.forEach(({ pattern, weight }) => {
    if (source.includes(pattern)) {
      confidence += weight;
    }
  });

  confidence = Math.min(confidence, 100);

  return {
    isAEM: confidence >= 40,
    confidence,
  };
};

module.exports = { detectAEM };
