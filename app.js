// Step 2 mein AWS API Gateway URL milne par yahan paste karenge:
const AWS_API_ENDPOINT = "https://kvusoy6hueaegdyq7b36kvelmu0jbejf.lambda-url.ap-southeast-2.on.aws/";

let currentLang = "hi";

// 1. Hindi <-> English Language Toggle
const langToggle = document.getElementById("langToggle");
langToggle.addEventListener("click", () => {
  currentLang = currentLang === "hi" ? "en" : "hi";
  langToggle.textContent = currentLang === "hi" ? "English" : "हिंदी";

  document.querySelectorAll("[data-en]").forEach((el) => {
    el.textContent = el.getAttribute(`data-${currentLang}`);
  });

  const input = document.getElementById("threatInput");
  input.placeholder =
    currentLang === "hi"
      ? "यहाँ कोई भी संदिग्ध मैसेज, बैंक KYC लिंक या UPI रिक्वेस्ट पेस्ट करें..."
      : "Paste any suspicious SMS, bank KYC link, or UPI payment request here...";
});

// 2. Scanner Tabs & Sample Loader
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.getAttribute("data-tab");
    if (target === "sample") {
      document.getElementById("threatInput").value =
        "URGENT: Your SBI YONO account will be blocked today! Update PAN & KYC immediately at http://sbi-kyc-verify2026.in or call 9876543210.";
      document.querySelector('[data-tab="text"]').click();
      return;
    }
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${target}`).classList.add("active");
  });
});

// Screenshot file selection preview
document.getElementById("screenshotInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) {
    document.getElementById("fileNameLabel").textContent = `Selected: ${file.name} (Ready for Amazon Rekognition)`;
  }
});

// 3. Voice Input (Web Speech API)
document.getElementById("voiceBtn").addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Voice recognition is supported in Chrome / Edge.");
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = currentLang === "hi" ? "hi-IN" : "en-IN";
  recognition.start();
  recognition.onresult = (event) => {
    document.getElementById("threatInput").value = event.results[0][0].transcript;
  };
});

// 4. Core Threat Analysis (Calls AWS Lambda if configured, else smart local engine)
document.getElementById("analyzeBtn").addEventListener("click", async () => {
  const text = document.getElementById("threatInput").value.trim();
  const file = document.getElementById("screenshotInput").files[0];

  if (!text && !file) {
    alert(currentLang === "hi" ? "कृपया पहले कोई मैसेज, लिंक या स्क्रीनशॉट डालें।" : "Please paste a message/URL or upload a screenshot first.");
    return;
  }

  const analyzeBtn = document.getElementById("analyzeBtn");
  analyzeBtn.textContent = currentLang === "hi" ? "AWS पर जांच हो रही है..." : "Scanning on AWS...";

  let result;
  if (AWS_API_ENDPOINT) {
    try {
      const response = await fetch(AWS_API_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, language: currentLang })
      });
      result = await response.json();
    } catch (err) {
      result = runLocalForensics(text, file);
    }
  } else {
    await new Promise((r) => setTimeout(r, 450));
    result = runLocalForensics(text, file);
  }

  renderVerdict(result);
  analyzeBtn.textContent = currentLang === "hi" ? "अभी जांचें (AWS Scan)" : "Analyze on AWS";
});

function runLocalForensics(text, file) {
  const sampleText = text || (file ? `Screenshot OCR extracted: Urgent electricity bill disconnect link http://uppcl-pay-fast.apk` : "");
  const lower = sampleText.toLowerCase();
  const redFlags = [];

  if (/kyc|blocked|suspend|urgent|immediately|24 hours|disconnect|arrest|cbi|trai/.test(lower)) {
    redFlags.push(currentLang === "hi" ? "डर या जल्दबाज़ी पैदा करने वाले शब्द (Urgency/Fear Tactic) पाए गए।" : "High-urgency fear trigger detected ('blocked', 'urgent', 'arrest').");
  }
  if (/http:\/\/|\.apk|bit\.ly|tinyurl|verify|update/.test(lower)) {
    redFlags.push(currentLang === "hi" ? "असुरक्षित या नकली जैसा दिखने वाला लिंक / APK डोमेन पाया गया।" : "Suspicious unverified URL or .apk download link detected.");
  }
  if (/otp|pin|cvv|upi|refund|lottery|prize/.test(lower)) {
    redFlags.push(currentLang === "hi" ? "संवेदनशील OTP, UPI पिन या फ़र्ज़ी इनाम का लालच।" : "Solicitation of sensitive OTP/UPI credentials or fake reward.");
  }

  const isHighRisk = redFlags.length > 0;
  return {
    risk: isHighRisk ? "HIGH RISK" : "LOW RISK",
    safe: !isHighRisk,
    headline: isHighRisk
      ? (currentLang === "hi" ? "सावधान! यह साइबर ठगी (Phishing Scam) हो सकता है" : "Warning: High-Confidence Phishing / Scam Pattern")
      : (currentLang === "hi" ? "कोई सीधा खतरा नहीं दिखा, फिर भी सतर्क रहें" : "No Immediate Phishing Signature Detected"),
    explanation: isHighRisk
      ? (currentLang === "hi"
          ? "किसी भी अनजान लिंक पर क्लिक न करें और न ही OTP/UPI पिन साझा करें। यदि पैसे कट गए हैं, तो तुरंत 1930 पर कॉल करें।"
          : "Do not click any link or share OTP/UPI PIN. If money was debited, call 1930 immediately.")
      : (currentLang === "hi"
          ? "इस टेक्स्ट में सामान्य स्कैम संकेत नहीं मिले, लेकिन बैंक या सरकारी काम हमेशा आधिकारिक वेबसाइट से ही करें।"
          : "No known scam signatures matched, though you should always verify via official portals."),
    reasons: redFlags.length
      ? redFlags
      : [currentLang === "hi" ? "कोई संदिग्ध लिंक या अर्जेंट KYC चेतावनी नहीं मिली।" : "No malicious URLs or urgency triggers found."],
    rawText: sampleText
  };
}

function renderVerdict(data) {
  const panel = document.getElementById("scanResult");
  const badge = document.getElementById("riskBadge");
  badge.textContent = data.risk;
  badge.className = data.safe ? "risk-pill safe" : "risk-pill";

  document.getElementById("resultHeadline").textContent = data.headline;
  document.getElementById("resultExplanation").textContent = data.explanation;

  const list = document.getElementById("resultReasons");
  list.innerHTML = "";
  data.reasons.forEach((r) => {
    const li = document.createElement("li");
    li.textContent = r;
    list.appendChild(li);
  });

  document.getElementById("copyEvidenceBtn").onclick = () => {
    const draft = `CYBER FRAUD REPORT (1930 / cybercrime.gov.in)\nTimestamp: ${new Date().toISOString()}\nRisk Level: ${data.risk}\nSuspicious Content: ${data.rawText}\nDetected Flags: ${data.reasons.join(" | ")}`;
    navigator.clipboard.writeText(draft);
    alert(currentLang === "hi" ? "1930 शिकायत ड्राफ्ट कॉपी हो गया!" : "1930 Evidence Draft copied to clipboard!");
  };

  panel.classList.remove("hidden");
}

// 5. Interactive 4-Module Switcher (Slide 2 Layout)
const moduleSnippets = {
  forensics: {
    title: "Domain & URL Forensics Engine",
    code: `{\n  "target": "http://sbi-kyc-update-alert24.in",\n  "aws_service": "AWS Lambda + DynamoDB",\n  "domain_age_days": 2,\n  "ssl_issuer": "Unverified Free Cert",\n  "verdict": "CRITICAL PHISHING RISK (96%)",\n  "recommended_action": "Do not enter OTP. Report to 1930."\n}`
  },
  ocr: {
    title: "Amazon Rekognition Screenshot OCR",
    code: `{\n  "image_type": "WhatsApp Payment Forward",\n  "aws_service": "Amazon Rekognition DetectText",\n  "extracted_entities": ["UPI Collect Request", "₹14,999", "bit.ly/claim-now"],\n  "verdict": "QR / COLLECT REQUEST SCAM",\n  "note": "Entering UPI PIN always deducts money, never receives it."\n}`
  },
  ledger: {
    title: "DynamoDB Community Threat Ledger",
    code: `{\n  "table": "ScamReports (ap-south-1)",\n  "threat_hash": "sha256:9f84c2...e10a",\n  "prior_reports_india": 47,\n  "states_affected": ["UP", "Delhi", "Maharashtra"],\n  "status": "BLOCKLISTED BY COMMUNITY"\n}`
  },
  dispatch: {
    title: "1930 & Cybercrime.gov.in Evidence Builder",
    code: `{\n  "helpline": "1930 (I4C National Cyber Helpline)",\n  "portal": "https://cybercrime.gov.in",\n  "golden_hour_status": "ACTIVE — REPORT IMMEDIATELY",\n  "evidence_bundle": ["Timestamp", "Sender Handle", "Forensic Flags"]\n}`
  }
};

document.querySelectorAll(".module-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".module-item").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const mod = moduleSnippets[btn.getAttribute("data-module")];
    document.getElementById("previewTitle").textContent = mod.title;
    document.getElementById("previewCode").textContent = mod.code;
  });
});

// 6. Subtle Editorial Node Constellation Canvas (Slide 7 Right Visual)
const canvas = document.getElementById("threatCanvas");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const nodes = Array.from({ length: 34 }, (_, i) => ({
    x: 70 + ((i * 97) % 340),
    y: 50 + ((i * 61) % 340),
    r: i % 5 === 0 ? 7 : i % 3 === 0 ? 4.5 : 2.5,
    vx: (i % 2 === 0 ? 1 : -1) * 0.15,
    vy: (i % 3 === 0 ? 1 : -1) * 0.12
  }));

  function drawNetwork() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    nodes.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 40 || n.x > 440) n.vx *= -1;
      if (n.y < 40 || n.y > 400) n.vy *= -1;
    });

    ctx.strokeStyle = "rgba(28, 28, 26, 0.16)";
    ctx.lineWidth = 0.8;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist < 88) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }

    nodes.forEach((n) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = "#1C1C1A";
      ctx.fill();
    });
    requestAnimationFrame(drawNetwork);
  }
  drawNetwork();
}