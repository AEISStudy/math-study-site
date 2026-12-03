# 原卷私有存储导入清单

将以下用户上传的 PDF 放入 Supabase Storage 的 **private** bucket（不要使用 public bucket）：

| 文件 | 推荐 storage key |
|---|---|
| 【0207】2027届高考数学一轮复习110分保命200题含解析（赵礼显数学团体研发）.pdf | `source-papers/2027-gaokao-math/source-200.pdf` |
| 【0302】山东高三名校联盟期中数学试题和解析.pdf | `source-papers/2027-gaokao-math/shandong-midterm.pdf` |
| 【0323】金太阳27届高三数学11月联考卷&答案解析.pdf | `source-papers/2027-gaokao-math/jintaiyang-nov.pdf` |

后续前端必须在学生/家长登录后通过 Supabase Storage authenticated download 或 signed URL 读取。不要将私有资料复制到 `public/`、GitHub public repository 或 Vercel public assets。
