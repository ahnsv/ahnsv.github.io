// Root level files (like README)
export const rootFiles = [
    {
        id: 'readme',
        name: 'README.md',
        type: 'markdown',
        content: `
# Welcome to My Project Portfolio 🚀

Hi, I'm **Sangtae (Humphrey) Ahn**. 

This interactive section is designed to look like a modern IDE because that's where I spend most of my time building scalable systems and solving complex problems.

## How to Navigate
- **Explorer (Left)**: Browse my professional experiences as directories.
- **Search**: Use the search bar to find specific technologies (e.g., "Kubernetes", "Python") or project names.
- **Viewer (Right)**: Click on any file to view the detailed **STAR** (Situation, Task, Action, Result) breakdown of the project.
- **Keyboard**: You can also use \`Arrow Left\` and \`Arrow Right\` to quickly jump between projects.

## Core Competencies
- **Data Engineering**: Airflow, Kafka, Spark, BigQuery
- **Backend**: Python, Django, Node.js
- **Infrastructure**: Kubernetes, Terraform, AWS/GCP

Feel free to explore!
`
    }
];

export const experiences = [
    {
        id: 'dr_tail',
        name: 'dr_tail',
        role: 'Senior Software Engineer',
        dates: 'July 2024 - Present',
        projects: [
            {
                id: 'deskroom',
                name: 'pet-preventive-care.py',
                title: 'AI Pet Preventive Care System',
                tags: ['Django', 'LLM', 'Python'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Veterinarians were spending excessive time on preliminary diagnosis, and pet owners faced uncertainty about whether a vet visit was necessary.",
                        task: "Engineer an AI-driven system to provide preliminary health assessments and boost early diagnosis rates.",
                        action: "Architected a scalable backend using Django Rest Framework. Integrated LLM models to analyze user-provided symptoms and history. Implemented a human-in-the-loop calibration system to ensure medical accuracy.",
                        result: "Boosted early diagnosis rates by 30% and significantly deepened user-veterinarian engagement."
                    },
                    assets: [],
                    links: []
                }
            },
            {
                id: 'agentic-ai',
                name: 'agentic-ai-platform.ts',
                title: 'Agentic AI System',
                tags: ['OpenAI SDK', 'dbt', 'Data Quality'],
                details: {
                    type: 'star',
                    star: {
                        situation: "AI responses needed to be reliable and fact-checked to minimize operational risk in a medical context.",
                        task: "Build a robust Agentic AI system with continuous evaluation and data quality assurance.",
                        action: "Built an E2E system using OpenAI agents. Implemented a continuous evaluation pipeline with comprehensive dbt data quality tests to validate agent outputs against medical guidelines.",
                        result: "Strengthened system reliability and reduced operational risk, ensuring safe and accurate advice for pet owners."
                    },
                    assets: [],
                    links: []
                }
            },
            {
                id: 'gcp-data-infra',
                name: 'gcp-data-warehouse.tf',
                title: 'GCP Data Infrastructure',
                tags: ['GCP', 'BigQuery', 'ETL'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Data was siloed and difficult to access for internal analytics, hindering data-driven decision making.",
                        task: "Design and implement a cost-efficient, centralized cloud data infrastructure.",
                        action: "Integrated ETL pipelines with a centralized data warehouse in GCP BigQuery. Designed the schema for efficient querying and reporting.",
                        result: "Achieved 99% internal data availability, fostering a culture of data-driven decision-making across the organization."
                    },
                    assets: [],
                    links: []
                }
            }
        ]
    },
    {
        id: 'socar',
        name: 'socar',
        role: 'Senior Data Engineer (Tech Lead)',
        dates: 'Mar 2021 - May 2024',
        projects: [
            {
                id: 'somlier',
                name: 'somlier-mlops.yaml',
                title: 'SoMLier MLOps Platform',
                tags: ['Kubernetes', 'MLflow', 'BentoML'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Model training was manual and inconsistent. Deployment to production took weeks, with no standardized tracking.",
                        task: "Architect a custom E2E MLOps framework to govern the model lifecycle from experimentation to serving.",
                        action: "Built 'SoMLier' using MLflow and BentoML on Kubernetes. Developed custom Python SDKs. specific CI/CD pipelines for automated testing and canary deployments.",
                        result: "Increased training throughput by 10x and saved approx $1M in annual operations costs. Reduced deployment time from weeks to days."
                    },
                    assets: [
                        { type: 'image', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2670&auto=format&fit=crop', caption: 'MLOps Dashboard Visualization' }
                    ],
                    links: []
                }
            },
            {
                id: 'vehicle-data',
                name: 'vehicle-streaming.scala',
                title: 'Real-time Vehicle Data Platform',
                tags: ['Spark', 'Kafka', 'IoT'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Processing GPS data from 30k+ vehicles in real-time was unstable, with frequent data loss and high latency.",
                        task: "Build a high-availability real-time streaming platform to process 10GB/hour of GPS data.",
                        action: "Engineered pipelines using Kafka Streams and Spark Structured Streaming on AWS MSK/EKS. Optimized partition strategies for high throughput.",
                        result: "Achieved 99.99% availability and supported over 8 million users with real-time vehicle status updates."
                    },
                    assets: [],
                    links: []
                }
            },
            {
                id: 'data-governance',
                name: 'data-governance.sql',
                title: 'Data Governance & Batch Pipelines',
                tags: ['Airflow', 'dbt', 'BigQuery'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Legacy 10,000+ line SQL monoliths were unmaintainable and prone to errors. Compliance with ISMS-P standards was required.",
                        task: "Modernize the data warehouse and establish data governance standards.",
                        action: "Migrated to modular dbt models. Orchestrated petabyte-scale ETL pipelines using Airflow. Established core governance standards for reliability.",
                        result: "Accelerated project completion by 20% and achieved ISMS-P compliance. Promoted data adoption to 50% daily utilization."
                    },
                    assets: [],
                    links: []
                }
            }
        ]
    },
    {
        id: 'class101',
        name: 'class101',
        role: 'Data Engineer',
        dates: 'Sep 2019 - Oct 2020',
        projects: [
            {
                id: 'event-tracking',
                name: 'event-tracker.go',
                title: 'Real-time Event Tracking System',
                tags: ['Redshift', 'Kinesis', 'Golang'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Third-party analytics tools were costing $100k/year and lacked flexibility for custom business logic.",
                        task: "Engineer an in-house real-time event tracking system.",
                        action: "Built a streaming pipeline using AWS Kinesis and Lambda (Golang) to ingest events into Redshift. Implemented real-time dashboards.",
                        result: "Eliminated the need for the third-party tool, saving $100k annually while enabling real-time business analysis."
                    },
                    assets: [],
                    links: []
                }
            },
            {
                id: 'cloud-cost',
                name: 'infra-optimization.tf',
                title: 'Cloud Cost Optimization',
                tags: ['MongoDB', 'Worfklow', 'EKS'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Cloud infrastructure costs were spiraling out of control due to inefficient pipelines.",
                        task: "Standardize data infrastructure and reduce cloud spend.",
                        action: "Combined batch ETL pipelines (Argo Workflow) with real-time pipelines (MongoDB Change Streams + Debezium). Optimized resource allocation on EKS.",
                        result: "Reduced overall cloud costs by 75% while improving system stability."
                    },
                    assets: [],
                    links: []
                }
            }
        ]
    },
    {
        id: 'rokaf',
        name: 'rokaf_hq',
        role: 'Software Engineering Specialist',
        dates: 'Oct 2017 - Sep 2019',
        projects: [
            {
                id: 'nugu',
                name: 'nugu-extension.js',
                title: 'Nugu Chrome Extension',
                tags: ['Javascript', 'Chrome API'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Looking up personnel information in the intra-network was slow and inefficient.",
                        task: "Create a tool to streamline personnel lookup.",
                        action: "Developed 'Nugu', a Chrome extension that integrated with the internal directory. Added quick-search and bookmark features.",
                        result: "Achieved 1,000+ downloads within the HQ. Won the annual award of excellence in 2018."
                    },
                    assets: [],
                    links: []
                }
            }
        ]
    },
    {
        id: 'side_projects',
        name: 'side_projects',
        role: 'Founder / Head of Engineering',
        dates: 'Various',
        projects: [
            {
                id: 'gymwork',
                name: 'gymwork-app.ts',
                title: 'Gymwork',
                tags: ['React Native', 'Node.js', 'AWS'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Needed a workout journal app that could handle complex workout data and real-time synchronization.",
                        task: "Build and scale a mobile app from scratch to profitability.",
                        action: "Developed the mobile app using React Native and a Node.js backend on AWS. Implemented subscription payments via RevenueCat.",
                        result: "Scaled to 10k monthly active users. Generated over $100k in revenue from zero."
                    },
                    assets: [
                        { type: 'image', url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2670&auto=format&fit=crop', caption: 'Mobile App Interface' }
                    ],
                    links: []
                }
            },
            {
                id: 'deskroom-side',
                name: 'deskroom.tsx',
                title: 'Deskroom',
                tags: ['Azure AI', 'RAG', 'React'],
                details: {
                    type: 'star',
                    star: {
                        situation: "Customer success teams needed better tools to answer user queries efficiently.",
                        task: "Develop an AI-powered CS assistant.",
                        action: "Built a RAG tool using Azure AI and AKS. Designed a competitive web application and browser extension.",
                        result: "Acquired 20+ enterprise customers in the pre-A stage."
                    },
                    assets: [],
                    links: []
                }
            }
        ]
    }
];
