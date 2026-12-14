# Giới hạn và cách sử dụng

## Sức khỏe và đo lường

- My Bouquet là trò chơi tự suy ngẫm, không phải đánh giá, sàng lọc, chẩn đoán, tư vấn hay điều trị sức khỏe tâm lý.
- 10 câu là câu chữ tự soạn; chưa có nghiên cứu độ tin cậy, độ giá trị, chuẩn dân số, ngưỡng hoặc đánh giá chuyên gia.
- Không có điểm tổng, đảo chiều, phân loại người chơi hay suy luận bệnh lý/tính cách.
- Thang 5 mức và kỳ 14 ngày không tương đương PSS, WHO-5, REQ, UCLA Loneliness Scale, SCS hoặc MSPSS.
- Thư và strategy là giả thuyết biên tập; không có bằng chứng cho hiệu quả trị liệu của thư hay hoa ảo.

## Nguồn

- R03, R06–R08, R10–R13 và B02 còn pending do nội dung nguồn sơ cấp chưa đọc hoặc không truy cập được.
- R09 đã xác minh trang mô tả ấn phẩm, chưa đối chiếu trực tiếp toàn bộ kỹ thuật trong hướng dẫn.
- F01/F02/F03 chỉ xác nhận các liên hệ lịch sử cụ thể, không xác nhận biểu tượng phổ quát.
- Tuyên bố chưa xác minh không được nâng thành finding đã kiểm chứng. Không phát hiện tuyên bố điều trị lâm sàng trong baseline; do đó không tuyên bố đã “xóa” một hiệu quả trị liệu cụ thể.

## Hoa và đồ họa

- 48/50 botanical identities đã đối chiếu bằng hồ sơ taxon-specific; F030 (`Protea cynaroides`) và F033 (`Paeonia`) vẫn pending.
- 30/50 visual specs đủ chứng cứ hình thái phân biệt và màu trong phạm vi nguồn đã đọc; 20 specs còn một phần claim hình thái cần xác minh thêm.
- Tên hiển thị tiếng Việt chưa được rà soát độc lập với nguồn danh pháp thực vật tiếng Việt.
- Hồ sơ hình ảnh được liệt kê làm liên kết tham khảo, nhưng ảnh nhúng chưa được kiểm tra độc lập dưới dạng ảnh.
- Palette HEX, tỷ lệ đầu hoa/thân và giản lược pixel-art là quyết định thiết kế, không phải kết quả khoa học.
- Không coi mô tả đang pending là atlas thực vật hoặc brief cuối cho sprite.

## Sản phẩm và quyền riêng tư

- Câu trả lời cần gửi đến API composition để tạo bó/thư, nhưng backend không lưu hồ sơ; response personalized `no-store` và không log nội dung.
- Bản lưu ở LocalStorage không mã hóa; người chia sẻ browser profile có thể đọc. Xóa dữ liệu loại bỏ key save và backup cũ, nhưng không xóa browser data khác.
- Chưa có user research, đánh giá chuyên gia độc lập, kiểm chứng dịch thuật, accessibility audit đầy đủ hoặc nghiên cứu triển khai.
- Kiểm tra cấu trúc/test/build không chứng minh tính khoa học hoặc an toàn cho mọi người dùng.

## Trạng thái STEP 04

Release `3.2.0` vẫn bị chặn cho STEP 04 do F030/F033 và 26 visual specs chưa đủ chứng cứ hình thái. Hoàn tất các blocker và xác minh tên hiển thị trước khi vẽ sprite. STEP 03.2 không tự triển khai STEP 04, không deploy, commit hoặc push.
