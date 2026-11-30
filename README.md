# 🛡️ ScamShield — AWS Cloud-Native Multilingual Cyber Defense

> **Verify before you trust.** A zero-install, privacy-first cyber defense web application built on **Amazon Web Services (AWS)** for **Techfest, IIT Bombay — Campus to Cloud Hackathon**.

🔗 **Live Prototype (AWS Amplify):** [https://main.dy2o6sxd4g2n8.amplifyapp.com](https://main.dy2o6sxd4g2n8.amplifyapp.com)

---

## 🎯 Problem Statement
Every day, millions of Indian citizens encounter fraudulent bank KYC SMS messages, malicious `.apk` download links, and deceptive WhatsApp payment screenshots. Traditional spam filters rely on static caller/keyword blacklists and fail against newly registered lookalike domains, regional dialects, and screenshot-based scams.

## ✨ Key Features
- **Zero-Install Web Interface:** Runs directly in any mobile or desktop browser without requiring app downloads or sensitive phone permissions.
- **Multimodal Threat Inspection:**
  - **Message & URL Forensics:** Evaluates social-engineering urgency, brand impersonation, and suspicious links.
  - **Client-Side Vision OCR:** Uses browser-based **Tesseract.js** to extract embedded text from suspicious WhatsApp/UPI screenshots before cloud analysis.
  - **Live Voice Input:** Supports hands-free threat dictation using Indian speech locales.
- **33+ Indian Languages & Regional Dialects:** Delivers clear, actionable safety guidance across 22 scheduled Indian languages and 10+ regional dialects (including Bhojpuri, Awadhi, Kumaoni, Garhwali, Rajasthani, and Haryanvi).
- **Community Threat Ledger (Privacy-First):** Generates one-way **SHA-256 threat hashes (`SHD-...`)** in **Amazon DynamoDB** to track repeat scam campaigns across India without storing personal user messages or screenshots.
- **1930 Golden Hour Evidence Builder:** Produces a structured, formal English incident summary ready for the **1930 National Cybercrime Helpline** and **cybercrime.gov.in**.

---

## ☁️ AWS Serverless Architecture
1. **AWS Amplify:** Hosts the responsive frontend (`index.html`, `style.css`, `app.js`) with automated CI/CD deployment from GitHub.
2. **AWS Lambda (Python) + Function URL:** Serverless compute backend (`ap-southeast-2`) executing forensic inference, structured risk scoring (`0–100`), and bilingual/regional verdict generation.
3. **Amazon DynamoDB:** Serverless NoSQL community ledger atomically tracking anonymized threat hashes and report counts.
4. **AWS IAM:** Least-privilege execution policies securing Lambda-to-DynamoDB operations with zero hardcoded secrets in source code.

---

## 📂 Repository Structure
~~~text
├── index.html   # Editorial UI, 33+ language selector, Vision OCR & 1930 modal
├── style.css    # Clean, accessible light-mode editorial styling
├── app.js       # Tesseract OCR extraction, Web Speech API & AWS Lambda integration
└── README.md    # Project overview & AWS architecture documentation
~~~

---

## 👤 Builder
- **Adivya Pandey** — B.Tech CSE, IMS Engineering College, Ghaziabad (AKTU)
