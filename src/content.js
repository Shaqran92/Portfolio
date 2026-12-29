export const profile = {
  name: 'Shaqran Hussain',
  location: 'Hyderabad, Sindh, Pakistan',
  email: 'shaqran124@gmail.com',
  github: 'https://github.com/Shaqran92',
  linkedin: 'https://linkedin.com/in/shaqranhussain01',
}

export const levels = ['Strong working knowledge', 'Practical project experience', 'Currently exploring']
export const skills = [
  ['Programming', 'Python, SQL, HTML, CSS', 'Java', ''],
  [
    'Data science & analytics',
    'NumPy, pandas, Matplotlib, Seaborn, Excel, Power BI, Exploratory data analysis, Data cleaning, Dashboard development',
    'Plotly, DAX, Power Query, Statistical analysis',
    '',
  ],
  [
    'Machine learning',
    'Scikit-learn, Regression, Classification, Feature engineering, Model evaluation',
    'XGBoost, LightGBM, Random Forest, Decision Trees, K-Nearest Neighbors, Ensemble learning, Clustering, Hyperparameter tuning',
    '',
  ],
  [
    'AI & emerging tech',
    '',
    'Generative AI, Large language models, Prompt engineering, Explainable AI (XAI)',
    'Deep learning, Computer vision, Natural language processing, Retrieval-augmented generation, AI agents',
  ],
  [
    'MLOps & deployment',
    'Git, GitHub',
    'FastAPI, Model deployment, Reproducible ML pipelines',
    'MLflow, Docker, Experiment tracking',
  ],
  ['Databases', 'MySQL, SQLite', 'MongoDB, AWS RDS', 'PostgreSQL'],
  [
    'Frameworks & tools',
    'Streamlit, VS Code, Jupyter Notebook, Google Colab',
    'Flask, FastAPI, React (project exposure), Node.js (project exposure), PyQt6, PyCharm, IntelliJ IDEA, Eclipse',
    '',
  ],
]

export const categories = ['All', 'AI/ML', 'Data Science', 'Analytics', 'Software Development']
export const projects = [
  {
    id: 'skypulse',
    name: 'SkyPulse PK',
    groups: [3],
    tools: 'Power BI – DAX – Power Query',
    heading: 'Weather and air quality across Pakistan',
    problem:
      'A city forecast is easier to read when temperature, wind and pollution share a single view.',
    solution:
      'I combined 12 city tables in a Power BI model. Selecting a city and forecast day updates the page, including sunrise, visibility and pollutant readings.',
    outcome: 'The dashboard pairs current conditions with a daily forecast and air quality indices.',
    image: 'skypulse.png',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7527704873413537793/',
  },
  {
    id: 'edumind',
    name: 'EduMind AI',
    groups: [1, 4],
    tools: 'Python – PyQt6 – SQLite',
    heading: 'From lecture notes to a study plan',
    problem: 'Students need a way to revisit difficult material after the first reading.',
    solution:
      'EduMind turns notes into quizzes, flashcards and concept maps. A local database tracks progress and schedules the next review. Optional language models support study sessions.',
    outcome: 'First place at OpenHack ’25. Students can study offline and export cards to Anki.',
    repo: 'Edu-Mind-AI-Study-Assistant',
  },
  {
    id: 'helpdesknet',
    name: 'HelpDeskNet-50K',
    groups: [1, 2],
    tools: 'TF-IDF – LinearSVC – Streamlit – Plotly',
    heading: 'Which tickets need a second look?',
    problem: 'Incorrect labels make it harder to route support requests across six categories.',
    solution:
      'The pipeline represents 50,000 sampled tickets with TF-IDF and compares classifiers. The review dashboard uses confidence scores to surface possible labeling errors.',
    outcome:
      'LinearSVC achieved 0.6389 macro-F1 on 5,000 held-out tickets. The review experiments use simulated errors and proxy labels.',
    image: 'desk.png',
    repo: 'HelpDeskNet-50K',
  },
  {
    id: 'citypulse',
    name: 'CityPulse AI',
    groups: [1, 2],
    tools: 'Python – LightGBM – FastAPI',
    heading: 'Predicting the next hour of taxi demand',
    problem:
      'In a rolling test, LightGBM missed by 4.25 pickups per zone-hour on average. Reusing last week’s count missed by 6.82.',
    solution:
      'I aggregated 48.7 million source records into hourly counts across 262 zones. I trained on Jan 8–Aug 31, validated on Sep–Oct and tested on Nov–Dec 2025. Each forecast used observations available before that hour.',
    outcome:
      'I averaged absolute errors across 383,306 zone-hours, excluding ambiguous local hours. The chart groups results by clock hour, so the averages hide individual misses. The full Python pipeline runs locally and depends on separately downloaded TLC files. This demo uses exported predictions.',
  },
  {
    id: 'psl',
    name: 'PSL Pulse',
    groups: [2, 3],
    tools: 'Python – Power BI',
    heading: 'Reading a match over by over',
    problem: 'Season totals can hide the moments that shift a cricket match.',
    solution:
      '83,799 deliveries from 357 matches feed eight interactive views of teams, venues, batting and bowling in the Pakistan Super League.',
    outcome:
      'Viewers can compare seasons from 2016 to 2026 and investigate how scoring changes by over.',
    image: 'PSL.jpg',
    repo: 'Pakistan-Super-League-Cricket-Intelligence-Dashboard',
  },
  {
    id: 'pakmart',
    name: 'PakMart Analytics',
    groups: [3],
    tools: 'Power BI – Power Query – DAX',
    heading: 'What happens after checkout?',
    problem: 'Orders placed and sales completed tell different stories.',
    solution:
      'Power Query transforms order records. DAX measures track sales, cancellations and returns across products and payment methods.',
    outcome:
      'In the 570,000-order dataset, 34.9% of orders were cancelled. Four report pages connect executive trends to products, orders and customers.',
    image: 'Pakistan.jpg',
    repo: 'Pakistan-E-Commerce-Sales-Dashboard',
  },
  {
    id: 'brazil',
    name: 'Brazilian E-Commerce Analytics',
    groups: [3, 4],
    tools: 'MySQL – Python – Streamlit – AWS RDS',
    heading: 'Tracing an order from sale to review',
    problem: 'Delivery and satisfaction are difficult to compare in separate tables.',
    solution:
      'A Streamlit app queries MySQL on AWS RDS for sales, customers, products, deliveries and reviews.',
    outcome:
      'Six dashboard views let users move from overall sales to fulfillment and customer feedback.',
  },
  {
    id: 'superstore',
    name: 'Global Superstore SQL Analysis',
    groups: [3],
    tools: 'SQL – MySQL',
    heading: 'When strong sales hide weak margins',
    problem: 'Which product groups bring in revenue and which generate profit?',
    solution: 'Grouped SQL queries compare category sales, customer orders and product profitability.',
    outcome:
      'Ranked query results let analysts compare the largest sellers with the most profitable products.',
  },
  {
    id: 'goog',
    name: 'Google Stock Market Analysis',
    groups: [2, 3],
    tools: 'Python – pandas – Matplotlib',
    heading: 'Separating trends from daily fluctuations',
    problem: 'A long stock-price history makes short-term changes hard to read.',
    solution:
      'I explored historical Google stock prices with time-indexed data, rolling summaries and trend decomposition.',
    outcome: 'The visual case study compares different time windows across the 2004–2025 series.',
    repo: 'GOOG-Stock-Price-Forecasting-A-Time-Series-Analysis-Case-Study',
  },
  {
    id: 'hr',
    name: 'HR Attrition Analytics',
    groups: [3],
    tools: 'Power BI – Data visualization',
    heading: 'Exploring employee turnover',
    problem: 'A company-wide attrition rate can hide variation between groups.',
    solution: 'A Power BI dashboard organizes employee data into interactive attrition views.',
    outcome:
      '237 of 1,470 sample employees left (16.1%). The dashboard compares groups without assigning causes.',
  },
  {
    id: 'mri',
    name: 'NeuroQual-AI',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7538241394558193664/',
    groups: [1, 2],
    tools: 'Python – NumPy – Medical imaging',
    heading: 'Quality checks for portable brain MRI',
    problem: 'Noise and motion can reduce the usefulness of point-of-care ultra-low-field MRI slices.',
    solution:
      'Our team simulates artifacts on conventional scans to study image quality classification. I lead the work on simulation, quality labels and evaluation design.',
    outcome:
      'Our ULF-QA prototype processed about 82 slices per second on a CPU. A separate study compared predictions with human ratings on 159 conventional MRI examinations. Validation on real ultra-low-field scans remains open.',
  },
  {
    id: 'emergencylink',
    name: 'EmergencyLink',
    groups: [1, 4],
    tools: 'FastAPI – React – MongoDB – Node.js',
    heading: 'Coordinating a simulated referral',
    problem: 'Dispatchers need to compare hospital resources and estimated travel times.',
    solution:
      'A recommendation service ranks candidate hospitals. Staff review each suggestion before requesting acceptance.',
    outcome:
      'This hackathon prototype demonstrates the workflow from registration to ambulance tracking using fictional cases.',
    repo: 'EmergencyLink',
    image: 'emergency.png',
  },
]
