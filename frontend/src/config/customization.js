export const defaults = {shape: 0, color: 3, decor: 0, wall: 0, pattern: 1, window: 0, item: 3};
export const vaseColors = ['#e8a5ba', '#b9d9ba', '#b5d3eb', '#c7b4e6', '#f0d291'];
export const wallColors = ['#f5e0e5', '#eee0f5', '#e0eddf', '#dfeaf5', '#faf0d6', '#f5d9d2', '#d9eded', '#e3ddf3', '#e9ead3', '#e8dce7'];
export const shapeNames = ['Bình tròn', 'Cổ cao', 'Bình vuông', 'Bình bầu', 'Bình loe', 'Bình thon', 'Hai tầng', 'Bình thấp', 'Chân đế', 'Góc cạnh'];
export const decorNames = ['Nơ nhỏ', 'Trái tim', 'Hoa nhỏ', 'Chấm bi', 'Sọc kem'];
export const patternNames = ['Trơn', 'Chấm nhỏ', 'Sọc dọc', 'Ô vuông', 'Hoa tí hon'];
export const windowNames = ['Vòm', 'Vuông', 'Tròn', 'Hai cánh', 'Mái nhọn'];
export const itemNames = ['Khung ảnh', 'Thiên thần', 'Chó nhỏ', 'Mèo nhỏ', 'Đĩa bánh', 'Đồng hồ'];

export const customizationSizes = {
  shape: shapeNames.length,
  color: vaseColors.length,
  decor: decorNames.length,
  wall: wallColors.length,
  pattern: patternNames.length,
  window: windowNames.length,
  item: itemNames.length,
};
