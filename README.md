# Game: My Bouquet

My Bouquet là game web React phong cách pixel pastel về sự tự suy ngẫm và chăm sóc bản thân. Người chơi trả lời 10 câu hỏi bằng tiếng Việt, nhận một bó hoa 10 bông tương ứng, sắp xếp và trang trí góc hoa, sau đó mở lá thư dành riêng cho lựa chọn của mình.

Đây là một trải nghiệm thư giãn, không phải công cụ đánh giá hoặc chẩn đoán sức khỏe tâm lý.

## Tính năng chính

- 10 câu hỏi với 5 mức trả lời, tạo ra 9.765.625 tổ hợp bó hoa bằng mã cơ số 5.
- 50 mẫu hoa pixel art có tên, ý nghĩa và thông điệp. Bộ sưu tập 25 mẫu hoa và thư của phiên bản trước vẫn có trong tiến trình cũ.
- Lá thư năm đoạn được backend ghép tất định từ 10 thông điệp đã chọn.
- Xếp 10 bông hoa theo ba lớp. Kéo chuột, kéo bằng cảm ứng hoặc dùng phím mũi tên để chỉnh và lưu vị trí.
- Tùy chỉnh bình hoa, tường, cửa sổ và đồ vật trong phòng.
- Mở phong thư để đọc nội dung được tạo từ backend; API thư cũ vẫn tương thích.
- Chăm hoa hằng ngày bằng các hoạt động tưới nước, đón nắng và tỉa lá.
- Sổ hoa theo dõi các mẫu đã khám phá, có bộ lọc và thông tin thực vật theo từng mẫu.
- Nhạc nền và hiệu ứng âm thanh được tạo bằng Web Audio API.
- Tiến trình chơi và tùy chỉnh được lưu trong LocalStorage của trình duyệt.

## Công nghệ

- Frontend: React 19, Vite 6, JavaScript, SVG/CSS pixel art.
- Backend: Node.js 22+, Express 5, CORS.
- Dữ liệu: các tệp JSON chứa 25 loại hoa và 3.125 lá thư.
- Kiểm thử: Node.js test runner.
- Triển khai: frontend có thể chạy trên Vercel, backend trên Render.

## Cấu trúc dự án

```text
Game - My Bouquet/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/common/
│   │   ├── features/
│   │   ├── graphics/
│   │   ├── audio/
│   │   ├── services/
│   │   ├── storage/
│   │   ├── styles/
│   │   └── main.jsx
│   ├── tests/
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── data/legacy/letters/
│   ├── tests/
│   └── package.json
├── docs/
├── knowledge-base/
├── render.yaml
└── README.md
```

The versioned `knowledge-base/` supplies the V2 runtime used by both frontend and backend. Research-only rationales and source evidence are kept separately from runtime records and are not included in the frontend production bundle. The legacy 25-flower data remains in its existing deployment-local copies; a frontend test checks that those copies stay identical.

See the [architecture overview](docs/architecture/PROJECT_STRUCTURE.md), [API contract](docs/api/API_CONTRACT.md), and [regression test report](docs/testing/REGRESSION_TEST_REPORT.md) for module responsibilities, data flow, and verification details.

## API

| Method | Endpoint | Mô tả |
|---|---|---|
| GET | `/` | Thông tin cơ bản của API |
| GET | `/api/hello` | Kiểm tra endpoint HW4 |
| GET | `/api/health` | Kiểm tra trạng thái server |
| GET | `/api/flowers` | Danh sách legacy 25 loại hoa |
| GET | `/api/letters/:combination` | Thư legacy theo mã gồm 5 chữ số từ 1 đến 5 |
| GET | `/api/v2/questions` | Câu hỏi và thang trả lời V2 |
| GET | `/api/v2/flowers` | Danh sách 50 loại hoa V2 |
| POST | `/api/v2/bouquets/compose` | Kiểm tra câu trả lời và ghép bó hoa/thư V2 |

Backend không sử dụng database và không lưu tiến trình người chơi. Endpoint ghép bó hoa không cache phản hồi cá nhân hóa.

## Knowledge base V2

`knowledge-base/v2/` là nguồn chuẩn cho 10 câu hỏi tự suy ngẫm, thang trả lời năm mức, 50 ánh xạ hoa và 50 thông điệp. Nội dung không phải công cụ lâm sàng; không tính điểm, chẩn đoán hoặc phân loại người chơi. Tệp runtime chỉ chứa dữ liệu cần cho gameplay; `research-metadata.json`, nguồn nghiên cứu và bằng chứng hoa được ghép vào bộ dữ liệu nghiên cứu đầy đủ khi kiểm định. Xem [khung nghiên cứu](docs/research/RESEARCH_FRAMEWORK.md), [căn cứ câu hỏi](docs/research/QUESTIONNAIRE_EVIDENCE.md), [ánh xạ hoa](docs/research/FLOWER_MAPPING_EVIDENCE.md) và [giới hạn](docs/research/LIMITATIONS.md).

Xem thêm [thiết kế thuật toán STEP 03](docs/step03/IMPLEMENTATION.md), [API và migration](docs/step03/API_AND_STORAGE.md), [benchmark](docs/step03/BENCHMARK.md) và [báo cáo kiểm thử](docs/testing/REGRESSION_TEST_REPORT.md).

STEP 04 thêm [bộ mẫu hoa](docs/ui-ux/FLOWER_GRAPHICS_CATALOG.md), [bố cục bó hoa](docs/algorithms/BOUQUET_ARRANGEMENT_ENGINE.md) và [kiểm thử đồ họa](docs/testing/STEP04_TEST_REPORT.md). Khi chạy frontend cục bộ, mở `/flower-gallery.html` để xem 50 sprite.

## Deploy và nộp HW4

HW4 yêu cầu triển khai API Hello World dùng Node.js và Express trên Render. Tạo dịch vụ từ `render.yaml`, sau đó kiểm tra `/api/health` và `/api/hello` trên URL public của backend. Khi triển khai frontend lên Vercel, đặt `VITE_API_URL` thành URL backend và thêm origin frontend vào `FRONTEND_ORIGINS` trên Render.

Khi đưa lên GitHub, dùng **nội dung bên trong `Game - My Bouquet`** làm gốc repository: phải thấy ngay `backend/`, `frontend/` và `render.yaml`.

Build frontend yêu cầu `VITE_API_URL` là URL gốc backend, ví dụ `https://your-api.onrender.com`, không có `/api`. Thiếu hoặc sai định dạng sẽ dừng build để tránh xuất bản game không mở được thư. Cấu hình này không cần khi chạy `npm run dev`. Vì frontend và backend dùng module tại `knowledge-base/`, cấu hình Vercel phải cho phép build đọc các tệp ngoài `frontend/` (hoặc dùng repository root làm build context); Render giữ `rootDir: backend` nhưng cần giữ các tệp cùng repository trong build context.

## Chạy trên máy

Yêu cầu Node.js 22 trở lên. Chạy backend và frontend ở hai terminal riêng, cùng bắt đầu từ thư mục gốc repository.

```bash
cd backend
npm ci
npm start
```

```bash
cd frontend
npm ci
npm run dev
```

Mở game tại `http://127.0.0.1:5175`. Frontend đã được cấu hình proxy các request `/api` tới backend tại cổng `3001`.

## Kiểm thử

```bash
cd backend
npm test

cd ../frontend
npm test

cd ../knowledge-base
npm test
```

## Biến môi trường triển khai

- Frontend: `VITE_API_URL` là URL public của backend.
- Backend: `FRONTEND_ORIGINS` là danh sách origin frontend được phép truy cập, phân tách bằng dấu phẩy.
