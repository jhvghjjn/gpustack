export default {
  'billing.upsell.title': 'Faturalandırma bir Enterprise özelliğidir',
  'billing.upsell.subtitle':
    'Harcamaları takip edin, fatura oluşturun ve ekipler arasında bütçeleri yönetin. Faturalandırma için GPUStack Enterprise sürümüne yükseltin.',
  'billing.upsell.featuresTitle': 'Enterprise ile neler elde edersiniz',
  'billing.upsell.feature.usage':
    'Organizasyon, kullanıcı ve modele göre maliyet dökümü',
  'billing.upsell.feature.invoices':
    'Fatura oluşturma ve faturalama raporu dışa aktarma',
  'billing.upsell.feature.budgets': 'Bütçe ve harcama limitleri ile uyarılar',
  'billing.upsell.feature.chargeback':
    'Kullanımı ekiplere ve projelere göre paylaştırma',
  'billing.upsell.cta': 'Enterprise hakkında',

  'billing.period.24h': '24s',
  'billing.period.7d': '7g',
  'billing.period.30d': '30g',
  'billing.period.90d': '90g',

  'billing.status.title.notConfigured':
    'New API faturalandırma yapılandırılmadı',
  'billing.status.subtitle.notConfigured':
    'Faturalandırmayı etkinleştirmek için GPUStack sunucusunda GPUSTACK_NEW_API_URL ve New API yönetici bilgilerini ayarlayın.',
  'billing.status.title.disconnected': 'New API bağlantısı kurulamıyor',
  'billing.status.subtitle.disconnected':
    'New API hizmetini ve GPUStack için yapılandırılmış yönetici bilgilerini kontrol edin.',

  'billing.tabs.overview': 'Genel Bakış',
  'billing.tabs.pricing': 'Model Fiyatlandırması',
  'billing.tabs.tokens': 'API Tokenleri',
  'billing.tabs.channels': 'Kanallar',

  'billing.filter.model': 'Modele göre filtrele',
  'billing.filter.token': 'API tokenine göre filtrele',
  'billing.filter.allModels': 'Tüm modeller',
  'billing.filter.allTokens': 'Tüm API tokenleri',

  'billing.overview.connectedTo': '{system} {version} sürümüne bağlandı',
  'billing.overview.loadError': 'Faturalandırma genel görünümü yüklenemedi',
  'billing.overview.requests': 'İstekler',
  'billing.overview.totalTokens': 'Toplam Token',
  'billing.overview.inputTokens': 'Giriş Tokenleri',
  'billing.overview.outputTokens': 'Çıkış Tokenleri',
  'billing.overview.cost': 'Maliyet',
  'billing.overview.avgCost': 'İstek Başına Ort. Maliyet',
  'billing.overview.quotaUsed': 'Kullanılan Kota',
  'billing.overview.quotaRate': 'Kota Oranı',
  'billing.overview.quotaRateValue': '{quota} quota = 1 {currency}',
  'billing.overview.avgTokensPerRequest': 'İstek Başına Ort. Token',
  'billing.overview.modelsUsed': 'Kullanılan Model',
  'billing.overview.tokensUsed': 'Kullanılan API Tokeni',
  'billing.overview.usageTrend': 'Kullanım Eğilimi',
  'billing.overview.metric.cost': 'Maliyet',
  'billing.overview.metric.tokens': 'Token',
  'billing.overview.metric.requests': 'İstek',
  'billing.overview.truncatedHint': 'İlk {loaded} / {total} kayıt gösteriliyor',
  'billing.overview.loadedHint':
    '{loaded} / {total} tüketim kaydına dayanarak · {tokens} token',
  'billing.overview.byModel': 'Modele Göre',
  'billing.overview.byToken': 'API Tokenine Göre',
  'billing.overview.breakdownMeta': '{requests} istek · {tokens} token',
  'billing.overview.recentRequests': 'Son İstekler',
  'billing.overview.empty': 'Bu dönemde kullanım verisi yok',

  'billing.pricing.description':
    'API tokenlerini ücretlendirmek için kullanılan New API model oranlarını yapılandırın.',
  'billing.pricing.modelRatio': 'Model Oranı',
  'billing.pricing.completionRatio': 'Çıktı Oranı',
  'billing.pricing.cacheRatio': 'Önbellek Oranı',
  'billing.pricing.approxPrice': 'Yaklaşık Fiyat',
  'billing.pricing.perMillion': '/ 1M token',
  'billing.pricing.tiered': 'İfade tabanlı fiyat',
  'billing.pricing.tieredSwitchHint':
    'Bu model şu anda ifade tabanlı fiyatlandırma kullanıyor. Kaydetmek onu oran tabanlı fiyatlandırmaya geçirir.',
  'billing.pricing.editTitle': 'Fiyatlandırmayı düzenle · {name}',
  'billing.pricing.editSuccess': '{name} fiyatlandırması güncellendi',
  'billing.pricing.loadError': 'Model fiyatlandırması yüklenemedi',
  'billing.pricing.empty': 'GPUStack içinde model bulunamadı',
  'billing.pricing.modelRatioHelp':
    'Giriş token çarpanı. Kota = token sayısı × Model Oranı.',
  'billing.pricing.completionRatioHelp':
    'Çıkış token çarpanı. Çıkış kotası = token sayısı × Model Oranı × Çıktı Oranı.',
  'billing.pricing.cacheRatioHelp': 'Önbelleklenmiş giriş token çarpanı.',
  'billing.pricing.previewTitle': 'Tahmini fiyat',
  'billing.pricing.previewInput': 'Giriş: {price} / 1M token',
  'billing.pricing.previewOutput': 'Çıkış: {price} / 1M token',
  'billing.pricing.previewFormula':
    'Token başına kota: giriş {input}, çıkış {output}',

  'billing.tokens.title': 'API Tokeni',
  'billing.tokens.description':
    'Müşteriler için New API tokeni oluşturun. Müşteriler New API’yi doğrudan çağırır; GPUStack API anahtarları iç ağda kalır.',
  'billing.tokens.create': 'Token Oluştur',
  'billing.tokens.createTitle': 'API Tokeni Oluştur',
  'billing.tokens.createSuccess': 'API tokeni oluşturuldu',
  'billing.tokens.name': 'Ad',
  'billing.tokens.namePlaceholder': 'örn. qwen3-4b-demo',
  'billing.tokens.quota': 'Kota',
  'billing.tokens.quotaExtra': 'Bu token için kota limiti',
  'billing.tokens.quotaExample': '{quota} quota = $1 (varsayılan {amount} USD)',
  'billing.tokens.modelLimits': 'İzin verilen modeller',
  'billing.tokens.modelLimitsHelp':
    'Tüm modellere izin vermek için boş bırakın.',
  'billing.tokens.modelLimitsPlaceholder': 'Tüm modeller',
  'billing.tokens.allModels': 'Tüm modeller',
  'billing.tokens.unlimited': 'Sınırsız',
  'billing.tokens.keyTitle': 'API Tokeninizi kaydedin',
  'billing.tokens.keyWarning':
    'Bu anahtarı şimdi kopyalayıp kaydedin. Güvenlik nedeniyle tam anahtar yalnızca bir kez gösterilir.',
  'billing.tokens.keyLabel': 'API Token Anahtarı',
  'billing.tokens.deleteSuccess': 'API tokeni silindi',
  'billing.tokens.loadError': 'API tokenleri yüklenemedi',
  'billing.tokens.empty': 'Henüz API tokeni yok',
  'billing.tokens.enabled': 'Etkin',
  'billing.tokens.disabled': 'Devre dışı',

  'billing.channels.description':
    'Kanallar New API isteklerini iç GPUStack ağ geçidine yönlendirir.',
  'billing.channels.empty': 'Kanal yapılandırılmadı',
  'billing.channels.loadError': 'Kanallar yüklenemedi',

  'billing.common.yes': 'Evet',
  'billing.common.no': 'Hayır',

  'billing.table.time': 'Zaman',
  'billing.table.model': 'Model',
  'billing.table.token': 'API Tokeni',
  'billing.table.user': 'Kullanıcı',
  'billing.table.input': 'Giriş Tokenleri',
  'billing.table.output': 'Çıkış Tokenleri',
  'billing.table.cost': 'Maliyet',
  'billing.table.duration': 'Süre',
  'billing.table.stream': 'Akış',
  'billing.table.requestId': 'İstek Kimliği',
  'billing.table.name': 'Ad',
  'billing.table.group': 'Grup',
  'billing.table.models': 'Modeller',
  'billing.table.modelLimits': 'İzin Verilen Modeller',
  'billing.table.remainQuota': 'Kalan Kota',
  'billing.table.usedQuota': 'Kullanılan Kota',
  'billing.table.usedCost': 'Kullanılan Maliyet',
  'billing.table.baseUrl': 'Base URL',

  'billing.modelState.unknown': 'Bilinmiyor',
  'billing.modelState.running': 'Çalışıyor',
  'billing.modelState.ready': 'Hazır',
  'billing.modelState.pending': 'Bekliyor',
  'billing.modelState.starting': 'Başlatılıyor',
  'billing.modelState.scheduled': 'Zamanlandı',
  'billing.modelState.updating': 'Güncelleniyor',
  'billing.modelState.error': 'Hata',
  'billing.modelState.failed': 'Başarısız',
  'billing.modelState.unavailable': 'Kullanılamıyor',
  'billing.modelState.stopped': 'Durduruldu'
};
