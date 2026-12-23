export default {
  'billing.upsell.title': 'Биллинг — функция Enterprise',
  'billing.upsell.subtitle':
    'Отслеживайте расходы, формируйте счета и управляйте бюджетами команд. Перейдите на GPUStack Enterprise, чтобы использовать биллинг.',
  'billing.upsell.featuresTitle': 'Возможности Enterprise',
  'billing.upsell.feature.usage':
    'Детализация расходов по организациям, пользователям и моделям',
  'billing.upsell.feature.invoices': 'Формирование счетов и экспорт отчётов',
  'billing.upsell.feature.budgets': 'Бюджеты, лимиты и уведомления',
  'billing.upsell.feature.chargeback':
    'Распределение расходов между командами и проектами',
  'billing.upsell.cta': 'Подробнее об Enterprise',

  'billing.period.24h': '24 ч',
  'billing.period.7d': '7 дн',
  'billing.period.30d': '30 дн',
  'billing.period.90d': '90 дн',

  'billing.status.title.notConfigured': 'Биллинг New API не настроен',
  'billing.status.subtitle.notConfigured':
    'Задайте GPUSTACK_NEW_API_URL и учётные данные администратора New API на сервере GPUStack, чтобы включить биллинг.',
  'billing.status.title.disconnected': 'Нет подключения к New API',
  'billing.status.subtitle.disconnected':
    'Проверьте сервис New API и учётные данные администратора, настроенные в GPUStack.',

  'billing.tabs.overview': 'Обзор',
  'billing.tabs.pricing': 'Цены моделей',
  'billing.tabs.tokens': 'API-токены',
  'billing.tabs.channels': 'Каналы',

  'billing.filter.model': 'Фильтр по модели',
  'billing.filter.token': 'Фильтр по API-токену',
  'billing.filter.allModels': 'Все модели',
  'billing.filter.allTokens': 'Все API-токены',

  'billing.overview.connectedTo': 'Подключено к {system} {version}',
  'billing.overview.loadError': 'Не удалось загрузить обзор биллинга',
  'billing.overview.requests': 'Запросы',
  'billing.overview.totalTokens': 'Всего токенов',
  'billing.overview.inputTokens': 'Входные токены',
  'billing.overview.outputTokens': 'Выходные токены',
  'billing.overview.cost': 'Стоимость',
  'billing.overview.avgCost': 'Средняя стоимость запроса',
  'billing.overview.quotaUsed': 'Израсходовано квоты',
  'billing.overview.quotaRate': 'Курс квоты',
  'billing.overview.quotaRateValue': '{quota} quota = 1 {currency}',
  'billing.overview.avgTokensPerRequest': 'Среднее токенов на запрос',
  'billing.overview.modelsUsed': 'Использовано моделей',
  'billing.overview.tokensUsed': 'Использовано API-токенов',
  'billing.overview.usageTrend': 'Динамика использования',
  'billing.overview.metric.cost': 'Стоимость',
  'billing.overview.metric.tokens': 'Токены',
  'billing.overview.metric.requests': 'Запросы',
  'billing.overview.truncatedHint':
    'Показаны первые {loaded} из {total} записей журнала',
  'billing.overview.loadedHint':
    'По {loaded} из {total} записей журнала · {tokens} токенов',
  'billing.overview.byModel': 'По моделям',
  'billing.overview.byToken': 'По API-токенам',
  'billing.overview.breakdownMeta': '{requests} запросов · {tokens} токенов',
  'billing.overview.recentRequests': 'Последние запросы',
  'billing.overview.empty': 'За этот период данных об использовании нет',

  'billing.pricing.description':
    'Настройте коэффициенты моделей New API для списания с API-токенов.',
  'billing.pricing.modelRatio': 'Коэффициент модели',
  'billing.pricing.completionRatio': 'Коэффициент вывода',
  'billing.pricing.cacheRatio': 'Коэффициент кэша',
  'billing.pricing.approxPrice': 'Примерная цена',
  'billing.pricing.perMillion': '/ 1 млн токенов',
  'billing.pricing.tiered': 'Расчёт по формуле',
  'billing.pricing.tieredSwitchHint':
    'Сейчас для модели используется расчёт по формуле. После сохранения будет использоваться расчёт по коэффициентам.',
  'billing.pricing.editTitle': 'Изменить цены · {name}',
  'billing.pricing.editSuccess': 'Цены для {name} обновлены',
  'billing.pricing.loadError': 'Не удалось загрузить цены моделей',
  'billing.pricing.empty': 'В GPUStack нет моделей',
  'billing.pricing.modelRatioHelp':
    'Коэффициент входных токенов. Квота = токены × коэффициент модели.',
  'billing.pricing.completionRatioHelp':
    'Коэффициент выходных токенов. Квота вывода = токены × коэффициент модели × коэффициент вывода.',
  'billing.pricing.cacheRatioHelp': 'Коэффициент кэшированных входных токенов.',
  'billing.pricing.previewTitle': 'Оценка стоимости',
  'billing.pricing.previewInput': 'Ввод: {price} / 1 млн токенов',
  'billing.pricing.previewOutput': 'Вывод: {price} / 1 млн токенов',
  'billing.pricing.previewFormula':
    'Квота на токен: ввод {input}, вывод {output}',

  'billing.tokens.title': 'API-токен',
  'billing.tokens.description':
    'Выдавайте API-токены New API для клиентов. Клиенты обращаются к New API напрямую, а ключи GPUStack остаются во внутренней сети.',
  'billing.tokens.create': 'Создать токен',
  'billing.tokens.createTitle': 'Создать API-токен',
  'billing.tokens.createSuccess': 'API-токен создан',
  'billing.tokens.name': 'Название',
  'billing.tokens.namePlaceholder': 'например, qwen3-4b-demo',
  'billing.tokens.quota': 'Квота',
  'billing.tokens.quotaExtra': 'Лимит квоты для этого токена',
  'billing.tokens.quotaExample':
    '{quota} quota = $1 (по умолчанию {amount} USD)',
  'billing.tokens.modelLimits': 'Разрешённые модели',
  'billing.tokens.modelLimitsHelp':
    'Оставьте пустым, чтобы разрешить все модели.',
  'billing.tokens.modelLimitsPlaceholder': 'Все модели',
  'billing.tokens.allModels': 'Все модели',
  'billing.tokens.unlimited': 'Без ограничений',
  'billing.tokens.keyTitle': 'Сохраните API-токен',
  'billing.tokens.keyWarning':
    'Скопируйте и сохраните ключ сейчас. В целях безопасности полный ключ показывается только один раз.',
  'billing.tokens.keyLabel': 'Ключ API-токена',
  'billing.tokens.deleteSuccess': 'API-токен удалён',
  'billing.tokens.loadError': 'Не удалось загрузить API-токены',
  'billing.tokens.empty': 'API-токенов пока нет',
  'billing.tokens.enabled': 'Включён',
  'billing.tokens.disabled': 'Отключён',

  'billing.channels.description':
    'Каналы перенаправляют запросы New API во внутренний шлюз GPUStack.',
  'billing.channels.empty': 'Каналы не настроены',
  'billing.channels.loadError': 'Не удалось загрузить каналы',

  'billing.common.yes': 'Да',
  'billing.common.no': 'Нет',

  'billing.table.time': 'Время',
  'billing.table.model': 'Модель',
  'billing.table.token': 'API-токен',
  'billing.table.user': 'Пользователь',
  'billing.table.input': 'Входные токены',
  'billing.table.output': 'Выходные токены',
  'billing.table.cost': 'Стоимость',
  'billing.table.duration': 'Длительность',
  'billing.table.stream': 'Поток',
  'billing.table.requestId': 'ID запроса',
  'billing.table.name': 'Название',
  'billing.table.group': 'Группа',
  'billing.table.models': 'Модели',
  'billing.table.modelLimits': 'Разрешённые модели',
  'billing.table.remainQuota': 'Остаток квоты',
  'billing.table.usedQuota': 'Использовано квоты',
  'billing.table.usedCost': 'Израсходовано',
  'billing.table.baseUrl': 'Base URL',

  'billing.modelState.unknown': 'Неизвестно',
  'billing.modelState.running': 'Работает',
  'billing.modelState.ready': 'Готово',
  'billing.modelState.pending': 'Ожидание',
  'billing.modelState.starting': 'Запуск',
  'billing.modelState.scheduled': 'Запланировано',
  'billing.modelState.updating': 'Обновление',
  'billing.modelState.error': 'Ошибка',
  'billing.modelState.failed': 'Сбой',
  'billing.modelState.unavailable': 'Недоступно',
  'billing.modelState.stopped': 'Остановлено'
};
