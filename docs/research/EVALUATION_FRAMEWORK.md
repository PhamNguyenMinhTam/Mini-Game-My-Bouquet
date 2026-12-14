# Khung đánh giá trước phát hành

## Mục đích

Đây là kế hoạch đánh giá sản phẩm và dữ liệu, không phải báo cáo kết quả nghiên cứu người dùng. Không có mẫu người dùng, dữ liệu đo lường, hiệu quả hoặc ngưỡng định lượng nào được suy đoán trong STEP 03.1.

## Các lớp đánh giá

1. **Nội dung:** chuyên gia ngôn ngữ, tâm lý học/đạo đức nội dung và botanical reviewer rà soát construct, câu chữ, giới hạn và danh tính từng hoa.
2. **Hiểu biết:** kiểm tra người chơi hiểu “tự suy ngẫm, không phải đánh giá sức khỏe”, kỳ 14 ngày, không có đáp án đúng/sai và cách hoãn.
3. **Tự chủ:** kiểm tra tiếp tục, khởi động lại, hoãn, tạo bó mới và xóa dữ liệu; xác nhận bó cũ không mất nếu bó mới thất bại.
4. **Tính công bằng:** kiểm thử hoa/letter/care có giá trị ngang nhau ở mọi mức; bỏ lỡ ngày không gây mất tiến trình/streak.
5. **Khả năng tiếp cận:** bàn phím, focus, screen reader, contrast, zoom và reduced motion.
6. **Quyền riêng tư:** xác nhận local storage, shared-profile notice, không log câu trả lời/thư và xóa cả backup.
7. **Kỹ thuật:** kiểm tra schema, version compatibility, deterministic composition, no-store, runtime bundle isolation và build.

## Gate trước STEP 04

- Validator và test suites đạt.
- IDs, mappings, message links và cached save compatibility không đổi ngoài versioned metadata.
- Từng tên khoa học, tên hiển thị, màu và hình thái được đối chiếu với botanical references.
- Từng visual spec có nguồn xác minh riêng hoặc được gắn blocker; không tạo asset cuối khi danh tính/hình thái chưa ổn định.
- Không mở rộng UI daily care hoặc graphics trong bước này.

## Kết quả hiện tại

Validator/test/build là kiểm tra cấu trúc và phần mềm, không phải xác nhận khoa học. 48/50 botanical identities đã xác minh ở cấp taxon được ghi; F030 và F033 vẫn pending. Có 30/50 visual specifications đủ chứng cứ hình thái/màu cho sản xuất; 20 mục vẫn cần thêm xác minh. Do đó STEP 04 readiness là **not ready**.
