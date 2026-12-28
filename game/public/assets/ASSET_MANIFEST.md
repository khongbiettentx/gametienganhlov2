# Danh mục & Quy chuẩn Asset (Giai đoạn 2)

Tài liệu này mô tả cấu trúc thư mục `public/assets/` và thông số kỹ thuật để thay thế 1-1 bằng asset Pixel Art HD hoàn chỉnh mà không cần sửa code.

## Quy chuẩn chung
- **Định dạng:** PNG nền trong suốt (trừ background).
- **Kích thước khung hình nhân vật / NPC:** `64x64 px` mỗi frame, gốc tọa độ bàn chân (`origin(0.5, 1)`).
- **Kích thước ô bản đồ chuẩn (Tile):** `32x32 px` (hoặc bội số `64x64 px`).

## Danh sách Asset mẫu Sơn Môn & Kiếm Khách

| Thành phần | Đường dẫn | Kích thước | Số frame & Thứ tự | Trạng thái |
|---|---|---|---|---|
| Nền Sơn Môn | `public/assets/maps/backgrounds/son_mon_bg.png` | `1280x720` | 1 ảnh tĩnh | Placeholder cấu trúc chuẩn |
| Trụ đá cổng | `public/assets/maps/areas/stone_pillar.png` | `64x96` | 1 ảnh PNG trong suốt | Placeholder cấu trúc chuẩn |
| Bia đá Cổ Ngữ | `public/assets/maps/areas/ancient_stele.png` | `64x80` | 1 ảnh PNG trong suốt | Placeholder cấu trúc chuẩn |
| Hình nhân gỗ | `public/assets/maps/areas/training_dummy.png` | `64x80` | 1 ảnh PNG trong suốt | Placeholder cấu trúc chuẩn |
| Đèn đá | `public/assets/maps/areas/stone_lantern.png` | `48x72` | 1 ảnh PNG trong suốt | Placeholder cấu trúc chuẩn |
| Spritesheet Kiếm Khách | `public/assets/characters/spritesheets/kiem_khach_sheet.png` | `256x128` (`64x64`/frame) | Hàng 0 (`0..3`): Idle<br>Hàng 1 (`4..7`): Walk | Placeholder cấu trúc chuẩn |
| Spritesheet NPC Sư phụ | `public/assets/npc/su_phu_sheet.png` | `256x64` (`64x64`/frame) | `0..3`: Idle | Placeholder cấu trúc chuẩn |
| Biểu tượng nhiệm vụ | `public/assets/ui/icons/quest_icons.png` | `96x32` (`32x32`/frame) | `0`: `!` Nhiệm vụ mới<br>`1`: `?` Trả nhiệm vụ<br>`2`: `★` Đang theo dõi | Placeholder cấu trúc chuẩn |

## Asset hiện có được tái sử dụng
- Chân dung & tư thế chiến đấu: `public/images/hero_1.webp`, `public/images/poses/hero_1_*.webp`
- Hiệu ứng chiến đấu: `public/vfx/*.png` + `*.json`
- Nhạc nền: `public/sfx/bgm_*.mp3`
