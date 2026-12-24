import type { Project } from '../types';
import earthscapeCover from '../assets/projects/earthscape-cover.jpg';
import earthscapeMapreduce from '../assets/projects/earthscape-mapreduce.jpg';
import earthscapeArchitecture from '../assets/projects/earthscape-architecture.png';
import physiolensCover from '../assets/projects/physiolens-cover.jpg';
import karnelCover from '../assets/projects/karnel-cover.jpg';
import karnelAdmin from '../assets/projects/karnel-admin.jpg';
import karnelSpots from '../assets/projects/karnel-spots.jpg';
import plantpalCover from '../assets/projects/plantpal-cover.jpg';
import plantpalGarden from '../assets/projects/plantpal-garden.jpg';
import plantpalAdmin from '../assets/projects/plantpal-admin.jpg';

/**
 * Public projects only.
 *
 * Every entry must be approved for public display. Do not add private or
 * unreleased products, their screenshots, or repository links.
 *
 * Repository links and ZIP downloads were verified on 16 Dec 2026 against
 * GitHub (branch `main`). The ZIP archive names are exact - spaces are
 * URL-encoded in `download.url`.
 *
 * Repository structure: all four project repositories now contain the
 * unpacked source, README, and the original ZIP archive.
 *
 * Credits from the bundled project READMEs are kept in `credits` where they
 * name other contributors.
 */
export const projects: Project[] = [
  {
    id: 'earthscape',
    slug: 'earthscape',
    name: 'EarthScape Climate Agency',
    tagline:
      'Big-data climate analytics with a Streamlit dashboard, MapReduce aggregation, and ML anomaly detection.',
    description:
      'A big-data climate analytics project: Hadoop-style partitioned storage, MapReduce aggregation, machine-learning anomaly detection, and an interactive Streamlit dashboard over 9,135 daily records from five Pakistani stations.',
    purpose:
      'Turn multi-year climate records into something a person can explore, filter, and understand instead of a raw CSV.',
    problem:
      'Daily climate records from several stations are large enough that spreadsheets stop being useful, and raw data hides trends, anomalies, and data-quality issues.',
    features: [
      'Hadoop-style partitioned storage for ingested climate records (300 partitions)',
      'MapReduce mapper and reducer for monthly aggregation',
      'Machine-learning anomaly detection with scikit-learn',
      'Role-based Streamlit dashboard (viewer, analyst, admin) with station and date-range filters',
      'Live stream simulator integrated with the batch history',
      'Alerts centre with editable thresholds and a notification log',
      'SQLite database with a MongoDB JSON export',
      'Encrypted backups, an uptime health check, and an audit log',
      'Automated test suite (26/26 passing according to the project README)',
    ],
    status: 'completed',
    statusLabel: 'Completed',
    stack: [
      'Python',
      'Streamlit',
      'Plotly',
      'pandas',
      'NumPy',
      'scikit-learn',
      'SQLite',
      'MongoDB',
      'MapReduce',
    ],
    image: earthscapeCover,
    imageAlt: 'EarthScape dashboard chart of Karachi temperature',
    screenshots: [
      { src: earthscapeMapreduce, alt: 'MapReduce monthly average temperature chart' },
      { src: earthscapeArchitecture, alt: 'EarthScape system architecture diagram' },
    ],
    featured: true,
    links: {
      github: 'https://github.com/ayaantabani/fantastic-octo-potato',
      live: '',
    },
    linksNote:
      'The repository contains the full source code, README, and the downloadable ZIP archive.',
    repositoryNote: 'Full source available',
    download: {
      fileName: 'earthscape-climate-agency-main.zip',
      url: 'https://raw.githubusercontent.com/ayaantabani/fantastic-octo-potato/main/earthscape-climate-agency-main.zip',
      sizeLabel: '1.7 MB',
    },
    requirements: [
      'Python 3 with pip',
      'Packages in requirements.txt (pandas, NumPy, scikit-learn, Streamlit, Plotly, bcrypt, cryptography, psutil)',
      'SQLite, which ships with Python',
    ],
    setup: [
      {
        title: 'Install and prepare data',
        commands: [
          'pip install -r requirements.txt',
          'python src/generate_sample_data.py',
          'python src/ingest.py',
        ],
        note: 'Use python src/fetch_openmeteo.py instead for real data.',
      },
      {
        title: 'Aggregate with MapReduce (Windows PowerShell)',
        commands: [
          'cmd /c "type data\\raw\\climate_records.csv | python mapreduce\\mapper.py | sort | python mapreduce\\reducer.py"',
        ],
        note: 'The README shows the equivalent pipeline command for other shells.',
      },
      {
        title: 'Build the database and start the dashboard',
        commands: ['python database/build_db.py', 'streamlit run app.py'],
        note: 'Demo accounts are seeded from environment variables, not committed credentials.',
      },
      {
        title: 'Tests',
        commands: ['python tests/run_tests.py'],
      },
    ],
    challenges: [
      {
        title: 'Analytics on an ordinary machine',
        challenge:
          'Processing thousands of daily records while keeping the dashboard responsive.',
        solution:
          'Partitioned storage and a MapReduce aggregation step prepare monthly results ahead of time, and the dashboard reads those aggregates.',
      },
      {
        title: 'Access control in a demo environment',
        challenge:
          'The dashboard needed viewer, analyst, and admin scopes plus auditability.',
        solution:
          'bcrypt-hashed accounts in SQLite, role-gated pages, lockout after failed logins, and an audit log; demo passwords come from environment variables instead of being committed.',
      },
    ],
    role: 'I maintain and organize this project repository under AT Tech and present it in this portfolio. It was originally built by Sheikh Maaz Abdullah (see project credits below), so I do not claim sole authorship; my contribution is keeping the code, documentation and presentation in order.',
    credits:
      'Original author: Sheikh Maaz Abdullah (Aptech ADSE Big Data eProject). Presented by AT Tech with original credits preserved.',
  },
  {
    id: 'physiolens',
    slug: 'physiolens',
    name: 'PhysioLens',
    tagline: 'Real-time, contact-free biometric readings from an ordinary webcam.',
    description:
      'A computer-vision application that estimates heart rate, stress, breathing, attention, and fatigue from facial video using remote photoplethysmography (rPPG) and eye tracking, with a desktop interface and a browser dashboard.',
    purpose:
      'Explore what a plain webcam can measure without wearable sensors, while staying explicit about accuracy and medical limits.',
    problem:
      'Contact sensors such as chest straps and finger clips are intrusive and impractical for a quick, touch-free reading. PhysioLens explores a camera-only alternative for self-awareness and exhibition demos.',
    features: [
      'Heart rate from the rPPG green channel (band-pass filter + FFT peak)',
      'Stress estimate from heart-rate variability (SDNN)',
      'Respiration from the breathing band of the same signal',
      'Attention from blink rate and fatigue from EAR / PERCLOS with a drowsiness alert',
      'Signal-quality index displayed next to every reading',
      'Desktop OpenCV window and a Dash browser dashboard',
      'Local accounts with guest mode, session recording, and HTML report export',
      'Multi-face exhibition mode and auto-generated identity cards with QR codes',
    ],
    status: 'completed',
    statusLabel: 'Completed',
    stack: ['Python', 'OpenCV', 'MediaPipe', 'NumPy', 'SciPy', 'Dash', 'Plotly', 'SQLite'],
    image: physiolensCover,
    imageAlt: 'PhysioLens physiological identity card sample',
    imageFit: 'contain',
    screenshots: [],
    featured: true,
    links: {
      github: 'https://github.com/ayaantabani/PhysioLens',
      live: '',
    },
    linksNote:
      'The repository contains the full source code, README, and the downloadable ZIP archive.',
    repositoryNote: 'Source + ZIP available',
    download: {
      fileName: 'physiolens-main design by ATtech.zip',
      url: 'https://raw.githubusercontent.com/ayaantabani/PhysioLens/main/physiolens-main%20design%20by%20ATtech.zip',
      sizeLabel: '138 KB',
    },
    requirements: [
      'Python 3.10+',
      'A webcam',
      'Packages in requirements.txt (OpenCV, MediaPipe, NumPy, SciPy, Dash, Plotly, qrcode)',
    ],
    setup: [
      {
        title: 'Install dependencies',
        commands: ['pip install -r requirements.txt'],
      },
      {
        title: 'Desktop interface',
        commands: ['python main.py'],
      },
      {
        title: 'Browser dashboard',
        commands: ['python dashboard.py'],
        note: 'Serves the dashboard at http://127.0.0.1:8050.',
      },
      {
        title: 'Headless tests',
        commands: ['python tests/test_v2_features.py'],
      },
    ],
    challenges: [
      {
        title: 'A tiny signal in noisy video',
        challenge:
          'The heartbeat changes reflected light by roughly 0.3-0.5%, far below movement and lighting noise.',
        solution:
          'Band-pass filtering in plausible heart and breathing ranges, an FFT peak for BPM, and a signal-quality index so weak readings are visible instead of hidden.',
      },
      {
        title: 'Honest limits',
        challenge: 'Camera-based measurement invites medical overclaiming.',
        solution:
          'The project is presented as a self-awareness tool, not a medical device, and it deliberately does not claim blood pressure or SpO2.',
      },
    ],
    role: 'I maintain and organize this project repository under AT Tech and present it in this portfolio. It was originally built by Sheikh Maaz Abdullah (see project credits below), so I do not claim sole authorship; my contribution is keeping the code, documentation and presentation in order.',
    credits: 'Built and exhibited by Sheikh Maaz Abdullah. Presented by AT Tech with original credits preserved.',
  },
  {
    id: 'karnel-travel-guide',
    slug: 'karnel-travel-guide',
    name: 'Karnel Travel Guide',
    tagline: 'A multi-role travel platform built with ASP.NET Core 8 MVC.',
    description:
      'A full-stack travel discovery and booking application with four roles (Admin, Vendor, Guider, Customer), search across listings, booking flows, and management dashboards.',
    purpose:
      'Give travellers one place to explore destinations, hotels, restaurants, resorts, and packages, and give hospitality businesses and guides their own management portals.',
    problem:
      'Travel listings are fragmented across many sites, and small vendors or guides have no shared place to publish and manage their services. One platform with scoped dashboards addresses both sides.',
    features: [
      'Four roles with scoped dashboards: Admin, Vendor, Guider, Customer',
      'Combined search across spots, hotels, restaurants, resorts, packages, and transport',
      'Booking flow with a mock payment step',
      'Vendor and guider listing CRUD with image uploads',
      'Admin user and master-data management',
      'ASP.NET Core Identity with Google OAuth sign-in',
      'Role-based route authorization and email password reset',
      'Email notifications through MailKit/SMTP',
    ],
    status: 'completed',
    statusLabel: 'Completed',
    stack: [
      'C#',
      'ASP.NET Core 8 MVC',
      'Entity Framework Core 8',
      'SQL Server',
      'SQLite',
      'Razor',
      'Bootstrap 5',
      'Google OAuth',
    ],
    image: karnelCover,
    imageAlt: 'Karnel Travel Guide home page',
    screenshots: [
      { src: karnelSpots, alt: 'Tourist spots listing page' },
      { src: karnelAdmin, alt: 'Admin dashboard' },
    ],
    featured: true,
    links: {
      github: 'https://github.com/ayaantabani/karnel-travel-guide-main-',
      live: '',
    },
    linksNote:
      'The repository contains the full source code, README, and the downloadable ZIP archive.',
    repositoryNote: 'Source + ZIP available',
    download: {
      fileName: 'karnel-travel-guide-main design by ATtech.zip',
      url: 'https://raw.githubusercontent.com/ayaantabani/karnel-travel-guide-main-/main/karnel-travel-guide-main%20design%20by%20ATtech.zip',
      sizeLabel: '59 MB',
    },
    requirements: [
      '.NET 8 SDK',
      'SQL Server Express (or SQLite for local development)',
      'Visual Studio 2022 or VS Code with the C# extension',
      'A Gmail app password for the email features',
    ],
    setup: [
      {
        title: 'Configure local settings',
        commands: ['cp appsettings.Example.json appsettings.json'],
        note: 'Fill in your connection string, SMTP and Google OAuth values. Never commit real credentials.',
      },
      {
        title: 'Restore and create the database',
        commands: ['dotnet restore', 'dotnet ef database update'],
        note: 'An optional SQL seed script lives in DataBaseSetup/.',
      },
      {
        title: 'Run',
        commands: ['dotnet run'],
        note: 'Check the console output for the local HTTPS port.',
      },
    ],
    challenges: [
      {
        title: 'Multi-role authorization',
        challenge: 'Four roles needed different access to the same controllers.',
        solution:
          'ASP.NET Core Identity roles, [Authorize] attributes, and scoped checks in the controllers and views.',
      },
      {
        title: 'Many-to-many with payload',
        challenge: 'Packages and tourist points needed a relationship with extra data.',
        solution: 'An explicit join entity (PackageTouristPoint) mapped through EF Core.',
      },
      {
        title: 'File uploads',
        challenge: 'Listings accept images that must be stored and cleaned up safely.',
        solution:
          'GUID-based unique filenames in wwwroot, path management in one place, and old-file cleanup on edit.',
      },
    ],
    role: 'I maintain and organize this project repository under AT Tech and present it in this portfolio. It was originally built by Sheikh Maaz Abdullah (see project credits below), so I do not claim sole authorship; my contribution is keeping the code, documentation and presentation in order.',
    credits: 'Original author: Sheikh Maaz Abdullah (Aptech ADSE programme). Presented by AT Tech with original credits preserved.',
  },
  {
    id: 'plantpal',
    slug: 'plantpal',
    name: 'PlantPal',
    tagline: 'A Flutter plant-care store with a PHP API and MySQL backend.',
    description:
      'A mobile plant nursery app (eGreenNursery) with a Flutter Android front end, a PHP REST API, and a MySQL database - covering the catalogue, cart, orders, care tracking, and an admin dashboard.',
    purpose:
      'Help a nursery sell plants online and help customers keep them alive after purchase with care logs, reminders, and plant guidance.',
    problem:
      'A plant shop needs both a storefront and after-sale care support. Without care tracking, customers lose plants and lose confidence in the shop.',
    features: [
      'My Garden with per-plant care logs',
      'Watering and care reminders',
      'Seasonal collections and a green-thumb streak',
      'Admin mini-dashboard: top sellers, low stock, feedback trend, and counts',
      'Plant image upload and profile pictures',
      'Visual order-tracking timeline',
      'Featured products and complete admin user management',
      'Gemini AI plant identification with care tips',
      'Weather-based care recommendations',
      'Interactive onboarding tour',
    ],
    status: 'in-development',
    statusLabel: 'Source Available',
    stack: ['Flutter', 'Dart', 'PHP', 'MySQL', 'Composer', 'Gemini API', 'Open-Meteo'],
    image: plantpalCover,
    imageAlt: 'PlantPal mobile app screen',
    imageFit: 'contain',
    screenshots: [
      { src: plantpalGarden, alt: 'PlantPal app screen (from the project archive)' },
      { src: plantpalAdmin, alt: 'PlantPal app screen (from the project archive)' },
    ],
    featured: true,
    links: {
      github: 'https://github.com/ayaantabani/-PlantPal',
      live: '',
    },
    linksNote:
      'The repository contains the full source code and the downloadable ZIP archive. No APK or live demo is published yet.',
    repositoryNote: 'Source + ZIP available',
    download: {
      fileName: 'plantpal-main design by ATtech.zip',
      url: 'https://raw.githubusercontent.com/ayaantabani/-PlantPal/main/plantpal-main%20design%20by%20ATtech.zip',
      sizeLabel: '30 MB',
    },
    requirements: [
      'Flutter SDK with Android Studio (or VS Code)',
      'XAMPP or another Apache/MySQL setup',
      'PHP with Composer',
      'An Android phone or emulator',
    ],
    setup: [
      {
        title: 'Backend',
        commands: [
          'cd plantpal_api',
          'composer install',
          'mysql -u root -p < ../plantpal_migrations.sql',
        ],
        note: 'Place plantpal_api in htdocs, enable .htaccess overrides, and configure mail.php plus the optional .env keys.',
      },
      {
        title: 'Frontend',
        commands: ['cd plantpal_app', 'flutter pub get', 'flutter build apk --release'],
        note: 'Set the API URL from the app settings screen, then install the APK on a device.',
      },
    ],
    challenges: [],
    role: 'I maintain and organize this project repository under AT Tech and present it in this portfolio. It was originally built by Team StackStorm (see project credits below), so I do not claim sole authorship; my contribution is keeping the code, documentation and presentation in order.',
    credits: 'Original team: Team StackStorm. Presented by AT Tech with original credits preserved.',
  },
  {
    id: 'at-tech-portfolio',
    slug: 'at-tech-portfolio',
    name: 'AT Tech Portfolio',
    tagline:
      'A multi-page professional portfolio built with React, TypeScript, and Tailwind CSS.',
    description:
      'The site you are viewing: a complete multi-page portfolio with shared layout, theme persistence, accessible navigation, configurable services and projects, and a contact experience that is honest about how messages are delivered.',
    purpose:
      'To present AT Tech work, skills, and services clearly, without inflating claims, and to make every piece of content easy for the owner to update from configuration files.',
    problem:
      'Portfolios tend to overstate skills and hide how they were built; this one keeps every claim traceable to something real and clearly marks what is not confirmed yet.',
    features: [
      'Six routed pages plus project detail pages with shared header and footer',
      'Individual project detail pages with features, stack, requirements, and setup',
      'Light and dark themes, applied before first paint and saved in localStorage',
      'Accessible navigation: skip link, focus-trapped mobile menu, keyboard support, labelled form errors, reduced-motion support',
      'Contact form with client-side validation, spam guards, and configurable delivery',
      'Responsive layouts verified from small phones to wide desktops',
      'Automated unit, component, routing, and accessibility-structure tests',
    ],
    status: 'completed',
    statusLabel: 'Live',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router', 'Vitest'],
    image: '/og-image.png',
    imageAlt: 'AT Tech portfolio website preview',
    screenshots: [
      { src: '/og-image.png', alt: 'AT Tech portfolio website preview' },
    ],
    featured: true,
    links: {
      github: 'https://github.com/ayaantabani/AT-Tech',
      live: 'https://at-tech-portfolio.vercel.app/',
    },
    linksNote:
      'This portfolio is live. The full source code is available in the GitHub repository.',
    repositoryNote: 'Full source available',
    requirements: ['Node.js 22.12+ or 24 LTS', 'npm 10+'],
    setup: [
      {
        title: 'Local development',
        commands: ['npm install', 'npm run dev'],
        note: 'Serves http://localhost:5173.',
      },
      {
        title: 'Quality checks',
        commands: ['npm run check'],
      },
    ],
    challenges: [
      {
        title: 'Honest content',
        challenge:
          'A portfolio can easily drift into claims that are not verifiable, such as skill percentages or completed product features.',
        solution:
          'All content lives in typed configuration files, and project copy only describes what has been built and checked - including honest role and credit notes on every project.',
      },
      {
        title: 'Theme flash on load',
        challenge:
          'Reading the saved theme only after React starts causes a visible flash of the wrong color scheme.',
        solution:
          'A small inline script applies the stored theme before the page paints, and the theme provider keeps it in sync afterwards.',
      },
      {
        title: 'Message delivery without a backend',
        challenge:
          'A static site cannot send email by itself, and it must never pretend that it did.',
        solution:
          'The form uses an optional form-service endpoint from environment configuration and otherwise opens a pre-filled email draft, stating clearly that the website did not send anything.',
      },
    ],
    role: 'This is my own project: I designed and built this portfolio under AT Tech and maintain it myself.',
    credits: 'Designed and built by Ayaan Tabani (AT Tech).',
  },
];

/** Projects approved for public display (the array above already enforces this). */
export const publicProjects = projects;
