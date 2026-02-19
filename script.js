// Agri Price Analytics - Full multilingual script.js (EN / KN / HI)
// ----------------------------------------------------------------

// API CONFIG
const API_URL = "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070";
const API_KEY = "579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b";

// CROPS
const crops = [
  { key: "Tomato", emoji: "🍅" },
  { key: "Onion", emoji: "🧅" },
  { key: "Potato", emoji: "🥔" },
  { key: "Rice", emoji: "🌾" },
  { key: "Wheat", emoji: "🌾" },
  { key: "Maize", emoji: "🌽" },
  { key: "Ragi", emoji: "🌾" },
  { key: "Groundnut", emoji: "🥜" },
  { key: "Sugarcane", emoji: "🪵" },
  { key: "Pulses", emoji: "🫘" },
  { key: "Bajra", emoji: "🌾" },
  { key: "Jowar", emoji: "🌾" }
];

// DISTRICTS (32 Karnataka)
const districts = [
  "Bagalkote","Ballari","Belagavi","Bengaluru Rural","Bengaluru Urban","Bidar",
  "Chamarajanagar","Chikkaballapur","Chikkamagaluru","Chitradurga","Dakshina Kannada",
  "Davanagere","Dharwad","Gadag","Hassan","Haveri","Kalaburagi","Kodagu","Kolar",
  "Koppal","Mandya","Mysuru","Raichur","Ramanagara","Shivamogga","Tumakuru",
  "Udupi","Uttara Kannada","Vijayapura","Yadgir","Vijayanagara","Chikkodi"
];

// REGION GROUPS
const regions = {
  South: ["Bengaluru Urban","Bengaluru Rural","Mandya","Mysuru","Chamarajanagar","Ramanagara","Kolar","Chikkaballapur"],
  North: ["Belagavi","Bagalkote","Vijayapura","Dharwad","Gadag","Haveri","Koppal","Raichur","Ballari","Bidar","Kalaburagi","Yadgir","Vijayanagara","Chikkodi"],
  Coastal: ["Dakshina Kannada","Udupi","Uttara Kannada"],
  Malnad: ["Shivamogga","Kodagu","Chikkamagaluru","Hassan","Chitradurga","Davanagere"]
};

// DOM REFS
const cropSelect = document.getElementById("cropSelect");
const mandiCropSelect = document.getElementById("mandiCropSelect");
const calcCrop = document.getElementById("calcCrop");
const cropPreview = document.getElementById("cropPreview");
const mandiCropPreview = document.getElementById("mandiCropPreview");
const predictCropSelect = document.getElementById("predictCropSelect");
const predictBtn = document.getElementById("predictBtn");
const predictionResult = document.getElementById("predictionResult");

const regionSelect = document.getElementById("regionSelect");
const districtSelect = document.getElementById("districtSelect");
const districtSearch = document.getElementById("districtSearch");

const priceChartCanvas = document.getElementById("priceChart");
const mandiChartCanvas = document.getElementById("mandiChart");
const priceChartCtx = priceChartCanvas ? priceChartCanvas.getContext("2d") : null;
const mandiChartCtx = mandiChartCanvas ? mandiChartCanvas.getContext("2d") : null;

const downloadBtn = document.getElementById("downloadBtn");
const calcBtn = document.getElementById("calcBtn");
const calcResult = document.getElementById("calcResult");

const smsBox = document.getElementById("smsAlert");
const topPopup = document.getElementById("topPopupAlert");

const langSelect = document.getElementById("langSelect");

let priceChart = null, mandiChart = null;

// -------------------------------------------------------------
// TRANSLATIONS (full-site keys)
// -------------------------------------------------------------
const TRAN = {
  titleMain: {
    en: "🌾 Agri Price Analytics Dashboard",
    kn: "🌾 ಕೃಷಿ ಬೆಲೆ ವಿಶ್ಲೇಷಣೆ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    hi: "🌾 कृषि मूल्य विश्लेषण डैशबोर्ड"
  },
  titleSub: {
    en: "Live Mandi Price Insights – Karnataka Districts",
    kn: "ಲೈವ್ ಮಂಡಿ ಬೆಲೆ ಮಾಹಿತಿ – ಕರ್ನಾಟಕ ಜಿಲ್ಲೆಗಳು",
    hi: "लाइव मंडी मूल्य जानकारी – कर्नाटक जिले"
  },
  trendHeading: { en: "📈 Crop Price Trends (Live)", kn: "📈 ಬೆಳೆ ಬೆಲೆ ಪ್ರವರ್ತನಗಳು (ಲೈವ್)", hi: "📈 फसल मूल्य रुझान (लाइव)" },
  labelSelectCrop: { en: "Select Crop:", kn: "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ:", hi: "फसल चुनें:" },
  labelRegion: { en: "Filter by Region:", kn: "ಪ್ರದೇಶದಿಂದ ಫಿಲ್ಟರ್:", hi: "क्षेत्र द्वारा फ़िल्टर:" },
  labelDistrictSearch: { en: "Search District:", kn: "ಜಿಲ್ಲೆ ಹುಡುಕಿ:", hi: "ज़िला खोजें:" },
  downloadBtn: { en: "⬇️ Download CSV", kn: "⬇️ CSV ಡೌನ್ಲೋಡ್", hi: "⬇️ CSV डाउनलोड" },
  districtCompareHeading: { en: "🏬 District Comparison", kn: "🏬 ಜಿಲ್ಲೆ ಹೋಲಿಕೆ", hi: "🏬 जिला तुलना" },
  labelCompareCrop: { en: "Select Crop for Comparison:", kn: "ಹೋಲಿಕೆಗೆ ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ:", hi: "तुलना के लिए फसल चुनें:" },
  districtCountText: { en: "Showing prices across 32 districts", kn: "32 ಜಿಲ್ಲೆಗಳ ನಡುವೆ ಬೆಲೆ ತೋರಿಸಲಾಗುತ್ತಿದೆ", hi: "32 जिलों में कीमतें दिखाई जा रही हैं" },
  profitHeading: { en: "💰 Profit Calculator", kn: "💰 ಲಾಭ ಲೆಕ್ಕಾಚಾರ", hi: "💰 लाभ कैलकुलेटर" },
  labelCalcCrop: { en: "Select Crop:", kn: "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ:", hi: "फसल चुनें:" },
  labelQuantity: { en: "Enter Quantity (kg):", kn: "ಪ್ರಮಾಣ (ಕೆಜಿ) ಹಾಕಿ:", hi: "मात्रा दर्ज करें (किलो):" },
  calcBtn: { en: "Calculate Revenue", kn: "ಆದಾಯ ಲೆಕ್ಕಿಸು", hi: "राजस्व गणना करें" },
  predictHeading: { en: "🔮 Tomorrow Price Prediction", kn: "🔮 ನಾಳೆ ಬೆಲೆ ಊಹೆ", hi: "🔮 कल का मूल्य पूर्वानुमान" },
  labelPredictCrop: { en: "Select Crop:", kn: "ಬೆಳೆ ಆಯ್ಕೆಮಾಡಿ:", hi: "फसल चुनें:" },
  predictBtn: { en: "Predict Tomorrow Prices", kn: "ನಾಳೆಯ ಬೆಲೆ ಊಹಿಸು", hi: "कल के दाम का अनुमान लगाएं" },
  footerText: { en: "Mini Project by Vandana, Sofi, Sumanth and Sahil | NCET, Bengaluru | 2025", kn: "ಮಿನಿ ಪ್ರಾಜೆಕ್ಟ್: ವಂದನಾ, ಸೋಫಿ, ಕುಮಾರ್ ಮತ್ತು ಸಾಹಿಲ್ | NCET, ಬೆಂಗಳೂರು | 2025", hi: "मिनी प्रोजेक्ट: वंदना, सोफी, सुमन्थ और साहिल | NCET, बेंगलुरु | 2025" },
  allDistrictsOption: { en: "All Districts", kn: "ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು", hi: "सभी जिले" },
  regionAll: { en: "All Karnataka", kn: "ಎಲ್ಲಾ ಕರ್ನಾಟಕ", hi: "सभी कर्नाटक" },
  regionSouth: { en: "South Karnataka", kn: "ದಕ್ಷಿಣ ಕರ್ನಾಟಕ", hi: "दक्षिण कर्नाटक" },
  regionNorth: { en: "North Karnataka", kn: "ಉತ್ತರ ಕರ್ನಾಟಕ", hi: "उत्तर कर्नाटक" },
  regionCoastal: { en: "Coastal Karnataka", kn: "ನಡುವೆ ಕರ್ನಾಟಕ", hi: "उच्चारी कर्नाटक" },
  regionMalnad: { en: "Malnad", kn: "ಮಲನಾಡ್", hi: "मलनाड़" }
};

// Templates (alerts) — keep existing translations
const T = {
  popupSell: {
    en: "🔔 {crop} prices increasing tomorrow — Best: {best} (₹{price}) — SELL!",
    kn: "🔔 ನಾಳೆ {crop} ಬೆಲೆ ಹೆಚ್ಚಾಗಲಿದೆ — ಅತ್ಯುತ್ತಮ: {best} (₹{price}) — ಮಾರಿರಿ!",
    hi: "🔔 कल {crop} के दाम बढ़ेंगे — सर्वश्रेष्ठ: {best} (₹{price}) — बेचें!"
  },
  popupWait: {
    en: "🔔 {crop} prices dropping tomorrow — Better to WAIT.",
    kn: "🔔 ನಾಳೆ {crop} ಬೆಲೆ ಇಳಿಯಬಹುದು — ಕಾಯುವುದು ಉತ್ತಮ.",
    hi: "🔔 कल {crop} के दाम गिरेंगे — इंतजार करना बेहतर है।"
  },
  popupStable: {
    en: "🔔 {crop} market stable tomorrow — Monitor before selling.",
    kn: "🔔 ನಾಳೆ {crop} ಮಾರುಕಟ್ಟೆ ಸ್ಥಿರ — ಗಮನಿಸಿ ನಂತರ ಮಾರಾಟ ಮಾಡಿ.",
    hi: "🔔 कल {crop} बाजार स्थिर रहेगा — बेचने से पहले निगरानी करें।"
  },
  smsSell: {
    en: "📩 Price Increase Alert\nBest place to sell {crop}: {best}\nPredicted Price: ₹{price}\nGood time to SELL!",
    kn: "📩 ಬೆಲೆ ಏರಿಕೆ ಸಂದೇಶ\n{crop} ಮಾರಲು ಉತ್ತಮ ಸ್ಥಳ: {best}\nಅಂದಾಜು ಬೆಲೆ: ₹{price}\nಮಾರಲು ಉತ್ತಮ ಸಮಯ!",
    hi: "📩 मूल्य वृद्धि अलर्ट\n{crop} बेचने के लिए सर्वश्रेष्ठ जिला: {best}\nअनुमानित कीमत: ₹{price}\nबेचने का अच्छा समय!"
  },
  smsWait: {
    en: "📩 Price Drop Alert\nPossible drop in {dist}.\nBetter to WAIT.",
    kn: "📩 ಬೆಲೆ ಇಳಿಕೆ ಸೂಚನೆ\n{dist} ನಲ್ಲಿ ಇಳಿಕೆ ಸಾಧ್ಯ.\nಕಾಯಿರಿ.",
    hi: "📩 मूल्य गिरावट अलर्ट\n{dist} में गिरावट संभव है।\nप्रतीक्षा करें।"
  },
  smsStable: {
    en: "📩 Stable Market\nNo major change expected.\nMonitor trends.",
    kn: "📩 ಸ್ಥಿರ ಮಾರುಕಟ್ಟೆ\nಯಾವುದೇ ಪ್ರಮುಖ ಬದಲಾವಣೆ ಇಲ್ಲ.\nಗಮನಿಸಿ.",
    hi: "📩 स्थिर बाजार\nकोई बड़ा बदलाव नहीं।\nनिगरानी रखें।"
  }
};

// helper for templates
function tpl(template, vars, lang) {
  // template is object with en/kn/hi
  let str = (template && template[lang]) ? template[lang] : (template && template.en) || "";
  Object.keys(vars || {}).forEach(k => {
    str = str.replace(new RegExp(`\\{${k}\\}`, "g"), vars[k]);
  });
  return str;
}

let currentLang = "en";
if (langSelect) langSelect.value = currentLang;

// -----------------------------------------------------------------
// POPULATE CROPS
// -----------------------------------------------------------------
function populateCrops() {
  crops.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.key;
    opt.textContent = c.key;

    cropSelect.appendChild(opt.cloneNode(true));
    mandiCropSelect.appendChild(opt.cloneNode(true));
    calcCrop.appendChild(opt.cloneNode(true));
    predictCropSelect.appendChild(opt.cloneNode(true));
  });

  const defaultCrop = crops[0].key;

  if (cropSelect) cropSelect.value = defaultCrop;
  if (mandiCropSelect) mandiCropSelect.value = defaultCrop;
  if (calcCrop) calcCrop.value = defaultCrop;
  if (predictCropSelect) predictCropSelect.value = defaultCrop;

  if (cropPreview) cropPreview.textContent = crops[0].emoji + " " + crops[0].key;
  if (mandiCropPreview) mandiCropPreview.textContent = crops[0].emoji + " " + crops[0].key;
}

// -----------------------------------------------------------------
// POPULATE DISTRICTS
// -----------------------------------------------------------------
function populateDistricts(list = districts) {
  if (!districtSelect) return;
  const prev = districtSelect.value;
  districtSelect.innerHTML = "";

  const optAll = document.createElement("option");
  optAll.value = "";
  optAll.textContent = TRAN.allDistrictsOption[currentLang] || TRAN.allDistrictsOption.en;
  optAll.id = "allDistrictsOption";
  districtSelect.appendChild(optAll);

  list.forEach(d => {
    let op = document.createElement("option");
    op.value = d;
    op.textContent = d;
    districtSelect.appendChild(op);
  });

  if ([...districtSelect.options].some(o => o.value === prev)) {
    districtSelect.value = prev;
  }
}

// -----------------------------------------------------------------
// FILTER / REGION / FETCH (unchanged logic)
// -----------------------------------------------------------------
function filterDistrictsByText(text) {
  const t = (text || "").toLowerCase().trim();
  if (!t) {
    populateDistricts();
    return;
  }
  const filtered = districts.filter(d => d.toLowerCase().includes(t));
  populateDistricts(filtered);
}

function applyRegionFilter(region) {
  if (!region || region === "All") {
    populateDistricts(districts);
    return;
  }
  const valid = regions[region] || [];
  populateDistricts(valid);
}

async function fetchLiveData(crop, district = "") {
  try {
    let url = `${API_URL}?api-key=${API_KEY}&format=json&filters[state]=Karnataka&filters[commodity]=${encodeURIComponent(crop)}`;
    if (district) url += `&filters[district]=${encodeURIComponent(district)}`;
    url += "&limit=500";

    const res = await fetch(url);
    const json = await res.json();

    if (!json.records || json.records.length === 0) {
      return getSampleData(crop, district);
    }

    return json.records.map(r => ({
      arrival_date: r.arrival_date || r.trade_date || (r.date ? r.date.split("T")[0] : new Date().toISOString().split("T")[0]),
      modal_price: r.modal_price || r.min_price || r.price || 0,
      district: r.district || r.mandal || "Unknown"
    }));
  } catch (e) {
    console.error("fetch error:", e);
    return getSampleData(crop, district);
  }
}

function getSampleData(crop, district) {
  const today = new Date();
  let arr = [];

  if (district) {
    for (let i = 0; i < 10; i++) {
      let dt = new Date(today);
      dt.setDate(dt.getDate() - i);
      arr.push({
        arrival_date: dt.toISOString().split("T")[0],
        modal_price: 1200 + Math.round(Math.random() * 800),
        district
      });
    }
    return arr;
  }

  districts.forEach((d, idx) => {
    for (let i = 0; i < 10; i++) {
      let dt = new Date(today);
      dt.setDate(dt.getDate() - i);
      arr.push({
        arrival_date: dt.toISOString().split("T")[0],
        modal_price: 1000 + idx * 20 + Math.round(Math.random() * 400),
        district: d
      });
    }
  });
  return arr;
}

// -----------------------------------------------------------------
// CHARTS, CSV, CALC (unchanged, but used DOM safely)
// -----------------------------------------------------------------
async function updatePriceChart(crop, district = "") {
  if (!priceChartCtx) return;
  const data = await fetchLiveData(crop, district);

  const group = {};
  data.forEach(d => {
    if (!group[d.arrival_date]) group[d.arrival_date] = [];
    group[d.arrival_date].push(+d.modal_price);
  });

  const labels = Object.keys(group).sort().slice(-20);
  const prices = labels.map(dt => {
    let arr = group[dt];
    return +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2);
  });

  if (priceChart) priceChart.destroy();

  priceChart = new Chart(priceChartCtx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: crop + " Price Trend",
        data: prices,
        borderColor: "#2e8b57",
        backgroundColor: "rgba(46,139,87,0.2)",
        tension: 0.25
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

async function updateMandiChart(crop) {
  if (!mandiChartCtx) return;
  const data = await fetchLiveData(crop);
  const latestDate = [...new Set(data.map(d => d.arrival_date))].sort().pop();

  const avg = districts.map(dist => {
    let rows = data.filter(d => d.district === dist && d.arrival_date === latestDate);
    if (rows.length === 0) return 0;
    return +(
      rows.reduce((a, b) => a + (+b.modal_price), 0) / rows.length
    ).toFixed(2);
  });

  if (mandiChart) mandiChart.destroy();

  mandiChart = new Chart(mandiChartCtx, {
    type: "bar",
    data: {
      labels: districts,
      datasets: [{
        label: crop + " Prices (" + (latestDate || "Latest") + ")",
        data: avg,
        backgroundColor: "rgba(46,139,87,0.8)"
      }]
    },
    options: { responsive: true, maintainAspectRatio: false }
  });
}

async function downloadCSV() {
  const crop = cropSelect ? cropSelect.value : crops[0].key;
  const district = districtSelect ? districtSelect.value : "";
  const data = await fetchLiveData(crop, district);

  let csv = "Date,District,Price\n";
  data.forEach(d => {
    csv += `${d.arrival_date},${d.district},${d.modal_price}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${crop}_${district || "All"}_prices.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function calculateRevenue() {
  const qtyElem = document.getElementById("quantity");
  const qty = qtyElem ? +qtyElem.value : 0;
  if (!qty || qty <= 0) {
    if (calcResult) calcResult.textContent = currentLang === "kn" ? "ದಯವಿಟ್ಟು ಮಾನ್ಯ ಪ್ರಮಾಣ ನಮೂದಿಸಿ." : (currentLang === "hi" ? "कृपया मान्य मात्रा दर्ज करें।" : "Please enter valid quantity.");
    return;
  }

  const crop = calcCrop ? calcCrop.value : crops[0].key;
  const data = await fetchLiveData(crop);
  const prices = data.map(d => +d.modal_price);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const revenue = (qty / 100) * avg;

  if (calcResult) calcResult.textContent =
    (currentLang === "kn" ? "💰 ನಿರೀಕ್ಷಿತ ಆದಾಯ: " : (currentLang === "hi" ? "💰 अनुमानित राजस्व: " : "💰 Expected revenue: ")) +
    `${revenue.toFixed(2)} (avg ₹${avg.toFixed(2)}/quintal)`;
}

// -----------------------------------------------------------------
// WIRE EVENTS
// -----------------------------------------------------------------
function wireEvents() {
  if (cropSelect) {
    cropSelect.addEventListener("change", () => {
      const c = crops.find(x => x.key === cropSelect.value);
      if (cropPreview) cropPreview.textContent = c.emoji + " " + c.key;
      updatePriceChart(c.key, districtSelect ? districtSelect.value : "");
    });
  }

  if (mandiCropSelect) {
    mandiCropSelect.addEventListener("change", () => {
      const c = crops.find(x => x.key === mandiCropSelect.value);
      if (mandiCropPreview) mandiCropPreview.textContent = c.emoji + " " + c.key;
      updateMandiChart(c.key);
    });
  }

  if (districtSearch) districtSearch.addEventListener("input", e => filterDistrictsByText(e.target.value));
  if (regionSelect) regionSelect.addEventListener("change", e => applyRegionFilter(e.target.value));
  if (districtSelect) districtSelect.addEventListener("change", () => updatePriceChart(cropSelect.value, districtSelect.value));

  if (downloadBtn) downloadBtn.addEventListener("click", downloadCSV);
  if (calcBtn) calcBtn.addEventListener("click", calculateRevenue);
}

// -----------------------------------------------------------------
// TOMORROW PREDICTION + ALERTS (unchanged core but uses tpl + currentLang)
// -----------------------------------------------------------------
async function predictTomorrowPrices() {
  const crop = (predictCropSelect && predictCropSelect.value) ? predictCropSelect.value : crops[0].key;
  const data = await fetchLiveData(crop, "");
  const districtMap = {};
  data.forEach(r => {
    const d = r.district || "Unknown";
    if (!districtMap[d]) districtMap[d] = [];
    districtMap[d].push({ date: r.arrival_date, price: +r.modal_price });
  });

  let predictionText = (currentLang === "kn") ? `✨ ನಾಳೆ ಬೆಲೆ ಊಹೆ ${crop}\n\n` : (currentLang === "hi" ? `✨ कल का पूर्वानुमान ${crop}\n\n` : `✨ Tomorrow Price Prediction for ${crop}\n\n`);
  let bestDistrict = "";
  let bestPrice = 0;
  const sellDistricts = [], waitDistricts = [], stableDistricts = [];

  for (const dist of districts) {
    const rows = (districtMap[dist] || []).slice().sort((a,b) => a.date.localeCompare(b.date));
    if (rows.length < 3) continue;

    const diffs = [];
    for (let i = 1; i < rows.length; i++) diffs.push(rows[i].price - rows[i-1].price);
    const recent = diffs.slice(-7);
    const avgChange = recent.reduce((a,b)=>a+b,0) / Math.max(1, recent.length);

    const todayPrice = rows[rows.length - 1].price || 0;
    const tomorrowPrice = todayPrice + avgChange;

    if (tomorrowPrice > bestPrice) { bestPrice = tomorrowPrice; bestDistrict = dist; }

    if (avgChange > 50) sellDistricts.push(dist);
    else if (avgChange < -30) waitDistricts.push(dist);
    else stableDistricts.push(dist);

    const trend = avgChange > 0 ? (currentLang === "kn" ? "⬆ ಏರಿಕೆಯು" : (currentLang === "hi" ? "⬆ बढ़ रहा" : "⬆ Increasing")) : (currentLang === "kn" ? "⬇ ಇಳಿಕೆ" : (currentLang === "hi" ? "⬇ घट रहा" : "⬇ Decreasing"));
    const advice = avgChange > 0 ? (currentLang === "kn" ? "ಮಾರಲು ಉತ್ತಮ" : (currentLang === "hi" ? "बेचने का अच्छा समय" : "Good time to SELL")) : (currentLang === "kn" ? "ಕಾಯಿರಿ" : (currentLang === "hi" ? "इंतजार करें" : "Better to WAIT"));

    predictionText += `📍 ${dist}\n• ${currentLang === "kn" ? "ಇಂದಿನ ಬೆಲೆ" : (currentLang==="hi" ? "आज की कीमत" : "Today Price") }: ₹${todayPrice.toFixed(2)}\n` +
                      `• ${currentLang === "kn" ? "ನಾಳೆಯ ಊಹಿಸಿದ ಬೆಲೆ" : (currentLang==="hi" ? "कल अनुमानित कीमत" : "Predicted Tomorrow")}: ₹${tomorrowPrice.toFixed(2)}\n` +
                      `• Trend: ${trend}\n• ${advice}\n\n`;
  }

  predictionText += `----------------------------------\n`;
  predictionText += (TRAN.predictHeading ? (TRAN.predictHeading[currentLang] || TRAN.predictHeading.en) : "Best District") + ` ${bestDistrict}\n`;
  predictionText += `${currentLang === "kn" ? "ಅಂದಾಜು ಬೆಲೆ" : (currentLang === "hi" ? "अनुमानित कीमत" : "Predicted Price")}: ₹${bestPrice.toFixed(2)}\n`;

  if (predictionResult) predictionResult.textContent = predictionText;

  // TOP POPUP (multilingual)
  if (topPopup) {
    if (sellDistricts.length > 0) {
      topPopup.className = "top-popup popup-sell";
      topPopup.textContent = tpl(T.popupSell, { crop, best: bestDistrict, price: bestPrice.toFixed(2) }, currentLang);
    } else if (waitDistricts.length > 0) {
      topPopup.className = "top-popup popup-wait";
      topPopup.textContent = tpl(T.popupWait, { crop }, currentLang);
    } else {
      topPopup.className = "top-popup popup-stable";
      topPopup.textContent = tpl(T.popupStable, { crop }, currentLang);
    }
    topPopup.style.top = "0";
    setTimeout(() => { topPopup.style.top = "-80px"; }, 5000);
  }

  // SMS alert (multilingual)
  if (smsBox) {
    if (sellDistricts.length > 0) {
      smsBox.className = "sms-alert sms-sell";
      smsBox.textContent = tpl(T.smsSell, { crop, best: bestDistrict, price: bestPrice.toFixed(2) }, currentLang);
    } else if (waitDistricts.length > 0) {
      smsBox.className = "sms-alert sms-wait";
      smsBox.textContent = tpl(T.smsWait, { dist: waitDistricts[0] || "" }, currentLang);
    } else {
      smsBox.className = "sms-alert sms-stable";
      smsBox.textContent = tpl(T.smsStable, {}, currentLang);
    }
    smsBox.style.display = "block";
  }
}

if (predictBtn) predictBtn.addEventListener("click", predictTomorrowPrices);

// -----------------------------------------------------------------
// SET LANGUAGE: update every translatable element on the page
// -----------------------------------------------------------------
function setLanguage(lang) {
  currentLang = lang || "en";
  // header
  const titleMain = document.getElementById("titleMain");
  const titleSub = document.getElementById("titleSub");
  if (titleMain) titleMain.textContent = TRAN.titleMain[currentLang] || TRAN.titleMain.en;
  if (titleSub) titleSub.textContent = TRAN.titleSub[currentLang] || TRAN.titleSub.en;

  // trend section
  const trendHeading = document.getElementById("trendHeading");
  if (trendHeading) trendHeading.textContent = TRAN.trendHeading[currentLang] || TRAN.trendHeading.en;

  const labelSelectCrop = document.getElementById("labelSelectCrop");
  if (labelSelectCrop) labelSelectCrop.textContent = TRAN.labelSelectCrop[currentLang] || TRAN.labelSelectCrop.en;

  const labelRegion = document.getElementById("labelRegion");
  if (labelRegion) labelRegion.textContent = TRAN.labelRegion[currentLang] || TRAN.labelRegion.en;

  const labelDistrictSearch = document.getElementById("labelDistrictSearch");
  if (labelDistrictSearch) labelDistrictSearch.textContent = TRAN.labelDistrictSearch[currentLang] || TRAN.labelDistrictSearch.en;

  // download button
  if (downloadBtn) downloadBtn.textContent = TRAN.downloadBtn[currentLang] || TRAN.downloadBtn.en;

  // district comparison
  const districtCompareHeading = document.getElementById("districtCompareHeading");
  if (districtCompareHeading) districtCompareHeading.textContent = TRAN.districtCompareHeading ? (TRAN.districtCompareHeading[currentLang] || TRAN.districtCompareHeading.en) : (TRAN.districtCompareHeading || (TRAN.districtCompareHeading && TRAN.districtCompareHeading.en));

  // compare crop label
  const labelCompareCrop = document.getElementById("labelCompareCrop");
  if (labelCompareCrop) labelCompareCrop.textContent = TRAN.labelCompareCrop[currentLang] || TRAN.labelCompareCrop.en;

  const districtCountText = document.getElementById("districtCountText");
  if (districtCountText) districtCountText.textContent = TRAN.districtCountText[currentLang] || TRAN.districtCountText.en;

  // profit calculator
  const profitHeading = document.getElementById("profitHeading");
  if (profitHeading) profitHeading.textContent = TRAN.profitHeading[currentLang] || TRAN.profitHeading.en;

  const labelCalcCrop = document.getElementById("labelCalcCrop");
  if (labelCalcCrop) labelCalcCrop.textContent = TRAN.labelCalcCrop[currentLang] || TRAN.labelCalcCrop.en;

  const labelQuantity = document.getElementById("labelQuantity");
  if (labelQuantity) labelQuantity.textContent = TRAN.labelQuantity[currentLang] || TRAN.labelQuantity.en;

  const calcBtnEl = document.getElementById("calcBtn");
  if (calcBtnEl) calcBtnEl.textContent = TRAN.calcBtn[currentLang] || TRAN.calcBtn.en;

  // prediction section
  const predictHeading = document.getElementById("predictHeading");
  if (predictHeading) predictHeading.textContent = TRAN.predictHeading[currentLang] || TRAN.predictHeading.en;

  const labelPredictCrop = document.getElementById("labelPredictCrop");
  if (labelPredictCrop) labelPredictCrop.textContent = TRAN.labelPredictCrop[currentLang] || TRAN.labelPredictCrop.en;

  const predictBtnEl = document.getElementById("predictBtn");
  if (predictBtnEl) predictBtnEl.textContent = TRAN.predictBtn[currentLang] || TRAN.predictBtn.en;

  // footer
  const footerText = document.getElementById("footerText");
  if (footerText) footerText.textContent = TRAN.footerText[currentLang] || TRAN.footerText.en;

  // region option labels
  const regionAllOpt = document.getElementById("regionAll");
  if (regionAllOpt) regionAllOpt.textContent = TRAN.regionAll[currentLang] || TRAN.regionAll.en;
  const regionSouthOpt = document.getElementById("regionSouth");
  if (regionSouthOpt) regionSouthOpt.textContent = TRAN.regionSouth[currentLang] || TRAN.regionSouth.en;
  const regionNorthOpt = document.getElementById("regionNorth");
  if (regionNorthOpt) regionNorthOpt.textContent = TRAN.regionNorth[currentLang] || TRAN.regionNorth.en;
  const regionCoastalOpt = document.getElementById("regionCoastal");
  if (regionCoastalOpt) regionCoastalOpt.textContent = TRAN.regionCoastal[currentLang] || TRAN.regionCoastal.en;
  const regionMalnadOpt = document.getElementById("regionMalnad");
  if (regionMalnadOpt) regionMalnadOpt.textContent = TRAN.regionMalnad[currentLang] || TRAN.regionMalnad.en;

  // All Districts option
  const allDistrictsOption = document.getElementById("allDistrictsOption");
  if (allDistrictsOption) allDistrictsOption.textContent = TRAN.allDistrictsOption[currentLang] || TRAN.allDistrictsOption.en;

  // input placeholders
  const districtSearchInput = document.getElementById("districtSearch");
  if (districtSearchInput) {
    districtSearchInput.placeholder = currentLang === "kn" ? "ಜಿಲ್ಲೆ ಹುಡುಕಲು ಟೈಪ್ ಮಾಡಿ..." : (currentLang === "hi" ? "ज़िला खोजने के लिए टाइप करें..." : "Type to filter districts...");
  }

  const qtyInput = document.getElementById("quantity");
  if (qtyInput) qtyInput.placeholder = currentLang === "kn" ? "ಪ್ರಮಾಣ ನಮೂದಿಸಿ" : (currentLang === "hi" ? "मात्रा दर्ज करें" : "Enter quantity");

  // update any visible SMS/popup text translations (leave their content, but future actions will use currentLang)
  // update chart labels (optional) - we will update charts on next redraw
}

// when language select changes
if (langSelect) {
  langSelect.addEventListener("change", (e) => {
    setLanguage(e.target.value);
    // redraw charts to reapply any labels if needed
    const defaultCrop = cropSelect ? cropSelect.value : crops[0].key;
    updatePriceChart(defaultCrop, districtSelect ? districtSelect.value : "");
    updateMandiChart(defaultCrop);
  });
}

// -----------------------------------------------------------------
// INIT
// -----------------------------------------------------------------
function init() {
  populateCrops();
  populateDistricts();
  wireEvents();

  // set default language
  currentLang = (langSelect && langSelect.value) ? langSelect.value : "en";
  setLanguage(currentLang);

  // set defaults
  const DEFAULT_CROP = "Tomato";
  try {
    if (cropSelect) cropSelect.value = DEFAULT_CROP;
    if (mandiCropSelect) mandiCropSelect.value = DEFAULT_CROP;
    if (calcCrop) calcCrop.value = DEFAULT_CROP;
    if (predictCropSelect) predictCropSelect.value = DEFAULT_CROP;
  } catch (e) {}

  if (priceChartCtx) updatePriceChart(DEFAULT_CROP, "");
  if (mandiChartCtx) updateMandiChart(DEFAULT_CROP);
}

init();
