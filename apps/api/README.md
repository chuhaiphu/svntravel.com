# api

## Database

Database này chứa hai loại dữ liệu, và một câu hỏi tách chúng: **ghi lại bao nhiêu lần?**

|              | Dữ liệu tham chiếu                                                                                                    | Dữ liệu cài đặt                                                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Là gì        | mọi ô quyền có thật, `PERMISSION_CELL_LIST`                                                                           | 2 vai từ `DEFAULT_ROLE_LIST`, và tài khoản Super Admin từ `SUPADMIN_EMAIL`, `SUPADMIN_PASSWORD`                                                                                                                                 |
| File         | `src/sync-reference-data.ts`                                                                                          | `src/reset-super-admin.ts`                                                                                                                                                                                                      |
| Ở dev        | chạy trong `db:reset`                                                                                                 | chạy trong `db:reset`, đọc `SUPADMIN_*` từ `apps/api/.env`                                                                                                                                                                      |
| Ở production | `start.sh`, mỗi lần boot                                                                                              | workflow **Super Admin Reset - API**, chạy tay                                                                                                                                                                                  |
| Hình dạng    | ghi lặp lại vẫn ra cùng kết quả: ô code khai thì có hàng, ô code thôi khai thì hàng mất; không vai nào được cấp ô nào | 2 vai được tạo khi DB chưa có vai owner. Email đã có thì tài khoản ấy thành Super Admin đang hoạt động với mật khẩu mới, link đặt lại mật khẩu còn hạn bị huỷ, mọi session bị thu hồi. Email chưa có thì tài khoản được tạo mới |

Mọi môi trường cần dữ liệu tham chiếu: vai trỏ tới ô bằng id, nên thiếu danh mục thì không dựng được vai nào.

```bash
# dev: xoá, dựng lại, sync, tạo Super Admin
$ npm run db:reset --workspace=apps/api

# dev: đặt lại Super Admin theo apps/api/.env, sau khi build
$ npm run super-admin:reset --workspace=apps/api

# đổi schema: một migration mới, commit cùng code
$ npm run prisma:migrate --workspace=apps/api -- --name <việc-đổi>

# phát hành: áp migration, rồi sync
$ npm run db:sync --workspace=apps/api
```

Container chạy đường phát hành: `start.sh` chờ Postgres, chạy `prisma migrate deploy`, chạy `node dist/sync-reference-data.js`, rồi chạy app. `start.sh` bỏ bước sync thì việc tạo vai dừng ở vai đầu tiên với `Missing Permission for MANAGE ALL`.

Super Admin nằm ngoài đường boot. Container API không giữ `SUPADMIN_EMAIL` và `SUPADMIN_PASSWORD`: hai secret này nằm trong environment `api` của GitHub, và workflow chỉ truyền chúng vào đúng một tiến trình `node dist/reset-super-admin.js` qua `docker exec -e`.

| Workflow (chạy tay)         | Việc làm                                 | Khi nào                                                                              |
| --------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| **Super Admin Reset - API** | chạy `reset-super-admin` trên DB đang có | môi trường mới chạy lần đầu, và khi email hoặc mật khẩu Super Admin bị mất hay bị lộ |

Đổi email Super Admin bằng cách đổi secret `SUPADMIN_EMAIL` rồi chạy **Super Admin Reset - API**: tài khoản Super Admin đang có đổi sang email mới, nhận mật khẩu từ `SUPADMIN_PASSWORD`, và mọi session của nó bị thu hồi.

`db:reset` chạy `prisma migrate reset --force`: lệnh này xoá DB local rồi chạy lại mọi migration; sau đó build, sync và tạo Super Admin.

### Migrations

Thư mục migrations là lịch sử mà code dùng chung với mọi DB đã chạy nó, nên nó chỉ dài thêm.

- Đổi schema là một migration mới từ `prisma:migrate`, commit cùng code. Migration đã commit thì không sửa, không xoá, không gộp.
- `start.sh` chạy `prisma migrate deploy`: lệnh này chỉ áp những migration DB ấy chưa chạy, và không bao giờ reset.
- Sau khi production có dữ liệu: đọc SQL từ `prisma:migrate -- --create-only` trước khi áp, và tách một thay đổi phá vỡ thành các bản phát hành expand-and-contract.
- Cột `Json` có cấu trúc cố định, như `additionalMedia`, chỉ đổi cấu trúc kèm một migration viết lại mọi dòng đang có theo cấu trúc mới, để code luôn đọc đúng một cấu trúc.
