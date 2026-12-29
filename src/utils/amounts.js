// Scales amounts written by hand, such as "2½ lbs", "4-5" or "1 cup (240 ml)".

const FRACTIONS = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
const SIGNS = Object.keys(FRACTIONS).join('');
const NUMBER = `(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?(?:\\s?[${SIGNS}])?|[${SIGNS}])`;
const LEADING = new RegExp(`^(${NUMBER})(?:(\\s*[-–]\\s*)(${NUMBER}))?`);

const toNumber = (text) => {
  const value = text.trim();
  const sign = value.match(new RegExp(`[${SIGNS}]`));
  if (sign) return (parseFloat(value) || 0) + FRACTIONS[sign[0]];
  return value.split(/\s+/).reduce((sum, part) => {
    const [top, bottom] = part.split('/').map(Number);
    return sum + (bottom ? top / bottom : top);
  }, 0);
};

export const formatNumber = (value) => {
  if (value >= 100) return String(Math.round(value / 5) * 5);
  if (value >= 10) return String(Math.round(value));
  const whole = Math.floor(value);
  const steps = [[0, ''], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
  const [step, sign] = steps.reduce((best, next) =>
    Math.abs(next[0] - (value - whole)) < Math.abs(best[0] - (value - whole)) ? next : best);
  const total = whole + (step === 1 ? 1 : 0);
  if (!total && !sign) return '¼';
  return `${total || ''}${sign}`;
};

const scaleLeading = (text, factor) =>
  text.replace(LEADING, (_, from, dash, to) =>
    formatNumber(toNumber(from) * factor) + (to ? `${dash}${formatNumber(toNumber(to) * factor)}` : ''));

// `whole` is for things you can't buy part of, such as eggs.
export const scaleAmount = (amount, factor, whole = false) => {
  const text = String(amount || '');
  if (factor === 1 || !LEADING.test(text)) return text;
  if (whole) return text.replace(LEADING, (_, from) => String(Math.max(1, Math.round(toNumber(from) * factor))));
  const scaled = scaleLeading(text, factor);
  // "1 can (400 g)" describes the can, so only the count changes.
  if (/\b(cans?|jars?|tins?|packages?|packets?|bottles?)\b/i.test(text)) return scaled;
  // "1 cup (240 ml)" says the same amount twice, so both change.
  return scaled.replace(/\(([^)]*)\)/, (_, inside) => `(${scaleLeading(inside, factor)})`);
};
