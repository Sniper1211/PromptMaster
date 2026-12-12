# Seedream 生图接入与比例规范

## 1. 接入方式

用火山方舟（Volcengine Ark）的 **Seedream 图片生成 API**：

```
POST https://ark.cn-beijing.volces.com/api/v3/images/generations
Authorization: Bearer $ARK_API_KEY
```

参考：
- [图片生成 API（火山方舟）](https://docs.volcengine.com/docs/ark/image-generation-api?lang=zh)
- [Image generation tutorial（BytePlus / ModelArk）](https://docs.byteplus.com/en/docs/modelark/image-generation-tutorial)

## 2. 配置（只放本机 `.env`，不要提交）

1. 登录火山方舟控制台 → API Key，创建一个 key；
2. 开通/确认可用的 Seedream 模型（示意 ID，以控制台实际为准）：
   - `doubao-seedream-4-0-20260415`（当前账号已激活，实测可用）
   - `doubao-seedream-5-5-261028` / `doubao-seedream-5-0-pro-260628`（需先在方舟控制台开通）
3. 在 `/Users/lxx/coding/PromptMaster/.env` 加：

```bash
ARK_API_KEY=你的key
ARK_IMAGE_MODEL=doubao-seedream-5-0-pro-260628
# 可选：显式尺寸；不填则用 2K + prompt 里的宽高比提示
# ARK_IMAGE_SIZE=2304x1728
# ARK_BASE_URL=https://ark.cn-beijing.volces.com/api/v3
```

> `.env` 已在 `.gitignore` 中，脚本不会打印 key。

## 3. 使用

先 dry-run（不扣费）：

```bash
node scripts/generate-seedream-image.mjs \
  --prompt "Commercial product photo of a matte black mug..." \
  --aspect 4:3 \
  --out local/generated/c16-sample.png
```

确认后加 `--confirm` 才会真正调用 API：

```bash
npm run image:seedream -- \
  --prompt-file local/prompts/c16.txt \
  --aspect 4:3 \
  --out local/generated/c16-sample.png \
  --confirm
```

生成结果会保存图片 + 同名 `.json` 元数据；`local/` 不会提交或部署。

## 4. 比例怎么定（以现有数据为准）

先看线上实际数据：现有 371 张本地封面中，

| 原图比例 | 数量 | 占比 |
|---|---:|---:|
| 16:9 | 252 | 67.9% |
| 9:16 | 50 | 13.5% |
| 其他 | 27 | 7.3% |
| 2.33:1 | 18 | 4.9% |
| 1:1 | 13 | 3.5% |
| 4:3 | **11** | **3.0%** |

常见尺寸：900×506（237 张）、675×1200（49 张）、900×386（17 张）。

**关键：站点卡片用 `aspect-[4/3] + object-cover` 裁切，详情页用 `aspect-video md:aspect-[2/1]` 裁切；显示比例不等于原图比例。** 现有封面绝大多数是 16:9，卡片只是把 16:9 裁成 4:3 来显示。

### 新图建议

- **默认 16:9**：与现有图库、详情页主图一致，卡片裁切由 CSS 负责；
- 构图把主体/关键信息放中间安全区，左右可供卡片裁切；
- 卡片单独需要的场景，才生成 4:3（例如纯卡片缩略图）；
- OG/社交分享单独生成 **1200×630**；
- 视频类继续用 16:9。

Seedream 2K 常见映射（以官方文档为准）：

- 1:1 → 2048×2048
- 4:3 → 2304×1728
- 3:2 → 2496×1664
- 16:9 → 2848×1600

脚本默认 `--aspect 16:9` + `size=2K`；需要卡片专用图时显式传 `--aspect 4:3`。

## 5. 安全与成本

- 脚本默认 dry-run，只有加 `--confirm` 才真正调用；
- 一次只生成 1 张，不做自动批量，避免误扣费；
- 生成图先放 `local/generated/`，人工选中后再走封面/入库流程；
- 不要把 API key 发到聊天里；只写本机 `.env`。

## 6. 本次实测

- 2026-12-12：使用 `doubao-seedream-4-0-20260415` 生成 C16 测试图，尺寸 **2304×1728（4:3）**，输出为 JPEG；
- 5.5 / 5.0 返回 `ModelNotOpen`，当前账号只激活了 4.0；
- 4.0 不支持 `output_format` 参数，脚本已移除该字段。

## 7. 当前状态

- 脚本已经接入并通过 **dry-run**（无 key 时只打印提示，不调用 API）；
- 本机 `.env` 目前没有 `ARK_API_KEY`，所以**尚未做真实生图测试**；
- 配好 key + model ID 后，先跑一张 C16 的 4:3 示例图验证。
