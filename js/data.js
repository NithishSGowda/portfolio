/* ==========================================================================
   Nithish S Gowda — Audited Portfolio Content Store
   All text typos cleaned; all relative paths ./assets/... for GitHub Pages.
   ========================================================================== */

window.PORTFOLIO_DATA = {
  profile: {
    name: 'Nithish S Gowda',
    shortName: 'Nithish',
    initials: 'NSG',
    usn: '4MH23IC031',
    degree: 'B.E. in Computer Science & Engineering (IoT, Cybersecurity & Blockchain Technology)',
    institution: 'Maharaja Institute of Technology Mysore',
    location: 'Mysore, Karnataka, India',
    period: '2023 – 2027',
    cgpa: '7.00',
    email: 'contact@nithish.dev',
    githubUrl: 'https://github.com/NithishSGowda',
    githubHandle: 'github.com/NithishSGowda',
    linkedinUrl: 'https://linkedin.com/in/nithish-dev',
    linkedinHandle: 'linkedin.com/in/nithish-dev',
    roles: [
      'Cybersecurity Engineer',
      'AI Security Researcher',
      'Python Developer',
      'Blockchain Technology Enthusiast'
    ],
    summary:
      'Computer Science undergraduate at MIT Mysore specializing in IoT, Cybersecurity, and Blockchain Technology. I build automated web vulnerability scanners, AI-assisted security tools, and clean editorial interfaces grounded in defensive engineering.',
    objective:
      'Seeking internships and collaborative opportunities to contribute to security engineering products, LLM defense research, and resilient backend systems.'
  },

  headings: [
    'DESIGNING THE FUTURE',
    'IDEAS BECOME IDENTITIES',
    'BRAND IS EXPERIENCE',
    'CREATIVITY. STRATEGY. EXECUTION.',
    'VISION INTO VISUAL LANGUAGE.'
  ],

  projects: [
    {
      id: 'cerberus-scanner',
      title: 'Cerberus Scanner',
      category: 'security',
      categoryLabel: 'Web Security',
      featured: true,
      year: '2025',
      image: './assets/image.png',
      github: 'https://github.com/NithishSGowda/cerberus-scanner',
      tech: ['Python', 'React', 'Google Studio API', 'Requests', 'BeautifulSoup'],
      description:
        'AI-powered website vulnerability scanner that analyzes target URLs and automatically generates structured security reports with actionable mitigation steps.',
      fullDescription:
        'Cerberus Scanner is a cybersecurity tool designed to analyze websites and identify potential security vulnerabilities. It automates the process of scanning web applications for common security issues and provides clear insights into detected threats, helping developers quickly understand weaknesses in configuration, server behavior, and response patterns.',
      features: [
        'Website Security Scanning — scans target website URLs and analyzes HTTP responses',
        'Vulnerability Detection — checks for XSS indicators, missing security headers, and misconfigurations',
        'Automated Analysis — processes headers and page structure automatically',
        'Security Reporting — produces structured, readable vulnerability reports',
        'Developer-Friendly Guidance — highlights practical remediation steps'
      ],
      workflow: [
        'Target Input — user provides a website URL',
        'Website Request — scanner sends HTTP requests and collects response data',
        'Security Checks — inspects headers, structure, and configurations',
        'Vulnerability Detection — flags potential security issues',
        'Result Generation — categorizes and presents findings'
      ]
    },
    {
      id: 'ai-security-copilot',
      title: 'AI Security Copilot',
      category: 'ai',
      categoryLabel: 'AI Security',
      featured: true,
      year: '2025',
      image: './assets/ai-security-copilot.png',
      github: 'https://github.com/NithishSGowda/ai-security-copilot',
      tech: ['Python', 'Streamlit', 'Ollama Local Model', 'Flask', 'Cybersecurity'],
      description:
        'Intelligent AI system designed to explain detected vulnerabilities, recommend precise fixes, and educate developers on secure coding practices in real time.',
      fullDescription:
        'AI Security Copilot combines Large Language Models with automated security analysis to help identify vulnerabilities, interpret scan results, explain attacker exploitation paths, and recommend mitigation strategies for web applications and systems.',
      features: [
        'AI-Based Security Analysis — uses local and API LLM models to explain findings',
        'Website Vulnerability Scanning — automated checks on target URLs',
        'Threat Explanation Engine — clarifies how vulnerabilities may be exploited',
        'Security Recommendations — proposes concrete mitigation strategies',
        'Interactive Security Dashboard — web interface for reviewing scan sessions',
        'Automated Security Reporting — exports structured reports'
      ],
      workflow: [
        'Target Input — user submits a URL via the dashboard',
        'Automated Scanning — system captures and inspects responses',
        'Vulnerability Detection — identifies XSS, headers, and misconfigurations',
        'AI Analysis — explains risk context and exploitation methods',
        'Mitigation Output — generates secure-coding recommendations'
      ]
    },
    {
      id: 'securescan-pro',
      title: 'SecureScan Pro',
      category: 'security',
      categoryLabel: 'Web Security',
      featured: true,
      year: '2025',
      image: './assets/securescan-pro.png',
      github: 'https://github.com/NithishSGowda/securescan-pro.git',
      tech: ['Python', 'Requests', 'BeautifulSoup', 'HTML/CSS/JS'],
      description:
        'Automated web vulnerability scanner that inspects HTTP headers, server configs, and markup to classify issues by severity with structured reporting.',
      fullDescription:
        'SecureScan Pro evaluates HTTP responses, security headers, and server configurations to highlight common web application weaknesses before attackers can exploit them. Findings are classified into High, Medium, and Low risk tiers for clear prioritization.',
      features: [
        'Automated Website Scanning — evaluates submitted target URLs',
        'Vulnerability Detection — flags missing HTTP headers and XSS risks',
        'Severity Classification — categorizes findings as High, Medium, or Low risk',
        'Structured Reporting — organizes vulnerability details and impact',
        'Visualization Dashboard — summarizes counts and severity distribution'
      ],
      workflow: [
        'Target Website Input — user submits URL',
        'HTTP Request Collection — scanner collects response data',
        'Security Analysis — inspects headers, server info, and HTML structure',
        'Vulnerability Detection — applies automated security rules',
        'Result Generation — presents findings with severity levels'
      ]
    },
    {
      id: 'esp32-captive-portal',
      title: 'ESP32 Captive Portal Game',
      category: 'iot',
      categoryLabel: 'IoT & Embedded',
      featured: true,
      year: '2025',
      image: './assets/esp32-game.png',
      github: 'https://github.com/NithishSGowda',
      tech: ['C++', 'ESP32', 'HTML/CSS/JS', 'IoT Networking'],
      description:
        'Standalone IoT project where an ESP32 broadcasts a Wi-Fi access point with a captive portal serving a browser-based Tic-Tac-Toe game.',
      fullDescription:
        'ESP32 Captive Portal Game demonstrates how a microcontroller can operate a lightweight embedded web server and captive portal redirection without external routers or internet connectivity. Connected devices are automatically redirected to an interactive browser-based Tic-Tac-Toe game.',
      features: [
        'Wi-Fi Access Point — ESP32 broadcasts its own wireless network',
        'Captive Portal Redirection — automatically redirects connected clients',
        'Browser-Based Game — lightweight Tic-Tac-Toe in HTML, CSS, and JavaScript',
        'Embedded Web Server — serves all game assets directly from flash memory',
        'Fully Standalone — operates without external servers or internet access'
      ],
      workflow: [
        'Wi-Fi Setup — ESP32 initializes soft AP',
        'User Connection — client joins the access point',
        'Portal Intercept — DNS/HTTP captive portal redirects request',
        'Game Serving — embedded server delivers game files',
        'Gameplay — user plays immediately inside the browser'
      ]
    }
  ],

  education: [
    {
      degree: 'B.E. in Computer Science & Engineering',
      specialization: 'IoT, Cybersecurity & Blockchain Technology',
      institution: 'Maharaja Institute of Technology Mysore',
      location: 'Mysore, Karnataka',
      period: '2023 – 2027',
      grade: 'CGPA: 7.00 / 10',
      usn: '4MH23IC031',
      highlights: [
        'Specialized in IoT, Cybersecurity, and Blockchain Technology',
        'Relevant coursework: Network Security, Cryptography, Machine Learning',
        'Active member of the Cybersecurity Club'
      ]
    },
    {
      degree: '12th Standard (PUC — PCMC)',
      specialization: 'Physics, Chemistry, Mathematics, Computer Science',
      institution: 'Jnanasagara PU College',
      location: 'Channarayapatna, Karnataka',
      period: '2023',
      grade: '89%',
      highlights: [
        'Karnataka State Board',
        'PCMC Stream'
      ]
    },
    {
      degree: '10th Standard (CBSE)',
      specialization: 'Secondary School Certificate',
      institution: 'Jnanasagara International Public School',
      location: 'Channarayapatna, Karnataka',
      period: '2021',
      grade: '70%',
      highlights: [
        'CBSE Board'
      ]
    }
  ],

  semesters: [
    { semester: 1, label: 'Sem 1', sgpa: 5.74 },
    { semester: 2, label: 'Sem 2', sgpa: 6.90 },
    { semester: 3, label: 'Sem 3', sgpa: 7.34 },
    { semester: 4, label: 'Sem 4', sgpa: 7.18 },
    { semester: 5, label: 'Sem 5', sgpa: 8.09 }
  ],

  skillClusters: [
    {
      id: 'cybersecurity',
      category: 'Cybersecurity Tools',
      description: 'Hands-on reconnaissance, web application testing, traffic inspection, and defensive tooling.',
      skills: [
        { name: 'Kali Linux', level: 85 },
        { name: 'Nmap', level: 85 },
        { name: 'Burp Suite', level: 80 },
        { name: 'Wireshark', level: 75 },
        { name: 'Metasploit', level: 70 }
      ]
    },
    {
      id: 'programming',
      category: 'Programming',
      description: 'Core languages used for security scripting, embedded IoT projects, and frontend interfaces.',
      skills: [
        { name: 'HTML', level: 75 },
        { name: 'CSS', level: 75 },
        { name: 'C', level: 65 },
        { name: 'Python', level: 60 },
        { name: 'C++', level: 50 }
      ]
    },
    {
      id: 'frameworks',
      category: 'Frameworks & Libraries',
      description: 'Web and rapid-prototyping stacks powering dashboards, scanners, and AI security copilots.',
      skills: [
        { name: 'Flask', level: 85 },
        { name: 'React', level: 80 },
        { name: 'Streamlit', level: 75 }
      ]
    },
    {
      id: 'infrastructure',
      category: 'Systems & Platforms',
      description: 'Version control, operating systems, and container fundamentals for reproducible workflows.',
      skills: [
        { name: 'Git & GitHub', level: 90 },
        { name: 'Linux Administration', level: 85 },
        { name: 'Docker', level: 70 }
      ]
    }
  ],

  events: [
    {
      id: 'sap-inside-track-2025',
      title: 'SAP Inside Track 2025 Bengaluru',
      category: 'conference',
      type: 'Conference',
      date: 'March 2025',
      role: 'Attendee',
      cover: './assets/sap-inside-track.png',
      images: [
        './assets/sap-inside-track.png',
        './assets/sap-inside-track-2.png',
        './assets/sap-inside-track-3.png',
        './assets/sap-inside-track-4.png'
      ],
      description:
        'Attended the 3rd Edition of SAP Inside Track 2025, featuring sessions on GitHub Security, AI & Generative AI, and enterprise innovation.',
      details:
        'The event combined lecture sessions, demo pods, and hands-on experiences. Key sessions included GitHub Security insights by Dhanashri Chavan (Secret Scanning, PII handling, GitHub Copilot with Vision), AI & Generative AI by Vigneshwari Sambandan (SAP Flywheel, Joule AI), SAP Startup Studio by Ashmita Sinha, and enterprise perspectives from Ankit Gupta (MD, Protiviti India) and Ronit Mangal (CIO, Licious).'
    },
    {
      id: 'ieee-fnwf-2025',
      title: 'IEEE Future Networks World Forum 2025',
      category: 'conference',
      type: 'Conference',
      date: 'March 2025',
      role: 'Participant',
      cover: './assets/ieee-future-networks-1.png',
      images: [
        './assets/ieee-future-networks-1.png',
        './assets/ieee-future-networks-2.png',
        './assets/ieee-future-networks-3.png',
        './assets/ieee-future-networks-4.png'
      ],
      description:
        'Participated in IEEE Future Networks World Forum 2025 in Bengaluru, a global stage for researchers and innovators advancing 6G and next-gen networks.',
      details:
        'Gained insights from experts at Nokia Bell Labs and industry pioneers. Explored discussions on future wireless systems, AI-driven networks, digital inclusion, and sustainable network technologies.'
    },
    {
      id: 'jnana-cauvery-2k25',
      title: 'Jnana Cauvery 2K25 — Analytics Arena',
      category: 'certificate',
      type: 'Competition & Certificate',
      date: 'May 2025',
      role: 'Participant',
      cover: './assets/jnana-cauvery-2k25.png',
      images: ['./assets/jnana-cauvery-2k25.png'],
      certificate: './assets/jnana-cauvery-2k25.png',
      description:
        'Participated in the State-Level Analytics Arena hosted by P.E.S. College of Engineering, Mandya, supported by IEEE.',
      details:
        'Bridged academic theory and real-world data analysis challenges, gaining practical exposure to analytics tooling and problem-solving methodologies.'
    },
    {
      id: 'hackfinity-2025',
      title: 'Hackfinity Hackathon',
      category: 'hackathon',
      type: 'Hackathon & Certificate',
      date: 'May 2025',
      role: 'Team Tech Titans',
      cover: null,
      images: [],
      certificatePdf: './assets/hackfinity-certificate.pdf',
      description:
        'Participated in Hackfinity Hackathon organized by the Department of Information Science & Engineering, MIT Mysore (9–10 May 2025).',
      details:
        'Collaborated as part of Team Tech Titans to brainstorm, design, and prototype solutions under tight hackathon constraints, strengthening teamwork and technical execution.'
    }
  ],

  papers: [],

  blogs: [
    {
      id: 'building-a-home-soc-wazuh-elk',
      title: 'Building a Home SOC: Automating Threat Detection with Wazuh and ELK',
      subtitle:
        'A practical guide to setting up an enterprise-grade Security Operations Center in your home lab.',
      date: '2025',
      tags: ['Cybersecurity', 'SOC', 'Blue Team', 'Homelab', 'Wazuh'],
      summary:
        'Built a functional Security Operations Center using Wazuh and the ELK Stack to monitor a home network—detecting and alerting on a simulated SSH brute-force attack within 3 seconds.',
      content: [
        'When applying for SOC Analyst or Security Engineering roles, reading about SIEMs is not enough. You need hands-on experience parsing logs, writing detection rules, and tuning out noise.',
        'Architecture: Windows and Linux endpoints run the Wazuh Agent, forwarding telemetry to the Wazuh Manager, which ships indexed events via Filebeat into Elasticsearch and Kibana dashboards with Discord webhook alerts.',
        'Validation: Simulated an SSH brute-force attack from Kali Linux using Hydra. Within seconds, Wazuh Rule ID 5712 triggered and the active-response module automatically blocked the attacker IP via iptables, reducing Mean Time to Respond (MTTR).'
      ]
    }
  ]
};
