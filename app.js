const AWS_API_ENDPOINT = "https://kvusoy6hueaegdyq7b36kvelmu0jbejf.lambda-url.ap-southeast-2.on.aws/";

let currentLangCode = "en";
let currentLangName = "English";
let selectedImageBase64 = null;
let selectedImageMime = "image/jpeg";

const SPEECH_LOCALE_MAP = {
  hi: "hi-IN",
  en: "en-IN",
  bn: "bn-IN",
  mr: "mr-IN",
  te: "te-IN",
  ta: "ta-IN",
  gu: "gu-IN",
  ur: "ur-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  pa: "pa-IN",
  or: "or-IN",
  as: "as-IN",
  ne: "ne-IN",
  mai: "hi-IN",
  kok: "mr-IN",
  doi: "hi-IN",
  sa: "hi-IN",
  bho: "hi-IN",
  awa: "hi-IN",
  bra: "hi-IN",
  kfy: "hi-IN",
  gbm: "hi-IN",
  kha: "hi-IN",
  noe: "hi-IN",
  raj: "hi-IN",
  hne: "hi-IN",
  bgc: "hi-IN"
};

// Initialize silent Google Translate engine (English source -> 22+ Indian Languages)
function googleTranslateElementInit() {
  if (window.google && google.translate) {
    new google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: "en,hi,bn,mr,te,ta,gu,ur,kn,or,ml,pa,as,mai,ne,gom,sd,doi,mni-Mtei,sa,bho",
        autoDisplay: false
      },
      "google_translate_element"
    );
  }
}
window.googleTranslateElementInit = googleTranslateElementInit;

// Bulletproof Drop-Cap Splitter: Always splits cleanly from the full unbroken sentence
function applyDropCapFromFullSentence(fullSentence) {
  const dropcapChar = document.getElementById("dropcapChar");
  const dropcapBody = document.getElementById("dropcapBody");
  if (!dropcapChar || !dropcapBody) return;

  const cleaned = (fullSentence || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return;

  let graphemes;
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter(currentLangCode || "en", { granularity: "grapheme" });
    graphemes = Array.from(segmenter.segment(cleaned), (s) => s.segment);
  } else {
    graphemes = Array.from(cleaned);
  }

  dropcapChar.textContent = graphemes[0];
  dropcapBody.textContent = graphemes.slice(1).join("");
}

function syncTranslatedDropCap() {
  const dropcapChar = document.getElementById("dropcapChar");
  const dropcapBody = document.getElementById("dropcapBody");
  if (!dropcapChar || !dropcapBody) return;

  if (currentLangCode === "en") {
    applyDropCapFromFullSentence(dropcapBody.getAttribute("data-full-en"));
    return;
  }
  const gtCode = langSelect.options[langSelect.selectedIndex]?.getAttribute("data-gt") || "en";
  if (gtCode === "hi") {
    applyDropCapFromFullSentence(dropcapBody.getAttribute("data-full-hi"));
    return;
  }

  // For Tamil, Bengali, Marathi, Telugu, etc., extract first character once from translated text
  if (dropcapBody.dataset.translatedApplied === gtCode) return;
  const currentText = dropcapBody.textContent.replace(/\s+/g, " ").trim();
  if (currentText && !currentText.startsWith("nline fraud")) {
    applyDropCapFromFullSentence(currentText);
    dropcapBody.dataset.translatedApplied = gtCode;
  }
}

function triggerGooglePageTranslation(gtCode) {
  const combo = document.querySelector(".goog-te-combo");
  if (gtCode === "en" || gtCode === "hi") {
    document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    if (combo && combo.value !== "") {
      combo.value = "";
      combo.dispatchEvent(new Event("change"));
    }
    return;
  }
  if (combo) {
    combo.value = gtCode;
    combo.dispatchEvent(new Event("change"));
    setTimeout(syncTranslatedDropCap, 700);
    setTimeout(syncTranslatedDropCap, 1500);
  }
}

// 1. 33+ Indian Languages & Regional Dialects Selector
const langSelect = document.getElementById("langSelect");
langSelect.addEventListener("change", () => {
  const chosenOption = langSelect.options[langSelect.selectedIndex];
  currentLangCode = chosenOption.value;
  currentLangName = chosenOption.getAttribute("data-name") || chosenOption.textContent;
  const gtCode = chosenOption.getAttribute("data-gt") || "en";

  // Keep English source when Google Translate runs (gtCode !== "hi"), so English -> Indic translation stays accurate
  const useHindiDirect = gtCode === "hi";
  const baseKey = useHindiDirect ? "hi" : "en";

  document.querySelectorAll("[data-en]").forEach((el) => {
    const label = el.getAttribute(`data-${baseKey}`);
    if (label) el.textContent = label;
  });

  // Always reset Drop-Cap cleanly from the full stored sentence
  const dropcapBody = document.getElementById("dropcapBody");
  if (dropcapBody) {
    delete dropcapBody.dataset.translatedApplied;
    const fullSource = useHindiDirect
      ? dropcapBody.getAttribute("data-full-hi")
      : dropcapBody.getAttribute("data-full-en");
    applyDropCapFromFullSentence(fullSource);
  }

  const input = document.getElementById("threatInput");
  input.placeholder = useHindiDirect
    ? `यहाँ कोई भी संदिग्ध मैसेज, लिंक या UPI रिक्वेस्ट पेस्ट करें (${currentLangName} में परिणाम के लिए)...`
    : `Paste any suspicious SMS, bank KYC link, or UPI payment request here (AI verdict in ${currentLangName})...`;

  triggerGooglePageTranslation(gtCode);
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

// 3. Real Screenshot Base64 Reader + Preview for Vision OCR
const screenshotInput = document.getElementById("screenshotInput");
const screenshotPreview = document.getElementById("screenshotPreview");
const fileNameLabel = document.getElementById("fileNameLabel");

screenshotInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  selectedImageMime = file.type || "image/jpeg";
  const reader = new FileReader();
  reader.onload = () => {
    selectedImageBase64 = reader.result;
    screenshotPreview.src = reader.result;
    screenshotPreview.classList.remove("hidden");
    fileNameLabel.textContent =
      currentLangCode === "en"
        ? `Selected: ${file.name} (Ready for Amazon Bedrock Vision OCR)`
        : `चुनी गई फ़ाइल: ${file.name} (Amazon Bedrock विज़न जांच के लिए तैयार)`;
  };
  reader.readAsDataURL(file);
});

// Clear Scanner Button
const clearScanBtn = document.getElementById("clearScanBtn");
clearScanBtn.addEventListener("click", () => {
  document.getElementById("threatInput").value = "";
  screenshotInput.value = "";
  selectedImageBase64 = null;
  screenshotPreview.classList.add("hidden");
  fileNameLabel.textContent =
    currentLangCode === "en"
      ? "Click to select a suspicious WhatsApp or UPI screenshot (PNG, JPG, WEBP)"
      : "संदिग्ध WhatsApp या UPI स्क्रीनशॉट चुनने के लिए क्लिक करें (PNG, JPG, WEBP)";
  document.getElementById("scanResult").classList.add("hidden");
  clearScanBtn.classList.add("hidden");
});

// 4. Live Word-by-Word Voice Input (Web Speech API with interimResults)
const voiceBtn = document.getElementById("voiceBtn");
const voiceBtnLabel = document.getElementById("voiceBtnLabel");
let activeRecognition = null;

voiceBtn.addEventListener("click", () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Voice recognition is supported in Chrome / Edge.");
    return;
  }

  if (activeRecognition) {
    activeRecognition.stop();
    return;
  }

  const recognition = new SpeechRecognition();
  activeRecognition = recognition;
  recognition.lang = SPEECH_LOCALE_MAP[currentLangCode] || "en-IN";
  recognition.interimResults = true;
  recognition.continuous = false;

  document.querySelector('[data-tab="text"]').click();
  const inputBox = document.getElementById("threatInput");
  const baseText = inputBox.value.trim();

  voiceBtn.classList.add("listening");
  voiceBtnLabel.textContent =
    currentLangCode === "en" ? "Listening live..." : "सुन रहा है... बोलें";

  recognition.onresult = (event) => {
    let liveTranscript = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      liveTranscript += event.results[i][0].transcript;
    }
    inputBox.value = baseText ? `${baseText} ${liveTranscript}` : liveTranscript;
  };

  recognition.onerror = () => {
    voiceBtn.classList.remove("listening");
    voiceBtnLabel.textContent = currentLangCode === "en" ? "Voice Input" : "बोलकर लिखें";
    activeRecognition = null;
  };

  recognition.onend = () => {
    voiceBtn.classList.remove("listening");
    voiceBtnLabel.textContent = currentLangCode === "en" ? "Voice Input" : "बोलकर लिखें";
    activeRecognition = null;
  };

  recognition.start();
});

// Helper: Extract text from uploaded screenshot via Tesseract OCR
async function extractScreenshotOcrText(imageDataUrl) {
  if (!imageDataUrl || !window.Tesseract) return "";
  try {
    const ocrLangs = currentLangCode === "hi" ? "eng+hin" : "eng";
    const result = await window.Tesseract.recognize(imageDataUrl, ocrLangs);
    return (result?.data?.text || "").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}

// 5. Core Threat Analysis (Live AWS Lambda + Vision OCR + Cloud AI)
document.getElementById("analyzeBtn").addEventListener("click", async () => {
  const text = document.getElementById("threatInput").value.trim();

  if (!text && !selectedImageBase64) {
    alert(
      currentLangCode === "en"
        ? "Please paste a message/URL or upload a screenshot first."
        : "कृपया पहले कोई मैसेज, लिंक या स्क्रीनशॉट डालें।"
    );
    return;
  }

  const analyzeBtn = document.getElementById("analyzeBtn");
  analyzeBtn.disabled = true;

  const startedAt = performance.now();
  let extractedOcrText = "";

  try {
    if (selectedImageBase64) {
      analyzeBtn.textContent =
        currentLangCode === "en"
          ? "Reading Screenshot via Vision OCR..."
          : "स्क्रीनशॉट का टेक्स्ट पढ़ा जा रहा है...";
      extractedOcrText = await extractScreenshotOcrText(selectedImageBase64);
    }

    analyzeBtn.textContent =
      currentLangCode === "en"
        ? `Analyzing in ${currentLangName} on AWS...`
        : `AWS पर ${currentLangName} में जांच हो रही है...`;

    const response = await fetch(AWS_API_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        ocr_text: extractedOcrText,
        language: currentLangCode,
        language_name: currentLangName,
        image: selectedImageBase64,
        image_mime: selectedImageMime
      })
    });

    const payload = await response.json();
    const latencyMs = Math.round(performance.now() - startedAt);
    const combinedEvidence = [text, extractedOcrText].filter(Boolean).join(" | ");

    if (!response.ok || payload.error) {
      renderServiceNotice(payload, latencyMs);
    } else {
      renderBedrockVerdict(payload, combinedEvidence, latencyMs);
    }
  } catch (err) {
    renderServiceNotice({ details: err.message }, 0);
  } finally {
    analyzeBtn.disabled = false;
    analyzeBtn.textContent =
      currentLangCode === "en" ? "Analyze on AWS" : "अभी जांचें (AWS Scan)";
    clearScanBtn.classList.remove("hidden");
  }
});

function renderBedrockVerdict(data, originalText, latencyMs) {
  const panel = document.getElementById("scanResult");
  const badge = document.getElementById("riskBadge");

  const level = (data.risk_level || "MEDIUM").toUpperCase();
  const score = typeof data.risk_score === "number" ? ` · ${data.risk_score}/100` : "";
  badge.textContent = `${level} RISK${score}`;

  badge.className = "risk-pill notranslate";
  if (level === "LOW") badge.classList.add("safe");
  else if (level === "MEDIUM") badge.classList.add("medium");

  const regionLabel = (data.aws_region || "AWS-CLOUD").toUpperCase();
  const reportCount = data.community_reports || 1;
  document.getElementById("awsLatency").textContent =
    `${data.threat_id || "SHD-LIVE"} · ${regionLabel} · ${latencyMs}ms · Ledger Count: ${reportCount}`;

  const telemetryTag = document.getElementById("telemetryRegionTag");
  if (telemetryTag && data.aws_region) {
    telemetryTag.textContent = `LIVE TELEMETRY · ${data.aws_region.toUpperCase()} (AWS CLOUD)`;
  }

  document.getElementById("resultHeadline").textContent = data.verdict_title || `${level} Risk Assessment`;
  document.getElementById("resultExplanation").textContent = data.summary || "";

  const list = document.getElementById("resultReasons");
  list.innerHTML = "";
  const flags = Array.isArray(data.flags) && data.flags.length ? data.flags : ["Contextual forensic inspection completed."];
  flags.forEach((f) => {
    const li = document.createElement("li");
    li.textContent = f;
    list.appendChild(li);
  });

  const actionWrap = document.getElementById("actionStepsWrap");
  const actionList = document.getElementById("resultActions");
  actionList.innerHTML = "";
  if (Array.isArray(data.action_steps) && data.action_steps.length) {
    data.action_steps.forEach((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      actionList.appendChild(li);
    });
    actionWrap.classList.remove("hidden");
  } else {
    actionWrap.classList.add("hidden");
  }

  // 4-Step 1930 Evidence Draft Modal Flow
  document.getElementById("copyEvidenceBtn").onclick = () => {
    const urlsLine =
      Array.isArray(data.detected_urls) && data.detected_urls.length
        ? data.detected_urls.join(", ")
        : "None detected";
    const enFlags =
      Array.isArray(data.english_flags) && data.english_flags.length
        ? data.english_flags.join(" | ")
        : flags.join(" | ");

    const draft = [
      "NATIONAL CYBERCRIME REPORTING PORTAL (1930 / cybercrime.gov.in) — EVIDENCE SUMMARY",
      `Incident Reference ID: ${data.threat_id || "N/A"}`,
      `UTC Timestamp: ${new Date().toISOString()}`,
      `Assessed Risk Level: ${level} (${data.risk_score ?? "N/A"}/100) — ${data.category || "Cyber Fraud Inquiry"}`,
      `Detected URLs / Handles: ${urlsLine}`,
      `Submitted Evidence Text: ${originalText || "[Screenshot Image Inspected via Multimodal Vision OCR]"}`,
      `Forensic Summary: ${data.english_summary || data.summary || ""}`,
      `Key Forensic Indicators: ${enFlags}`
    ].join("\n");

    const modal = document.getElementById("evidenceModal");
    const draftTextarea = document.getElementById("evidenceDraftText");
    draftTextarea.value = draft;
    modal.classList.remove("hidden");
  };

  panel.classList.remove("hidden");
}

// Modal Top-Right Copy Button -> Closes Site Modal -> Triggers Browser Confirmation
const evidenceModal = document.getElementById("evidenceModal");
document.getElementById("modalCloseBtn").addEventListener("click", () => {
  evidenceModal.classList.add("hidden");
});
evidenceModal.addEventListener("click", (e) => {
  if (e.target === evidenceModal) evidenceModal.classList.add("hidden");
});
document.getElementById("modalCopyBtn").addEventListener("click", async () => {
  const draftText = document.getElementById("evidenceDraftText").value;
  try {
    await navigator.clipboard.writeText(draftText);
  } catch {
    const ta = document.getElementById("evidenceDraftText");
    ta.select();
    document.execCommand("copy");
  }
  evidenceModal.classList.add("hidden");
  setTimeout(() => {
    alert("Legal draft copied to clipboard! Ready to paste on cybercrime.gov.in or share with 1930.");
  }, 80);
});

function renderServiceNotice(payload, latencyMs) {
  const panel = document.getElementById("scanResult");
  const badge = document.getElementById("riskBadge");
  badge.textContent = "AWS SERVICE NOTICE";
  badge.className = "risk-pill medium notranslate";

  document.getElementById("awsLatency").textContent =
    `${(payload.aws_region || "AWS").toUpperCase()} · ${latencyMs}ms`;

  const isVerifying = String(payload.details || "").toLowerCase().includes("verified");
  document.getElementById("resultHeadline").textContent = isVerifying
    ? (currentLangCode === "en"
        ? "Amazon Bedrock Account Verification In Progress"
        : "Amazon Bedrock अकाउंट वेरिफ़िकेशन प्रक्रिया में है")
    : (currentLangCode === "en"
        ? "Unable to Complete Cloud Analysis Right Now"
        : "अभी क्लाउड विश्लेषण पूरा नहीं हो सका");

  document.getElementById("resultExplanation").textContent = isVerifying
    ? (currentLangCode === "en"
        ? "AWS is completing automatic model activation on this new account (usually under 2 hours). Please retry shortly—no fake fallback verdicts are shown."
        : "नए AWS अकाउंट पर मॉडल एक्टिवेशन की स्वचालित जांच चल रही है (जो सामान्यतः 2 घंटे से कम समय लेती है)। कृपया थोड़ी देर बाद पुनः प्रयास करें।")
    : (payload.details || "Please check network connectivity and retry.");

  document.getElementById("resultReasons").innerHTML = "";
  document.getElementById("actionStepsWrap").classList.add("hidden");
  panel.classList.remove("hidden");
}

// 6. Interactive 4-Module Switcher
const moduleSnippets = {
  forensics: {
    title: "Semantic & URL Forensics Engine",
    code: `{\n  "target": "http://sbi-kyc-update-alert24.in",\n  "aws_service": "AWS Lambda + Amazon Bedrock",\n  "intent_analysis": "Impersonation + Artificial Urgency",\n  "risk_level": "HIGH (96/100)",\n  "recommended_action": "Do not open link or share OTP. Report to 1930."\n}`
  },
  ocr: {
    title: "Amazon Bedrock Multimodal Vision OCR",
    code: `{\n  "image_type": "WhatsApp Payment Forward",\n  "aws_service": "Amazon Bedrock Converse Vision API",\n  "extracted_entities": ["UPI Collect Request", "₹14,999", "bit.ly/claim-now"],\n  "verdict": "QR / COLLECT REQUEST SCAM",\n  "note": "Entering UPI PIN always deducts money, never receives it."\n}`
  },
  ledger: {
    title: "DynamoDB Community Threat Ledger",
    code: `{\n  "table": "ScamReports (AWS Serverless)",\n  "threat_hash": "SHD-9F84C2E10A",\n  "prior_reports_india": 47,\n  "privacy_mode": "SHA-256 One-Way Hash Only",\n  "status": "ACTIVE COMMUNITY ALERT"\n}`
  },
  dispatch: {
    title: "1930 & Cybercrime.gov.in Evidence Builder",
    code: `{\n  "helpline": "1930 (I4C National Cyber Helpline)",\n  "portal": "https://cybercrime.gov.in",\n  "draft_language": "Formal English (Official Portal Ready)",\n  "evidence_bundle": ["UTC Timestamp", "Detected URLs", "Forensic Indicators"]\n}`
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

// 7. Subtle Editorial Node Constellation Canvas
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
