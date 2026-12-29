const slugs = {
  citypulse: 'citypulse-nyc-taxi-demand',
  helpdesknet: 'helpdesknet-ticket-classification',
  skypulse: 'skypulse-pakistan-weather',
  edumind: 'edumind-study-assistant',
  psl: 'psl-cricket-analytics',
  pakmart: 'pakmart-ecommerce',
  brazil: 'brazilian-ecommerce',
  superstore: 'superstore-sql',
  goog: 'google-stock-analysis',
  hr: 'hr-attrition',
  emergencylink: 'emergencylink-referral-simulator',
}
export function projectPath(id) {
  if (id === 'mri') return '/neuroqual.html'
  if (!slugs[id]) throw new Error('Missing project path for ' + id)
  return '/projects/' + slugs[id] + '.html'
}
