export const formatVND = (amount) => {
  const num = Number(amount) || 0;
  return '₫' + num.toLocaleString('en-US');
};
