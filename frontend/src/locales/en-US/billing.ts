export default {
  'billing.upsell.title': 'Billing is an Enterprise feature',
  'billing.upsell.subtitle':
    'Track spend, generate invoices, and enforce budgets across teams. Upgrade to GPUStack Enterprise to manage billing.',
  'billing.upsell.featuresTitle': 'What you get in Enterprise',
  'billing.upsell.feature.usage':
    'See cost breakdowns by organization, user, and model',
  'billing.upsell.feature.invoices':
    'Generate invoices and export billing reports',
  'billing.upsell.feature.budgets':
    'Set budgets and spending limits with alerts',
  'billing.upsell.feature.chargeback':
    'Attribute and charge back usage to teams and projects',
  'billing.upsell.cta': 'Learn about Enterprise',

  'billing.period.24h': '24h',
  'billing.period.7d': '7d',
  'billing.period.30d': '30d',
  'billing.period.90d': '90d',

  'billing.status.title.notConfigured': 'New API billing is not configured',
  'billing.status.subtitle.notConfigured':
    'Set GPUSTACK_NEW_API_URL and New API admin credentials on the GPUStack server to enable billing.',
  'billing.status.title.disconnected': 'Cannot connect to New API',
  'billing.status.subtitle.disconnected':
    'Check the New API service and admin credentials configured for GPUStack.',

  'billing.tabs.overview': 'Overview',
  'billing.tabs.pricing': 'Model Pricing',
  'billing.tabs.tokens': 'API Tokens',
  'billing.tabs.channels': 'Channels',

  'billing.filter.model': 'Filter by model',
  'billing.filter.token': 'Filter by API token',
  'billing.filter.allModels': 'All models',
  'billing.filter.allTokens': 'All API tokens',

  'billing.overview.connectedTo': 'Connected to {system} {version}',
  'billing.overview.loadError': 'Failed to load billing overview',
  'billing.overview.requests': 'Requests',
  'billing.overview.totalTokens': 'Total Tokens',
  'billing.overview.inputTokens': 'Input Tokens',
  'billing.overview.outputTokens': 'Output Tokens',
  'billing.overview.cost': 'Cost',
  'billing.overview.avgCost': 'Avg Cost / Request',
  'billing.overview.quotaUsed': 'Quota Used',
  'billing.overview.quotaRate': 'Quota Rate',
  'billing.overview.quotaRateValue': '{quota} quota = 1 {currency}',
  'billing.overview.avgTokensPerRequest': 'Avg Tokens / Request',
  'billing.overview.modelsUsed': 'Models Used',
  'billing.overview.tokensUsed': 'API Tokens Used',
  'billing.overview.usageTrend': 'Usage Trend',
  'billing.overview.metric.cost': 'Cost',
  'billing.overview.metric.tokens': 'Tokens',
  'billing.overview.metric.requests': 'Requests',
  'billing.overview.truncatedHint': 'Showing first {loaded} of {total} logs',
  'billing.overview.loadedHint':
    'Based on {loaded} of {total} consume logs · {tokens} tokens',
  'billing.overview.byModel': 'By Model',
  'billing.overview.byToken': 'By API Token',
  'billing.overview.breakdownMeta': '{requests} requests · {tokens} tokens',
  'billing.overview.recentRequests': 'Recent Requests',
  'billing.overview.empty': 'No usage data in this period',

  'billing.pricing.description':
    'Configure New API model ratios used to charge API tokens.',
  'billing.pricing.modelRatio': 'Model Ratio',
  'billing.pricing.completionRatio': 'Completion Ratio',
  'billing.pricing.cacheRatio': 'Cache Ratio',
  'billing.pricing.approxPrice': 'Approx. Price',
  'billing.pricing.perMillion': '/ 1M tokens',
  'billing.pricing.tiered': 'Expression pricing',
  'billing.pricing.tieredSwitchHint':
    'This model currently uses expression-based pricing. Saving switches it to ratio-based pricing.',
  'billing.pricing.editTitle': 'Edit pricing · {name}',
  'billing.pricing.editSuccess': 'Updated pricing for {name}',
  'billing.pricing.loadError': 'Failed to load model pricing',
  'billing.pricing.empty': 'No models found in GPUStack',
  'billing.pricing.modelRatioHelp':
    'Input token multiplier. Quota = tokens × ModelRatio.',
  'billing.pricing.completionRatioHelp':
    'Output token multiplier. Output quota = tokens × ModelRatio × CompletionRatio.',
  'billing.pricing.cacheRatioHelp': 'Cached input token multiplier.',
  'billing.pricing.previewTitle': 'Estimated price',
  'billing.pricing.previewInput': 'Input: {price} / 1M tokens',
  'billing.pricing.previewOutput': 'Output: {price} / 1M tokens',
  'billing.pricing.previewFormula':
    'Quota per token: input {input}, output {output}',

  'billing.tokens.title': 'API Token',
  'billing.tokens.description':
    'Issue New API tokens for clients. Clients call New API directly; GPUStack API keys stay internal.',
  'billing.tokens.create': 'Create Token',
  'billing.tokens.createTitle': 'Create API Token',
  'billing.tokens.createSuccess': 'API token created',
  'billing.tokens.name': 'Name',
  'billing.tokens.namePlaceholder': 'e.g. qwen3-4b-demo',
  'billing.tokens.quota': 'Quota',
  'billing.tokens.quotaExtra': 'Quota limit for this token',
  'billing.tokens.quotaExample': '{quota} quota = $1 (default {amount} USD)',
  'billing.tokens.modelLimits': 'Allowed models',
  'billing.tokens.modelLimitsHelp': 'Leave empty to allow all models.',
  'billing.tokens.modelLimitsPlaceholder': 'All models',
  'billing.tokens.allModels': 'All models',
  'billing.tokens.unlimited': 'Unlimited',
  'billing.tokens.keyTitle': 'Save your API Token',
  'billing.tokens.keyWarning':
    'Copy and save this key now. For security, the full key is shown only once.',
  'billing.tokens.keyLabel': 'API Token Key',
  'billing.tokens.deleteSuccess': 'API token deleted',
  'billing.tokens.loadError': 'Failed to load API tokens',
  'billing.tokens.empty': 'No API tokens yet',
  'billing.tokens.enabled': 'Enabled',
  'billing.tokens.disabled': 'Disabled',

  'billing.channels.description':
    'Channels forward New API requests to the internal GPUStack gateway.',
  'billing.channels.empty': 'No channels configured',
  'billing.channels.loadError': 'Failed to load channels',

  'billing.common.yes': 'Yes',
  'billing.common.no': 'No',

  'billing.table.time': 'Time',
  'billing.table.model': 'Model',
  'billing.table.token': 'API Token',
  'billing.table.user': 'User',
  'billing.table.input': 'Input Tokens',
  'billing.table.output': 'Output Tokens',
  'billing.table.cost': 'Cost',
  'billing.table.duration': 'Duration',
  'billing.table.stream': 'Stream',
  'billing.table.requestId': 'Request ID',
  'billing.table.name': 'Name',
  'billing.table.group': 'Group',
  'billing.table.models': 'Models',
  'billing.table.modelLimits': 'Allowed Models',
  'billing.table.remainQuota': 'Remaining Quota',
  'billing.table.usedQuota': 'Used Quota',
  'billing.table.usedCost': 'Used Cost',
  'billing.table.baseUrl': 'Base URL',

  'billing.modelState.unknown': 'Unknown',
  'billing.modelState.running': 'Running',
  'billing.modelState.ready': 'Ready',
  'billing.modelState.pending': 'Pending',
  'billing.modelState.starting': 'Starting',
  'billing.modelState.scheduled': 'Scheduled',
  'billing.modelState.updating': 'Updating',
  'billing.modelState.error': 'Error',
  'billing.modelState.failed': 'Failed',
  'billing.modelState.unavailable': 'Unavailable',
  'billing.modelState.stopped': 'Stopped'
};
