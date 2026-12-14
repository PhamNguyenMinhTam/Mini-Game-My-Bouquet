// Sizes and names are append-only because saves store zero-based catalog IDs.
export const defaults = {
  shape: 0, color: 3, decor: 0, wall: 0, pattern: 1, window: 0, item: 3,
  curtainStyle: 0, curtainColor: 0, curtainPattern: 0,
  frameColor: 0, tableStyle: 0, tableColor: 0, clothStyle: 3, clothColor: 0, clothPattern: 0,
};

export const vaseColors = [
  '#e8a5ba', '#b9d9ba', '#b5d3eb', '#c7b4e6', '#f0d291',
  '#b76d75', '#6e9a8e', '#677fa9', '#9679af', '#dc8f6e',
  '#b9aca1', '#f1e5ca', '#986d52', '#7495a1', '#697b51',
];
export const wallColors = [
  '#f5e0e5', '#eee0f5', '#e0eddf', '#dfeaf5', '#faf0d6',
  '#f5d9d2', '#d9eded', '#e3ddf3', '#e9ead3', '#e8dce7',
  '#e7bdbb', '#d8c0a4', '#c9d9c1', '#b9cde1', '#c7b6d6',
  '#d7c6b7', '#ecce9e', '#bfd9d3', '#c9c7c4', '#dec3d1',
];
export const shapeNames = ['Bình tròn', 'Cổ cao', 'Bình vuông', 'Bình bầu', 'Bình loe', 'Bình thon', 'Hai tầng', 'Bình thấp', 'Chân đế', 'Góc cạnh',
  'Gốm cổ có quai', 'Thủy tinh gân', 'Sứ thanh cao', 'Bình lệch vai', 'Bình hai quai'];
export const decorNames = ['Nơ nhỏ', 'Trái tim', 'Hoa nhỏ', 'Chấm bi', 'Sọc kem', 'Ô gingham', 'Sao nhỏ', 'Cành lá', 'Hoa hồng', 'Vân sóng', 'Viền ren', 'Trơn'];
export const patternNames = ['Trơn', 'Chấm nhỏ', 'Sọc dọc', 'Ô vuông', 'Hoa tí hon',
  'Cành lá', 'Quả trám', 'Sọc ngang', 'Ô gingham', 'Hoa cổ điển', 'Vòng cung', 'Chấm thoi'];
export const windowNames = ['Vòm', 'Vuông', 'Tròn', 'Hai cánh', 'Mái nhọn',
  'Chữ nhật ngang', 'Cửa kiểu Pháp', 'Hai ô đứng', 'Góc vườn', 'Bát giác'];
export const itemNames = ['Khung ảnh', 'Thiên thần', 'Chó nhỏ', 'Mèo nhỏ', 'Đĩa bánh', 'Đồng hồ',
  'Chồng sách', 'Đèn bàn', 'Nến', 'Cây trong chậu', 'Tách trà', 'Ấm trà', 'Gấu bông', 'Thỏ nhỏ',
  'Hộp nhạc', 'Chai thủy tinh', 'Vườn kính', 'Giỏ mây', 'Nấm gốm', 'Nhà chim'];
export const curtainStyles = ['Cổ điển', 'Buộc gọn', 'Rèm lửng', 'Xếp bèo', 'Rèm ren', 'Rèm nhà vườn'];
export const curtainColors = [
  ['Kem', '#f3dfbe'], ['Ngà', '#fff0df'], ['Hồng phấn', '#e2a5b5'], ['San hô', '#ec9a88'],
  ['Oải hương', '#bba3d3'], ['Xanh trời', '#a7c9e3'], ['Xanh xô thơm', '#a9bc9c'], ['Xanh bạc hà', '#a9d5bd'],
  ['Vàng mù tạt', '#d9ae60'], ['Đào', '#f2bda2'], ['Xanh chàm', '#7085b5'], ['Mận', '#ac769c'],
];
export const curtainPatterns = ['Trơn', 'Chấm nhỏ', 'Sọc dọc', 'Ô gingham', 'Hoa nhỏ', 'Trái tim', 'Ngôi sao', 'Viền ren'];

export const frameColors = [
  ['Gỗ hồng', '#967287'], ['Ngà', '#b49f85'], ['Gỗ sồi', '#a27954'], ['Óc chó', '#745143'],
  ['Xanh rêu', '#627957'], ['Xanh biển', '#597d94'], ['Xanh chàm', '#63638c'],
  ['Đỏ gạch', '#a45d58'], ['Đồng mật', '#ac7949'], ['Tím mận', '#795573'],
];

// Name, top, side, highlight, outline. Each palette works with every silhouette.
export const tableColors = [
  ['Gỗ tự nhiên', '#e6c9b9', '#b58c73', '#fff0d9', '#a5879a'],
  ['Gỗ mật ong', '#d9a86d', '#b7834c', '#f5d59f', '#8e6049'],
  ['Óc chó', '#96705c', '#664339', '#c29a7a', '#583d3e'],
  ['Gỗ bạch dương', '#e2c9a0', '#b59a74', '#fff2ce', '#93795c'],
  ['Xanh xô thơm', '#a9ba9a', '#7c967d', '#dbe7bd', '#5f7468'],
  ['Xanh slate', '#8eaabd', '#5d819b', '#bddeea', '#4c637c'],
  ['Hồng đất', '#c88d9d', '#a86579', '#eeb7bc', '#8c576e'],
  ['Tím oải hương', '#ad99c0', '#826d9c', '#d9c9ea', '#69587f'],
  ['Kem sơn', '#e8d8bd', '#c0a88b', '#fff5dd', '#988270'],
  ['Xanh cổ vịt', '#749a99', '#507f7e', '#a8cebd', '#46666e'],
];
export const tableStyles = ['Gỗ tự nhiên', 'Chân cong cổ điển', 'Tối giản', 'Bàn nhà nông', 'Mép bo tròn', 'Sơn pastel', 'Bàn óc chó', 'Bàn nhà vườn'];
export const clothStyles = ['Không trải khăn', 'Phủ toàn bàn', 'Khăn ngắn', 'Khăn dải giữa', 'Khăn viền ren', 'Khăn rủ nhà vườn', 'Tấm lót'];
export const clothColors = [
  ['Hồng phấn', '#f6e5ec'], ['Kem', '#efe1bd'], ['Đào', '#edb19b'], ['Hồng đất', '#cc8f9c'],
  ['Đỏ gạch', '#b96e67'], ['Mật ong', '#e0b664'], ['Xanh xô thơm', '#a8bf9c'], ['Xanh ngọc', '#78aaa6'],
  ['Xanh trời', '#9bbad9'], ['Xanh chàm', '#737eab'], ['Oải hương', '#b5a1cf'], ['Mận', '#946c91'],
];
export const clothPatterns = ['Trơn', 'Chấm nhỏ', 'Sọc dọc', 'Ô gingham', 'Hoa nhỏ', 'Hoa hồng',
  'Cành lá', 'Trái tim', 'Ngôi sao', 'Viền ren', 'Sóng nhỏ', 'Quả trám'];

const catalogs = {
  shape: shapeNames, color: vaseColors, decor: decorNames, wall: wallColors, pattern: patternNames,
  window: windowNames, frameColor: frameColors, item: itemNames, curtainStyle: curtainStyles,
  curtainColor: curtainColors, curtainPattern: curtainPatterns, tableStyle: tableStyles,
  tableColor: tableColors, clothStyle: clothStyles, clothColor: clothColors, clothPattern: clothPatterns,
};
export const customizationSizes = Object.fromEntries(Object.entries(catalogs).map(([field, items]) => [field, items.length]));
