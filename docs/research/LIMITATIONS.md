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

- STEP 03.2 ghi nhận 48/50 danh tính và 30/50 đặc tả đủ bằng chứng. STEP 04 đã bổ sung nguồn cho F030, F033 và các đặc điểm dùng để dựng 50 mẫu hoa. Phạm vi đối chiếu và giới hạn của từng mẫu nằm trong [đặc tả hình thái](../ui-ux/FLOWER_VISUAL_SPECIFICATIONS.md).
- Tên hiển thị tiếng Việt chưa được rà soát độc lập với nguồn danh pháp thực vật tiếng Việt.
- Hồ sơ hình ảnh được liệt kê làm liên kết tham khảo, nhưng ảnh nhúng chưa được kiểm tra độc lập dưới dạng ảnh.
- Palette HEX, tỷ lệ đầu hoa/thân và giản lược pixel-art là quyết định thiết kế, không phải kết quả khoa học.
- Không coi mô tả đang pending là atlas thực vật hoặc brief cuối cho sprite.

## Sản phẩm và quyền riêng tư

- Câu trả lời cần gửi đến API composition để tạo bó/thư, nhưng backend không lưu hồ sơ; response personalized `no-store` và không log nội dung.
- Bản lưu ở LocalStorage không mã hóa; người chia sẻ browser profile có thể đọc. Xóa dữ liệu loại bỏ key save và backup cũ, nhưng không xóa browser data khác.
- Chưa có user research, đánh giá chuyên gia độc lập, kiểm chứng dịch thuật, accessibility audit đầy đủ hoặc nghiên cứu triển khai.
- Kiểm tra cấu trúc/test/build không chứng minh tính khoa học hoặc an toàn cho mọi người dùng.

## Phạm vi bản cuối

Các ghi nhận thiếu nguồn tại STEP 03.2 là trạng thái lịch sử trước khi STEP 04 hoàn tất bộ sprite. Bản cuối giữ 50 mẫu và các giới hạn theo loài trong đặc tả hình thái. Bốn câu hỏi chăm hoa là ẩn dụ thiết kế. Hoạt ảnh và tiến độ phản ánh thao tác chơi, còn phản hồi cảm xúc không quyết định trạng thái bó hoa.
