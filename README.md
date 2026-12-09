# Yenilmeyen XOX

Tarayıcıda bilgisayara karşı oynanan 3D görünümlü XOX. Yanında bilgisayarın hamlesini nasıl
seçtiğini gösteren **minimax** ve **alfa-beta budama** ağaçları var.

**Canlı demo:** https://ddogukanagca.github.io/yenilmeyen-xox/

![Yenilmeyen XOX: solda 3D tahta, sağda minimax ve alfa-beta ağaçları](gorseller/ekran.png)

## Çalıştırma

`index.html` dosyasına çift tıklamak yeterli. Kurulum gerekmez.

## Özellikler

- CSS 3D ile ahşap tahta ve domino taşı benzeri X / O taşları
- Kazanan sıranın üstünden kırmızı şerit
- Zorluk: Yenilmez ya da Kolay
- İlk hamleyi sen ya da bilgisayar yapar
- Ağaçta bir tahtaya tıklayınca altındaki hamleler açılır; alfa-betanın budadığı dallar kesikli görünür
- İki yöntemin kaç duruma baktığı yan yana karşılaştırılır

## Dosyalar

| Dosya | Görevi |
|---|---|
| `js/ayarlar.js` | ayarlar ve yazılar |
| `js/oyun.js` | oyun kuralları |
| `js/yapayzeka.js` | minimax ve alfa-beta |
| `js/tahta.js` | 3D tahta |
| `js/agac.js` | ağaç çizimi |
| `js/ana.js` | hepsini birbirine bağlar |

## Testler

```
node --test testler/test.js
```
