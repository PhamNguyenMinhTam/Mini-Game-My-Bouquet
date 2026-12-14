# Game: My Bouquet

My Bouquet là game web React phong cách pixel pastel về sự tự suy ngẫm và chăm sóc bản thân. Người chơi trả lời 10 câu hỏi bằng tiếng Việt, nhận một bó hoa 10 bông tương ứng, sắp xếp và trang trí góc hoa, sau đó mở lá thư dành riêng cho lựa chọn của mình.

Đây là một trải nghiệm thư giãn, không phải công cụ đánh giá hoặc chẩn đoán sức khỏe tâm lý.

## Tính năng chính

- 10 câu hỏi với 5 mức trả lời, tạo ra 9.765.625 tổ hợp bó hoa bằng mã cơ số 5.
- 50 mẫu hoa pixel art có tên, ý nghĩa và thông điệp. Bộ sưu tập 25 mẫu hoa và thư của phiên bản trước vẫn có trong tiến trình cũ.
- Lá thư năm đoạn được backend ghép tất định từ 10 thông điệp đã chọn.
- Xếp 10 bông hoa theo ba lớp. Kéo chuột, kéo bằng cảm ứng hoặc dùng phím mũi tên để chỉnh và lưu vị trí.
- Tùy chỉnh bình, tường, cửa sổ, rèm, bàn, khăn trải bàn và đồ vật. Chế độ Ngày/Đêm đổi bầu trời và giao diện, giữ màu nội thất đã chọn.
- Mở phong thư để đọc nội dung được tạo từ backend; API thư cũ vẫn tương thích.
- Bốn câu hỏi Có/Không mỗi ngày mở bốn hoạt động: tưới nước, đón sáng, tỉa lá và thay nước. Câu trả lời Không hiển thị lời động viên trong đám mây và dùng nhịp hoạt ảnh nhẹ hơn. Tiến độ và trạng thái hoa cập nhật khi hoạt ảnh hoàn tất.
- Sổ hoa có tìm kiếm, bộ lọc bộ sưu tập và thông tin từng mẫu. Thông báo chuyển sang đã đọc khi đóng bảng.
- Nhạc nền và hiệu ứng âm thanh được tạo bằng Web Audio API.
- Tiến trình, bố cục và tùy chỉnh được lưu trong LocalStorage theo trình duyệt. Có thể xóa dữ liệu game trong Cài đặt.

## Công nghệ

- Frontend: React 19, Vite 6, JavaScript, SVG/CSS pixel art.
- Backend: Node.js 22+, Express 5, CORS.
- Dữ liệu: JSON V2 dùng chung cho 50 ánh xạ hoa và thông điệp. Bộ 25 hoa và 3.125 lá thư dựng sẵn phục vụ tiến trình legacy.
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

Endpoint ghép bó nhận 10 cặp `{questionId, value}` với giá trị nguyên từ 0 đến 4 và phiên bản Knowledge Base. Thứ tự câu hỏi chuẩn xác định mười chữ số cơ số 5. Mã bó hoa là giá trị cơ số 5 cộng 1. Mỗi chữ số chọn một ánh xạ hoa và thông điệp. Backend ghép 10 thông điệp thành năm đoạn theo nhóm chủ đề. Câu trả lời chăm hoa không được gửi đến API.

## Knowledge base V2

`knowledge-base/v2/` là nguồn chuẩn cho 10 câu hỏi tự suy ngẫm, thang trả lời năm mức, 50 ánh xạ hoa và 50 thông điệp. Nội dung không phải công cụ lâm sàng; không tính điểm, chẩn đoán hoặc phân loại người chơi. Tệp runtime chỉ chứa dữ liệu cần cho gameplay; `research-metadata.json`, nguồn nghiên cứu và bằng chứng hoa được ghép vào bộ dữ liệu nghiên cứu đầy đủ khi kiểm định. Xem [khung nghiên cứu](docs/research/RESEARCH_FRAMEWORK.md), [căn cứ câu hỏi](docs/research/QUESTIONNAIRE_EVIDENCE.md), [ánh xạ hoa](docs/research/FLOWER_MAPPING_EVIDENCE.md) và [giới hạn](docs/research/LIMITATIONS.md).

Xem thêm [thiết kế thuật toán STEP 03](docs/step03/IMPLEMENTATION.md), [API và migration](docs/step03/API_AND_STORAGE.md), [benchmark](docs/step03/BENCHMARK.md) và [báo cáo kiểm thử](docs/testing/REGRESSION_TEST_REPORT.md).

STEP 04 thêm [bộ mẫu hoa](docs/ui-ux/FLOWER_GRAPHICS_CATALOG.md), [bố cục bó hoa](docs/algorithms/BOUQUET_ARRANGEMENT_ENGINE.md) và [kiểm thử đồ họa](docs/testing/STEP04_TEST_REPORT.md). Khi chạy frontend cục bộ, mở `/flower-gallery.html` để xem 50 sprite.

## Triển khai bản cuối

1. Sau khi đưa bản cuối lên nhánh GitHub dùng để triển khai, import repository vào Render bằng `render.yaml`, hoặc cập nhật Web Service hiện tại. Để trống **Root Directory** để runtime đọc được `knowledge-base/`. Dùng Build Command `npm ci --prefix backend`, Start Command `npm start --prefix backend` và Health Check Path `/api/health`. Đặt `NODE_VERSION=22`, `NODE_ENV=production` và `FRONTEND_ORIGINS` thành danh sách origin Vercel chính xác, phân cách bằng dấu phẩy, bỏ dấu gạch chéo cuối.
2. Trên Vercel chọn Vite, Root Directory `frontend` và bật **Include source files outside of the Root Directory in the Build Step**. Dùng Node.js 22 trở lên, Install Command `npm ci`, Build Command `npm run build` và Output Directory `dist`. Đặt `VITE_API_URL` bằng origin HTTPS của Render, ví dụ `https://your-api.onrender.com`.
3. Triển khai backend rồi frontend. Chạy `curl -f https://your-api.onrender.com/api/health` và `curl -f https://your-api.onrender.com/api/hello`. Trên URL Vercel, hoàn tất bộ câu hỏi với dữ liệu thử, kiểm tra request compose trả HTTP 200, mở thư và tải lại trang để kiểm tra tiến trình.

Build frontend yêu cầu một origin HTTP(S) hợp lệ qua `VITE_API_URL`. Chạy dev sử dụng proxy mặc định và không cần biến này. Lần gửi đầu có thể chậm nếu dịch vụ Render đang khởi động.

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

## Phạm vi sử dụng

Nghiên cứu gợi ý chủ đề và cách diễn đạt câu hỏi. Dữ liệu thực vật hỗ trợ tên và hình thái. Biểu tượng văn hóa và ánh xạ từ câu trả lời sang hoa là lựa chọn sáng tạo của game. Các tương tác chăm hoa là ẩn dụ và không dùng để suy ra tình trạng sức khỏe. Tiến trình không đồng bộ giữa thiết bị. Xem [giới hạn nghiên cứu](docs/research/LIMITATIONS.md) và [ẩn dụ chăm hoa](docs/step05/DAILY_CARE_METAPHORS.md).
