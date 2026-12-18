const vndFormatter = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
export const formatVND = (amount) => vndFormatter.format(Number(amount || 0));