# Generated cover images (AI)

Covers generated with 即梦 (Jimeng) to fill prompts that had no preview image (188 rows — see
`PromptMaster-补图工作清单.csv`). Uploaded to Cloudflare R2 and imported with
`scripts/import-generated-images.mjs`.

Convention:

- local file: `<promptId>.<png|jpg|jpeg|webp|avif>` (recommended 16:9, e.g. 1600×900 or 2048×1152 (cards crop to 4:3 via CSS))
- R2 key: `pentaprompt/prompts/<promptId>-<sha256(webp):8>.webp`
- DB: `prompts.preview_image_url = https://img.ok9981.com/pentaprompt/prompts/<...>.webp`
- image is converted to WebP (max width 1200, q82) and served with a 1-year immutable cache

## Log

| date | prompt id | category | R2 URL | notes |
|---|---|---|---|---|
| 2026-11-15 | 15 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/15-a091d171.webp | first generated cover (即梦, 1728×1296 source) |
| 2026-11-15 | 15 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/15-d88580a9.webp | regenerated watermark-free via the Jimeng downloader extension (replaces the watermarked cover) |
| 2026-11-15 | 16 | COMMERCIAL | https://img.ok9981.com/pentaprompt/prompts/16-26df7868.webp | generated with 即梦, downloaded via the extension |
| 2026-11-15 | 1768753688286298 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753688286298-b3f114a2.webp | generated with 即梦, 1728×1296 source, imported via extension |
| 2026-11-15 | 1768753691246985 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753691246985-a3326470.webp | generated with 即梦, 1728×1296 source, imported via extension |
| 2026-11-15 | 1768753694225476 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753694225476-bafa2df7.webp | generated with 即梦, 1728×1296 source, imported via extension |
| 2026-11-15 | 1768753701887691 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753701887691-c7ea5c34.webp | generated with 即梦, 1728×1296 source, imported via extension |
| 2026-11-15 | 176875370490538 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875370490538-c90308bc.webp | generated with 即梦, 1728×1296 source, imported via extension |
| 2026-11-15 | 1768753707953143 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753707953143-5d1deaf9.webp | generated with 即梦, published via publish script |
| 2026-11-15 | 1768753714574201 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753714574201-b9887e81.webp | generated with 即梦, published via publish script |
| 2026-11-15 | 176875371754521 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875371754521-b2be7b19.webp | generated with 即梦, published via publish script |
| 2026-11-15 | 1768753711747579 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753711747579-bcb78066.webp | generated with 即梦, published via publish script |
| 2026-11-15 | 1768753720492926 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753720492926-34fa39ec.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753723454691 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753723454691-220d514b.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753729419400 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753729419400-16bdedc4.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753738259995 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753738259995-354d1084.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753735327650 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753735327650-c2840053.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753741232216 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753741232216-73655e00.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753732372340 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753732372340-08632dae.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753744196537 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753744196537-38761ef6.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 176875374719494 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875374719494-5bbe1585.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753750170104 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753750170104-531061d9.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753753236694 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753753236694-1ea92086.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753756161877 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753756161877-d1a534fb.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753759258400 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753759258400-7ae7dde0.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753762286163 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753762286163-735c8f60.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753765216705 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753765216705-67c8553c.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753768229477 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753768229477-21e2dbec.webp | generated with 即梦, published via publish script |
| 2026-11-16 | 1768753771166295 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753771166295-6b26f990.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753777473680 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753777473680-1706e090.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753774521901 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753774521901-a0d101ae.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753780471660 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753780471660-06f86aa5.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753783495726 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753783495726-ed2d46ae.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753789651534 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753789651534-8f093b3a.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753786538289 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753786538289-c8ea982f.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753792611459 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753792611459-79417a7b.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753795569736 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753795569736-8051f314.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753798484223 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753798484223-fe85c772.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753801454764 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753801454764-b1b29cc6.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753810480226 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753810480226-c7eff15c.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753804487204 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753804487204-7f5feca3.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753807487482 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753807487482-6296a63d.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753813700719 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753813700719-f04b1b71.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753819763256 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753819763256-0790df28.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 1768753816708416 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753816708416-4983fabf.webp | generated with 即梦, published via publish script |
| 2026-11-17 | 309 | VIDEO | https://img.ok9981.com/pentaprompt/prompts/309-e06fe9ca.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753829397475 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753829397475-df1c7b73.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 176875382390299 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875382390299-6dcc78ea.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753834423213 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753834423213-60797caa.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753839747692 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753839747692-3d2d7ff2.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753844716869 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753844716869-a5083555.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753855460973 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753855460973-aef68a94.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753860954409 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753860954409-380b2cee.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753850818214 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753850818214-c1bee7cb.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753866882212 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753866882212-fa0107a6.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753870717307 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753870717307-94743e41.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753881965587 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753881965587-a1c55707.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753876419715 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753876419715-5df6825a.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753886715369 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753886715369-6a6c364d.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753892087323 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753892087323-828d3cf4.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753902802300 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753902802300-6e535743.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753897470110 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753897470110-e5dc88cf.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753914111451 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753914111451-8420828c.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753918603788 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753918603788-976226ec.webp | generated with 即梦, published via publish script |
| 2026-11-21 | 1768753924568653 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753924568653-e53b69be.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753907786602 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753907786602-2f716a1a.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753933559174 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753933559174-6c30a5c6.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753928513750 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753928513750-f2b8950c.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753942769179 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753942769179-3a142ca3.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753937842632 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753937842632-12ea54bc.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753947747418 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753947747418-41e0a494.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753958295264 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753958295264-e1fdd9e6.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753953011829 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753953011829-bff5e95c.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753963788249 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753963788249-562e91c6.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753969809683 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753969809683-17c7fb86.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753974530794 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753974530794-1627758e.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753978923942 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753978923942-1b8ab50b.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753983904326 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753983904326-4221f271.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 1768753989665488 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753989665488-664816e9.webp | generated with 即梦, published via publish script |
| 2026-11-30 | 461 | VIDEO | https://img.ok9981.com/pentaprompt/prompts/461-d6471b1a.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768753993672306 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753993672306-a5890c51.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768753998654146 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768753998654146-66bd9300.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1 | CODING | https://img.ok9981.com/pentaprompt/prompts/1-5f8c5485.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 34 | ART | https://img.ok9981.com/pentaprompt/prompts/34-b13e25ab.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 19 | ART | https://img.ok9981.com/pentaprompt/prompts/19-5d704b55.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 5 | CODING | https://img.ok9981.com/pentaprompt/prompts/5-5e19c879.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 40 | COMMERCIAL | https://img.ok9981.com/pentaprompt/prompts/40-5d6c91eb.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 4 | BUSINESS | https://img.ok9981.com/pentaprompt/prompts/4-e71ca3d9.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 8 | COMMERCIAL | https://img.ok9981.com/pentaprompt/prompts/8-588dc28f.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 9 | BUSINESS | https://img.ok9981.com/pentaprompt/prompts/9-d6e22e35.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 7 | CODING | https://img.ok9981.com/pentaprompt/prompts/7-8932a8d0.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 17687540091283 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/17687540091283-ee81a4cd.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754019572629 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754019572629-7b9f8549.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754014189213 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754014189213-d194dd08.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754024673284 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754024673284-ca7b81c8.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754029304318 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754029304318-240fdaaf.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754003597312 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754003597312-55c5bcc4.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754040774233 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754040774233-acaace1a.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754034647713 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754034647713-e97073ac.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754045995485 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754045995485-85272c5e.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754052341986 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754052341986-65d39fd4.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754057764426 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754057764426-9c58c0f8.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754062583281 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754062583281-d5abda2d.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754075215544 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754075215544-76d5adcf.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754069650841 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754069650841-79f13705.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754080194547 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754080194547-a24a6596.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 176875409197683 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875409197683-64513406.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754086132197 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754086132197-4abc8aa7.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754097419600 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754097419600-4c43efc7.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754103498539 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754103498539-2c77ae5f.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 176875411322349 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875411322349-48584e2f.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754108694928 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754108694928-55325dbb.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754118960219 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754118960219-71684d3a.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754133847257 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754133847257-8eb4fbb3.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754138466402 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754138466402-d77bcc46.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754127973529 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754127973529-b30e3216.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754144477314 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754144477314-3c6d9137.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754150180375 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754150180375-c9c4c14b.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754155598536 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754155598536-4c553e4f.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754159876804 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754159876804-7bf7ec85.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754170500134 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754170500134-e40ba754.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 17687541644619 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/17687541644619-c3c940f6.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754181175120 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754181175120-d4a81fde.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754175740616 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754175740616-304fdeca.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754197113479 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754197113479-acaafd24.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754188961242 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754188961242-270149fa.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754201465666 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754201465666-3d94713e.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754208857495 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754208857495-0e2f32c8.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754217505438 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754217505438-c760a68a.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 1768754214077344 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/1768754214077344-5dee4133.webp | generated with 即梦, published via publish script |
| 2026-12-12 | 176875422324859 | PHOTOGRAPHY | https://img.ok9981.com/pentaprompt/prompts/176875422324859-db50478f.webp | generated with 即梦, published via publish script |
