# Nền tảng thiết kế trò chơi và quy tắc an toàn

## Câu hỏi thiết kế

My Bouquet dùng câu hỏi tự suy ngẫm như đầu vào cho một trò chơi sáng tạo, không phải công cụ đo lường sức khỏe. Nghiên cứu trò chơi hóa (R10–R12) chưa được xác minh toàn văn trong lần rà soát; quyền tự chủ, tiến trình và phản hồi vì vậy là giả thuyết thiết kế cần đánh giá, không phải hiệu quả đã chứng minh.

## Quy tắc nghiệp vụ

`game-design-evidence.json` là nguồn chuẩn cho BR01–BR12:

1. Không tính điểm sức khỏe tổng hợp.
2. Khó khăn không mở khóa phần thưởng có giá trị cao hơn.
3. Niềm vui không phải đáp án đúng.
4. Hoa không héo theo câu trả lời.
5. Bỏ lỡ daily care không làm mất hoa.
6. Không tạo streak gây áp lực.
7. Tự nguyện trả lời.
8. Có thể rời hoặc hoãn.
9. Tùy chỉnh không phụ thuộc cảm xúc.
10. Không hiển thị điểm lâm sàng.
11. Nêu rõ mục đích phi lâm sàng.
12. Phân biệt finding nghiên cứu với giả thuyết dự án.

## Đánh giá gameplay hiện tại

- Mỗi câu/mức cho một hoa, giá trị và vai trò sưu tầm ngang nhau; không có điểm thưởng cảm xúc.
- Bó hoa cũ chỉ được thay sau khi người chơi xác nhận bắt đầu bộ mới và việc tạo bó mới hoàn tất.
- Có thể hoãn questionnaire, tiếp tục sau hoặc khởi động lại có xác nhận.
- Daily care hiện tại cho phép trả lời Có/Chưa hoặc quay lại sau; câu trả lời không thay đổi nội dung phần thưởng, không làm hoa héo và không tạo chuỗi ngày.
- Sắp xếp hoa, tùy chỉnh bình/góc và sổ hoa không phụ thuộc câu trả lời cụ thể.
- API composition nhận đáp án để tạo nội dung; trả `no-store`, không có analytics/log nội dung cá nhân hóa trong ứng dụng.
- Câu trả lời, thư, bó hoa và tiến trình lưu local; có thao tác xóa kèm xác nhận, bao gồm khóa backup cũ.

## Quyền riêng tư và lựa chọn

LocalStorage không được mã hóa: người dùng chung browser profile có thể xem dữ liệu. Người chơi được báo điều này và có thể xóa bản lưu. Không có URL query để reset âm thầm. Trạng thái mặc định rỗng không được ghi lại cho đến khi có dữ liệu tiến trình/cài đặt.

## Đánh giá sau này

Không suy ra lợi ích sức khỏe từ engagement, số lần chăm hoa hoặc completion. Cần usability test cho quyền dừng, hiểu thông báo phi lâm sàng, khả năng xóa dữ liệu, khả năng đọc questionnaire và tính dễ dùng với công nghệ hỗ trợ. Không dùng bản release này cho nghiên cứu sức khỏe nếu chưa có phê duyệt và quy trình phù hợp.
