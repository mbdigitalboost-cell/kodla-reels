# Sahne kataloğu

Her sahne storyboard'da `{ "type": "...", "props": {...}, "sentence"|"beats"|"durationMs", "tone"?, "transition"? }`.
`tone`: `dark` | `light` (verilmezse aşağıdaki varsayılan). `transition`: `cut` `fade` `zoom` `slideUp` `slideLeft` `wipe` `flash` `blur`.
Metinlerde `*kelime*` = vurgu rengi (display fontta italik). Görsel yolları `public/` altına göredir (`videos/<id>/media/x.jpg`) ya da https URL.

| Sahne | Varsayılan ton | Ne için | Props |
|---|---|---|---|
| **HookBigText** | dark | Kanca: dev başlık + ürün | `text`, `kicker?`, `image?`, `showProduct?` |
| **HookQuestion** | dark | Soru kancası | `question`, `sub?` |
| **TextOnMedia** | medya | En güçlü kanca: fotoğraf/klip üstünde başlık | `src`, `headline`, `sub?`, `position?: top/center`, `kenBurns?`, `strength?` |
| **Statement** | light | Nefes sahnesi, tek güçlü cümle | `text`, `sub?` |
| **ProductHero** | dark | Ürün tanıtımı, ışık halkası | `image?`, `title?`, `badge?`, `shape?: bottle/pendant/box` |
| **ProductZoom** | light | Yakın plan + açıklama noktaları | `image?`, `callouts?: [{x,y,label}]` (1080×1920 koordinat), `kenBurns?` |
| **FeatureList** | light | 2-4 özellik kartı + ürün | `items[]`, `title?`, `image?` |
| **Gift** | light | Hediye/özel gün | `title`, `sub?` |
| **Stat** | dark | Sayaçlı rakam | `value`, `decimals?`, `prefix?`, `suffix?`, `label`, `image?` (yuvarlak foto) |
| **Testimonial** | light | Müşteri yorumu (gerçek yorum kullan) | `quote`, `author`, `stars?` |
| **Comparison** | light | Sıradan vs biz tablosu | `rows: [{label,left,right}]`, `leftTitle?`, `rightTitle?` |
| **BeforeAfter** | medya | Önce/sonra kayan ayraç | `before:{label,image?}`, `after:{label,image?}` |
| **PriceOffer** | dark | Fiyat/kampanya | `newPrice`, `oldPrice?`, `currency?`, `badge?`, `note?`, `image?` |
| **Urgency** | dark | Stok/süre baskısı (gerçekse kullan) | `headline`, `stockPercent?`, `note?` |
| **Steps** | light | 1-2-3 adım | `steps[]`, `title?` |
| **CTA** | dark | Kapanış çağrısı | `button?`, `sub?`, `image?`, `showDomain?`, `showInstagram?` |
| **MediaFull** | medya | Edit modu ana sahnesi | `src`, `overlayText?`, `kenBurns?: in/out/left/right/up/none`, `strength?`, `trimStartMs?`, `playbackRate?`, `shade?` |
| **Collage** | medya | 2-4 görsel ızgara | `items[]`, `title?` |

## İyi kurgu kalıpları
- **Ürün tanıtımı (voice, 6 sahne)**: TextOnMedia (kanca) → ProductZoom → Stat → Collage → PriceOffer → CTA
- **Sorun-çözüm**: HookQuestion → Comparison → ProductHero → FeatureList → Testimonial → CTA
- **Hediye sezonu**: HookBigText → Gift → ProductHero → PriceOffer → Urgency → CTA
- **Edit (müzikli)**: auto_edit.py: TextOnMedia → MediaFull×n (her 4.'sü hızlı) → Collage → MediaFull×n → CTA
