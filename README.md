# Özel Ders Eğitim Portalı

Birebir ve çoklu öğrenci desteği sunan, cihaz/IP takipli ve indirme korumalı eğitim videosu portalı.

## Vercel Üzerinde Yayınlama

1. Bu depoyu Vercel hesabınıza bağlayın (**Add New Project -> Import**).
2. **Environment Variables** bölümüne `.env.example` içindeki değişkenleri ekleyin:
   - `AUTH_SECRET`: En az 32 karakterli rastgele bir gizli anahtar.
   - `ADMIN_USER` / `ADMIN_PASS`: `/admin` takip paneli için yönetici girişi.
   - `STUDENTS_JSON`: Öğrenci listesi (JSON).
   - `VIDEOS_JSON`: Video listesi (JSON).
   - `LOG_WEBHOOK_URL` *(opsiyonel)*: Yeni giriş veya farklı cihaz tespitinde bildirim almak için Discord / Slack / n8n webhook adresi.

## Video Ekleme (Önemli)

`1. eğitim yapay zekaya giriş.mp4` dosyası **413 MB** olduğu için GitHub (100 MB dosya sınırı) ve Vercel (100 MB paket sınırı) içine doğrudan yüklenemez. İki yöntemden birini kullanabilirsiniz:

1. **Google Drive (En Hızlı - Ücretsiz):**
   - Videoyu Drive'da *"Bağlantıya sahip olan herkes -> Görüntüleyen"* yapın (Drive paylaşım ayarlarından *"İndirme, yazdırma ve kopyalama"* seçeneğini kapatın).
   - Linkteki ID'yi (`.../file/d/VIDEO_ID/view`) `VIDEOS_JSON` içindeki `"source"` alanına yazın (`"type": "drive"`).
2. **HLS / Harici Depolama (Cloudflare R2 veya Bunny Stream):**
   - Eklenti ile indirmeyi en üst düzeyde zorlaştırmak için videoyu HLS (`.m3u8`) formatına çevirip Cloudflare R2'ye (10 GB ücretsiz, trafik ücreti yok) yükleyebilir ve `"type": "hls"` ile bağlayabilirsiniz.
