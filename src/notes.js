const descriptive = 'Descriptive analysis. No model fit, train/test split or predictive baseline.'
const application =
  'Application prototype. No benchmark dataset, model comparison or measured user impact.'
const notes = {
  citypulse: [
    'NYC TLC 2025 Yellow Taxi trip records and zone lookup. See the NYC TLC source page for usage terms.',
    'The baseline uses the same zone and hour 168 hours earlier. Monthly model MAE rose from 4.05 in November to 4.46 in December. This is offline monitoring, not a live service.',
    '<a href="/citypulse-evaluation.csv" download>Test aggregates (CSV)</a> / <a href="/evaluate.py" download>Recalculate MAE (Python)</a> / <a href="https://www.nyc.gov/site/tlc/about/tlc-trip-record-data.page">TLC data</a>',
  ],
  helpdesknet: [
    'Multilingual support ticket CSVs. I built the review workflow and compared text classifiers.',
    '40,000 training, 5,000 validation and 5,000 test records with disjoint IDs. The earlier test baseline scored 0.4853 macro-F1. I compared 18 settings on validation data. The local verification report records 150 passing tests. Run python -m src.pipeline in the checkout.',
  ],
  edumind: [
    'I worked on the study assistant with my OpenHack team. Input comes from students’ notes.',
    application +
      ' The award measures competition placement, not learning gains. Try importing notes and reviewing the generated cards.',
  ],
  skypulse: [
    'Twelve local weather tables with WeatherAPI-style fields. The original provider is unconfirmed.',
    descriptive +
      ' I used city and date filters to compare air quality and daily forecasts. The screenshot is a saved example, not a live feed.',
  ],
  psl: [
    'I built the match and delivery views from the supplied PSL scorecards and ball-by-ball CSVs.',
    descriptive +
      ' The report compares runs by over. Split season labels and super overs can affect comparisons. See the repository for refresh instructions.',
  ],
  pakmart: [
    'I modeled the Pakistan Biggest Ecommerce analysis-ready CSV in Power BI.',
    descriptive +
      ' I compared cancellation share against total orders. Cancellation status alone cannot explain why customers cancelled.',
  ],
  brazil: [
    'I built six Streamlit views from Brazilian commerce order, payment and review tables in MySQL.',
    descriptive +
      ' Average delivery time excludes orders without a recorded delivery date. The hosted database is not part of the demo.',
    '<a href="/examples.sql" download>Download example queries</a>',
  ],
  superstore: [
    'I grouped the Global Superstore MySQL table by product category.',
    descriptive +
      ' Comparing total sales with total profit can obscure differences in order volume. The query uses the local Superstore schema.',
    '<a href="/examples.sql" download>Download example queries</a>',
  ],
  goog: [
    'Daily GOOG price CSV covering August 2004 to August 2025. The original feed is unconfirmed.',
    descriptive +
      ' The moving averages describe historical prices. The chart does not measure out-of-sample forecasting accuracy.',
  ],
  hr: [
    'I built an attrition dashboard from the IBM HR Employee Attrition sample CSV.',
    descriptive +
      ' Of 1,470 rows, 237 were marked Yes (16.1%). Group differences do not identify the causes of turnover.',
    '<a href="/examples.sql" download>Reproduce the attrition rate</a>',
  ],
  mri: [
    'BraTS and OASIS research cohorts, followed by reader ratings from ABIDE. Access is subject to the respective dataset agreements.',
    'I kept related images in the same patient partition. The reader comparison used three held-out sites. The measurement model achieved 69.29% balanced accuracy. Site balancing showed no clear improvement over class weighting alone.',
    '<a href="/neuroqual.html">Read the research report</a>',
  ],
  emergencylink: [
    'I worked with Team EverGreen on a referral workflow with simulated patient cases and hospital resources.',
    application +
      ' The ranking has not been tested for clinical use. Run the repository locally to inspect the simulated handoff.',
  ],
}
export function projectNotes(id) {
  const [source, evaluation, resources] = notes[id]
  const rights = ['mri', 'citypulse', 'edumind', 'emergencylink'].includes(id)
    ? ''
    : ' Dataset reuse licence unconfirmed.'
  return (
    '<p><b>Data and scope</b> – ' +
    source +
    rights +
    '</p><p>' +
    evaluation +
    '</p>' +
    (resources ? '<p>' + resources + '</p>' : '')
  )
}
