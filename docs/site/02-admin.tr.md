# Kontrol paneli

Botun ve sitenle ilgili her şey üst çubuktaki **Kontrol paneli** üzerinden yönetilir. Onu yalnızca Discord sunucunun yöneticileri görür.

## Modüller

Her özellik, açıp kapatabildiğin ve bir formla ayarladığın bir modüldür. Kanallar ve roller listelerden seçilir. Bir rolün yanındaki kilit, o rolün botun kendi rolünün üstünde olduğunu gösterir: Discord'da **GuildOP** rolünü, vermesi gereken rollerin üstüne sürükle.

Kanal ya da rol henüz yok mu? Listenin yanındaki **Oluştur** onu sunucunda oluşturur ve senin için seçer. Modülün üstündeki **Hepsini oluştur** eksik olan tüm kanalları ve rolleri oluşturur, önce listeyi gösterir. Ekibe yönelik kanallar gizlidir.

Mesaj alanının altındaki **Metin önerileri**, sitenin dilinde hazır metinler verir. Birini seç, sonra istediğini değiştir.

## Modül mağazası

Resmî katalogdan tek tıkla daha fazla modül kur. Her biri kurmadan önce komutlarını, botun ihtiyaç duyduğu izinleri ve kurulum adımlarını gösterir. Kurduktan sonra botu yeniden başlat (mağaza ne zaman olduğunu söyler) ve modülü **Modüller** bölümünde aç. Bkz. [Modüller](/docs/modules).

## Görünüm

Varsayılan modu (koyu, yarı koyu ya da açık), bir renk takımını ya da kendi vurgu rengini, düzeni (üst ya da yan çubuk), köşe yuvarlaklığını, yazı tipini ve başlık stilini seç. Ziyaretçiler modu yine kendileri için değiştirebilir.

## Site

Site adı, slogan, açıklama, alt bilgi, dil, Discord davet bağlantısı, ekip sayfası ve üye listesi ayarları. **Ana sayfa metni** burada Markdown ile yazılır.

## Diller

Site ve bot 15 dil konuşur, [yeni bir dil eklemek](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) tek bir dosya ister. Kendi metinlerin (ana sayfa, sayfalar, haberler, modül mesajları) yazdığın gibi kalır. Başka bir dilde de olsun istersen **Site**, **Sayfalar** ya da **Haberler** bölümünün üstünden o dili seç ve çeviriyi yaz. Boş bıraktığın yerde asıl metnin görünür.

Her dilin kendi adresi vardır (`/de/`, `/es/`…), böylece arama motorları siteni her dilde bulabilir.

## Embedler

Zengin Discord mesajları için görsel bir düzenleyici: canlı önizleme, şablonlar, alanlar, bağlantı düğmeleri ve mesaj başına birden çok embed. Bir kanala gönder ya da botun gönderdiği bir mesajı içe aktarıp düzenle. Discord'da `/embed` ya da sağ tıklama işlemi **GuildOP'ta düzenle** da onu açar.

## Sitedeki kanallar

Herkese açık bir Discord kanalının son mesajlarını ana sayfanda, haberler sayfasında ya da kendi sayfasında göster. Yalnızca herkesin okuyabildiği kanallar sunulur, yani gizli kanallar asla sızmaz. İnsanların yazdığı mesajları göstermek için `MESSAGE_CONTENT` ayarını aç (bkz. [Ayarlar](/docs/config)).

## Haberler ve sayfalar

Haberler ve özel sayfalar tablolar ve kod blokları dahil Markdown ile yazılır. Haberler bölümünün ve ekip sayfasının adını değiştirebilirsin.

## Üyeler ve gizlilik

Üyeler Discord ile giriş yapar ve bir profilleri olur. Oradan kendi verilerini indirebilir ya da silebilirler. Senin için bir gizlilik sayfası oluşturulur; topladıklarını değiştirirsen onu **Sayfalar** bölümünde düzenle.
