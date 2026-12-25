// =============================================================================
// Thư giãn — app.js (ES Module) chạy cùng index.html
// Firebase thu-gian-baba2 • Giữ nguyên collections và khóa localStorage của bản cũ
// =============================================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  runTransaction,
  getDoc,
  getDocs,
  limit,
  serverTimestamp,
  deleteField
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// =========================================================================
// 1. CẤU HÌNH FIREBASE DỰ ÁN thu-gian-baba2 & KHÓA QUYỀN CHỦ WEB
// =========================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCx9XvRKjf_D4RPnYdT1jWmyDmLl97RpPk",
  authDomain: "thu-gian-baba2.firebaseapp.com",
  projectId: "thu-gian-baba2",
  storageBucket: "thu-gian-baba2.firebasestorage.app",
  messagingSenderId: "48140340998",
  appId: "1:48140340998:web:4bb6fd099dd92eddd19887",
  measurementId: "G-HFTTD9J8WC"
};
const OWNER_EMAIL = "nguyenngocminhanhhh21@gmail.com";

let auth = null;
let db = null;
try {
  const firebaseApp = initializeApp(FIREBASE_CONFIG);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
} catch (err) {
  console.error("Firebase init error:", err);
}

// =========================================================================
// 2. CẤU HÌNH PHÔNG CHỮ TIẾNG VIỆT NẠP LƯỜI & CÁC HẰNG SỐ MẶC ĐỊNH
// =========================================================================
const READER_FONTS = {
  lora:         { label: "Lora (Mềm mại)",        css: '"Lora", Georgia, serif',         scale: 1.00, preloaded: true },
  merriweather: { label: "Merriweather (Rõ nét)", css: '"Merriweather", Georgia, serif', scale: 0.96, url: "https://fonts.googleapis.com/css2?family=Merriweather:ital,wght@0,400;0,700;1,400;1,700&display=swap" },
  notoserif:    { label: "Noto Serif (Sách in)",  css: '"Noto Serif", Georgia, serif',   scale: 1.00, url: "https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,400;0,700;1,400;1,700&display=swap" },
  literata:     { label: "Literata (E-book)",     css: '"Literata", Georgia, serif',     scale: 1.00, url: "https://fonts.googleapis.com/css2?family=Literata:ital,wght@0,400;0,700;1,400;1,700&display=swap" },
  garamond:     { label: "EB Garamond (Cổ điển)", css: '"EB Garamond", Georgia, serif',  scale: 1.09, url: "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400&display=swap" },
  bevietnam:    { label: "Be Vietnam Pro",        css: '"Be Vietnam Pro", sans-serif',   scale: 0.97, preloaded: true },
  lexend:       { label: "Lexend (Đọc nhanh)",    css: '"Lexend", sans-serif',           scale: 0.96, url: "https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap" }
};

const BUILTIN_TRACKS = [
  { id: "christmas", title: "Đêm Giáng Sinh", subtitle: "Chuông đêm Noel ấm áp", type: "synth" },
  { id: "spring",    title: "Mưa Xuân",       subtitle: "Piano cánh hoa anh đào", type: "synth" },
  { id: "summer",    title: "Gió Biển Hạ",    subtitle: "Hòa âm nắng biển dịu êm", type: "synth" },
  { id: "autumn",    title: "Đêm Thu",        subtitle: "Lofi lá thu vàng êm ả", type: "synth" }
];

const DEFAULT_SITE_CONFIG = {
  musicEnabled: true,
  autoPlayChristmas: true,
  autoPlayAllYear: false,
  selectedTrack: "spring",
  customMp3Url: "",
  volume: 0.45,
  siteTagline: "Một góc nguyệt san nhỏ giữa những áng mây trôi — nơi lưu giữ tiểu thuyết dài kỳ, đọc gộp trọn bộ và kệ sách Ebook PDF/EPUB 3 cho những phút giây muốn nghỉ ngơi.",
  ownerName: "Minh Anh",
  announcement: {
    enabled: false,
    type: "event",
    badge: "Thông báo",
    text: "",
    linkText: "",
    linkTarget: "",
    dismissible: true,
    versionId: "ann_init"
  }
};

const AVATAR_EMOJIS = ["☁️", "🌸", "🌙", "📖", "❄️", "🐱", "🎀", "🌊", "🦋", "🍵"];

const SAMPLE_SERIES = [
  {
    id: "sample-ser-1",
    isSample: true,
    title: "Gió Tháng Mười Một",
    author: "Minh Anh",
    summary: "Bộ tiểu thuyết dài kỳ xoay quanh tiệm bánh Mây Hồng cuối phố biển và những lá thư kẹp trong tờ nguyệt san cũ.",
    tags: ["#chữa-lành", "#ngôn-tình", "#nguyệt-san"],
    status: "ongoing",
    coverData: "",
    ratingSum: 49,
    ratingCount: 10,
    createdAt: 1763600000000,
    updatedAt: 1763690000000
  }
];

const SAMPLE_STORIES = [
  {
    id: "sample-st-1",
    isSample: true,
    seriesId: "sample-ser-1",
    series: "Gió Tháng Mười Một",
    chapterOrder: 1,
    issue: "Nguyệt san Số 01",
    title: "Chương 1: Chiếc chuông gió và mùi bơ nướng",
    summary: "Buổi chiều phố biển chuyển sắc xanh hồng và vị khách áo sơ mi xanh để lại phong thư nhỏ cạnh tách trà hoa cúc.",
    tags: ["#chữa-lành", "#ngôn-tình", "#nguyệt-san"],
    content: `Buổi chiều ở phố biển thường mở màn bằng một vệt xanh lam trong vắt vắt ngang qua mái ngói cũ, rồi chỉ nửa tiếng sau lại dịu dàng chuyển sang màu hồng phấn như ai vừa đánh rơi hộp màu nước lên nền trời. Chiếc chuông gió bằng vỏ sò trước tiệm bánh Mây Hồng khẽ rung lên khi làn gió muối lùa qua khung cửa gỗ sơn trắng.

Nhi đặt khay bánh brioche vừa ra lò lên giá sắt, hương bơ ấm quyện cùng vani lan khắp căn phòng nhỏ. Quán hôm nay vắng khách, chỉ có tiếng đĩa than khe khẽ ở góc quầy và một người khách ngồi yên cạnh cửa sổ từ lúc ba giờ chiều.

> Có những ngày mệt nhoài đến mức ta chỉ cần một góc bàn nhìn thấy mây trôi và một chiếc bánh còn ấm tay.

Trước khi rời đi, người khách mặc sơ mi xanh nhạt gấp gọn tờ nguyệt san đặt trên bàn. Cạnh tách trà hoa cúc đã nguội là một phong thư màu xanh trời, bên ngoài viết nắn nót đúng một dòng: "Cảm ơn vì chiều nay trời rất dịu."`,
    authorNote: "Đây là kỳ mẫu số 1. Khi Chủ web tạo Bộ truyện hoặc đăng Kỳ mới trong Phòng Chủ Web, bài mẫu sẽ tự động nhường chỗ.",
    createdAt: 1763600000000,
    updatedAt: 1763600000000
  },
  {
    id: "sample-st-2",
    isSample: true,
    seriesId: "sample-ser-1",
    series: "Gió Tháng Mười Một",
    chapterOrder: 2,
    issue: "Nguyệt san Số 02",
    title: "Chương 2: Bản đồ những đám mây đi lạc",
    summary: "Một tuần sau cơn gió mùa, vị khách áo xanh quay lại tiệm bánh cùng cuốn sổ ký họa bầu trời chiều.",
    tags: ["#chữa-lành", "#ngôn-tình", "#nguyệt-san"],
    content: `Đúng một tuần sau, khi gió mùa nhẹ ghé qua thị trấn, vị khách áo xanh quay lại tiệm vào đúng giờ bánh chín. Lần này anh mang theo cuốn sổ ký họa bìa vải đã sờn góc và gọi đúng món trà hoa cúc cũ.

Khi Nhi mang bánh ra, cô thoáng thấy trên trang giấy mở dở là bức vẽ màu nước ghi lại khung cửa sổ của chính tiệm Mây Hồng, với những áng mây mờ ảo trôi vắt ngang phía sau mái nhà.

> Người ta hay nhìn xuống đường để khỏi vấp ngã, nên đôi khi quên mất bầu trời trên đầu đang kể chuyện.

Từ buổi chiều hôm ấy, tiệm bánh nhỏ có thêm một thói quen thật đẹp: mỗi tối trước khi đóng cửa, Nhi ghi lại hình dáng đám mây dịu nhất trong ngày, còn anh vẽ tặng một bức ký họa nhỏ kẹp vào trang kế tiếp.`,
    authorNote: "Hãy bấm nút '📖 Gộp đọc trọn bộ' ngoài trang chủ để thử chế độ gộp cả 2 kỳ kèm mục lục và xuất gộp PDF/EPUB 3 nhé!",
    createdAt: 1763690000000,
    updatedAt: 1763690000000
  }
];

function buildFirestoreRulesSnippet() {
  return `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
function isOwner() {
  return request.auth != null
    && request.auth.token.firebase.sign_in_provider != 'anonymous'
    && request.auth.token.email == "${OWNER_EMAIL}";
}

function isValidSeriesRatingUpdate(seriesId) {
  let uid = request.auth.uid;
  let votePath = /databases/$(database)/documents/series/$(seriesId)/ratings/$(uid);
  let changedKeys = request.resource.data.diff(resource.data).affectedKeys();
  let oldSum = resource.data.get('ratingSum', 0);
  let oldCount = resource.data.get('ratingCount', 0);
  let newSum = request.resource.data.ratingSum;
  let newCount = request.resource.data.ratingCount;

  return changedKeys.hasOnly(['ratingSum', 'ratingCount'])
    && newSum is int && newCount is int
    && newCount >= 0 && newSum >= newCount && newSum <= newCount * 5
    && existsAfter(votePath)
    && getAfter(votePath).data.score is int
    && getAfter(votePath).data.score >= 1
    && getAfter(votePath).data.score <= 5
    && (
      (!exists(votePath)
        && newCount == oldCount + 1
        && newSum == oldSum + getAfter(votePath).data.score)
      ||
      (exists(votePath)
        && newCount == oldCount
        && newSum == oldSum - get(votePath).data.score + getAfter(votePath).data.score)
    );
}

match /series/{seriesId} {
  allow read: if true;
  allow create, delete: if isOwner();
  allow update: if isOwner()
    || (request.auth != null && isValidSeriesRatingUpdate(seriesId));

  match /ratings/{voterId} {
    allow read: if true;
    allow create, update: if request.auth != null
      && request.auth.uid == voterId
      && request.resource.data.keys().hasOnly(['score', 'updatedAt'])
      && request.resource.data.score is int
      && request.resource.data.score >= 1
      && request.resource.data.score <= 5
      && request.resource.data.updatedAt is int;
    allow delete: if isOwner();
  }
}

match /stories/{docId} {
  allow read: if true;
  allow write: if isOwner();
}

match /settings/{docId} {
  allow read: if true;
  allow write: if isOwner();
}

match /mailbox/{docId} {
  allow read: if true;
  allow create: if request.resource.data.keys().hasOnly([
        'senderName', 'topic', 'message', 'createdAt', 'reply', 'repliedAt'
      ])
    && request.resource.data.senderName is string
    && request.resource.data.senderName.size() <= 80
    && request.resource.data.message is string
    && request.resource.data.message.size() >= 1
    && request.resource.data.message.size() <= 2000
    && request.resource.data.reply == ""
    && request.resource.data.repliedAt == null;
  allow update, delete: if isOwner();
}

function isSignedInReader() {
  return request.auth != null
    && request.auth.token.firebase.sign_in_provider != 'anonymous';
}

match /readerProfiles/{userId} {
  allow read, write: if isSignedInReader() && request.auth.uid == userId;
}

match /chapterEngagement/{chapterKey} {
  allow read: if true;
  allow create: if isSignedInReader()
    && request.resource.data.keys().hasOnly(['byUser'])
    && request.resource.data.byUser.keys().hasOnly([request.auth.uid]);
  allow update: if isSignedInReader()
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['byUser'])
    && request.resource.data.byUser.diff(resource.data.get('byUser', {})).affectedKeys().hasOnly([request.auth.uid]);
  allow delete: if isOwner();

  match /comments/{commentId} {
    allow read: if true;
    allow create: if isSignedInReader()
      && request.resource.data.keys().hasOnly(['uid', 'authorName', 'authorPhoto', 'isAuthor', 'text', 'createdAt'])
      && request.resource.data.uid == request.auth.uid
      && request.resource.data.text is string
      && request.resource.data.text.size() >= 1
      && request.resource.data.text.size() <= 500
      && request.resource.data.isAuthor == isOwner()
      && request.resource.data.createdAt == request.time;
    allow delete: if isOwner()
      || (isSignedInReader() && resource.data.uid == request.auth.uid);
  }
}
  }
}`;
}

// =========================================================================
// 3. TIỆN ÍCH CHUẨN HÓA TIẾNG VIỆT, ESCAPE XML/HTML & NẠP LƯỜI THƯ VIỆN
// =========================================================================
function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveLS(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
}

function esc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Lọc ký tự điều khiển XML 1.0 bất hợp lệ (tránh lỗi Apple Books / Kindle khi dán từ Word)
function escXml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Chuỗi JS nằm trong thuộc tính onclick="...": escape cho JS trước, rồi cho HTML
function escJs(str) {
  return esc(String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/\r?\n/g, " "));
}

// Chuẩn hóa tiếng Việt không dấu (xử lý đầy đủ NFD + chữ đ/Đ)
function normalizeVN(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

function slugify(str) {
  return normalizeVN(str || "thu-gian")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "thu-gian";
}

function countWords(text) {
  return (text || "").trim().split(/\s+/).filter(Boolean).length;
}

function formatDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function formatDateShortVN(ts) {
  if (!ts) return "";
  const d = typeof ts === "number" ? new Date(ts) : (ts.toDate ? ts.toDate() : new Date(ts));
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

function formatDateTimeVN(ts) {
  if (!ts) return "";
  const d = typeof ts === "number" ? new Date(ts) : (ts.toDate ? ts.toDate() : new Date(ts));
  if (Number.isNaN(d.getTime())) return "";
  return `${formatDateShortVN(d)} • ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function parseStoryBlocks(content) {
  const lines = (content || "").split(/\r?\n/);
  const blocks = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) blocks.push({ type: "h2", text: line.replace(/^##\s+/, "").trim() });
    else if (line.startsWith("> ")) blocks.push({ type: "quote", text: line.replace(/^>\s+/, "").trim() });
    else blocks.push({ type: "p", text: line });
  }
  return blocks;
}

// Nạp lười thẻ <script> ngoài với đường dẫn dự phòng
const loadedScripts = new Map();
function loadScriptOnce(primaryUrl, fallbackUrl = "") {
  if (loadedScripts.has(primaryUrl)) return loadedScripts.get(primaryUrl);
  const promise = new Promise((resolve, reject) => {
    const inject = (url, nextFallback) => {
      const s = document.createElement("script");
      s.src = url;
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => {
        s.remove();
        if (nextFallback) inject(nextFallback, "");
        else {
          loadedScripts.delete(primaryUrl);
          reject(new Error(`Không thể nạp thư viện: ${url}`));
        }
      };
      document.head.appendChild(s);
    };
    inject(primaryUrl, fallbackUrl);
  });
  loadedScripts.set(primaryUrl, promise);
  return promise;
}

async function ensurePdfMakeLoaded() {
  if (window.pdfMake && window.pdfMake.createPdf) return window.pdfMake;
  await loadScriptOnce(
    "https://cdn.jsdelivr.net/npm/pdfmake@0.3.14/build/pdfmake.min.js",
    "https://unpkg.com/pdfmake@0.3.14/build/pdfmake.min.js"
  );
  await loadScriptOnce(
    "https://cdn.jsdelivr.net/npm/pdfmake@0.3.14/build/vfs_fonts.js",
    "https://unpkg.com/pdfmake@0.3.14/build/vfs_fonts.js"
  );
  return window.pdfMake;
}

async function ensureJSZipLoaded() {
  if (window.JSZip) return window.JSZip;
  await loadScriptOnce(
    "https://cdn.jsdelivr.net/npm/jszip@3.10.2/dist/jszip.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.2/jszip.min.js"
  );
  return window.JSZip;
}

function ensureFontLoaded(fontKey) {
  const f = READER_FONTS[fontKey];
  if (!f || f.preloaded || !f.url) return;
  const linkId = `lazy-font-${fontKey}`;
  if (document.getElementById(linkId)) return;
  const link = document.createElement("link");
  link.id = linkId;
  link.rel = "stylesheet";
  link.href = f.url;
  document.head.appendChild(link);
}

// Nén ảnh bìa sách 2:3 (360×540 JPEG ≤ 64 KiB Base64), tương thích EXIF trên Safari iOS
async function compressBookCoverToJpeg(file, targetW = 360, targetH = 540, maxBase64Bytes = 65536) {
  let source = null;
  let objectUrl = "";
  try {
    if (typeof createImageBitmap === "function") {
      try {
        source = await createImageBitmap(file, { imageOrientation: "from-image" });
      } catch {
        source = await createImageBitmap(file);
      }
    }
    if (!source) {
      objectUrl = URL.createObjectURL(file);
      source = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = objectUrl;
      });
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#faf7f2";
    ctx.fillRect(0, 0, targetW, targetH);

    const srcW = source.width;
    const srcH = source.height;
    const targetRatio = targetW / targetH;
    const srcRatio = srcW / srcH;
    let sx = 0, sy = 0, sw = srcW, sh = srcH;
    if (srcRatio > targetRatio) {
      sw = srcH * targetRatio;
      sx = (srcW - sw) / 2;
    } else {
      sh = srcW / targetRatio;
      sy = (srcH - sh) / 2;
    }
    ctx.drawImage(source, sx, sy, sw, sh, 0, 0, targetW, targetH);

    let quality = 0.82;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > maxBase64Bytes && quality > 0.44) {
      quality = Math.max(0.42, quality - 0.08);
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    // Ảnh quá nhiều chi tiết: thu nhỏ dần (vẫn 2:3) cho đến khi đủ nhẹ
    let width = targetW;
    while (dataUrl.length > maxBase64Bytes && width > 160) {
      width = Math.round(width * 0.85);
      const small = document.createElement("canvas");
      small.width = width;
      small.height = Math.round(width * targetH / targetW);
      small.getContext("2d").drawImage(canvas, 0, 0, small.width, small.height);
      dataUrl = small.toDataURL("image/jpeg", quality);
    }
    return dataUrl;
  } finally {
    if (source && typeof source.close === "function") source.close();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

// Chuyển ảnh bìa sang JPEG Data URL hợp lệ cho PDF/EPUB (tự bắt lỗi CORS nếu ảnh ngoài chặn)
async function resolveCoverAsJpegDataUrl(coverData) {
  if (!coverData || typeof coverData !== "string") return null;
  const trimmed = coverData.trim();
  // EPUB khai báo bìa là JPEG, nên PNG/WebP cũng được vẽ lại thành JPEG
  if (/^data:image\/(jpeg|jpg);base64,/i.test(trimmed)) return trimmed;
  if (!/^(data:image\/|\.\/|\/|https?:\/\/)/i.test(trimmed)) return null;

  return new Promise((resolve) => {
    const img = new Image();
    if (!trimmed.startsWith("data:")) img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 3200);
    img.onload = () => {
      clearTimeout(timer);
      try {
        const c = document.createElement("canvas");
        c.width = 360;
        c.height = 540;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#faf7f2";
        ctx.fillRect(0, 0, 360, 540);
        ctx.drawImage(img, 0, 0, 360, 540);
        resolve(c.toDataURL("image/jpeg", 0.8));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = trimmed;
  });
}

// =========================================================================
// 4. TRẠNG THÁI ỨNG DỤNG
// =========================================================================
function generateInitialActivity() {
  const map = {};
  const today = new Date();
  for (let i = 0; i < 36; i++) {
    if (Math.random() > 0.56) {
      const d = new Date(today);
      d.setDate(today.getDate() - Math.floor(Math.random() * 110));
      const k = formatDateKey(d);
      map[k] = (map[k] || 0) + Math.ceil(Math.random() * 2);
    }
  }
  return map;
}

const LINE_HEIGHTS = [1.65, 1.9, 2.15];
// Tên theme của bản cũ -> theme mới
const LEGACY_THEME_MAP = { pastel: "sweet", warm: "cream", "dark-soft": "fairy", "dark-neon": "fairy" };

const state = {
  theme: localStorage.getItem("tg_theme") || "sweet",
  tab: "stories",
  ownerSubTab: "series",
  ownerMailFilter: "all",
  seasonOverride: localStorage.getItem("tg_season") || "auto",
  searchQuery: "",
  activeTag: "#tất-cả",
  ebookTag: "#tất-cả",
  ebookSearch: "",

  fontSize: parseInt(localStorage.getItem("tg_fs") || "18", 10),
  readerFont: localStorage.getItem("tg_reader_font") || "lora",
  lineHeight: parseFloat(localStorage.getItem("tg_reader_lh") || "1.9"),

  firestoreSeries: [],
  firestoreStories: [],
  seriesLoaded: false,
  storiesLoaded: false,
  mailbox: [],
  siteConfig: JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG)),
  fbStatus: "connecting",

  ownerUser: null,
  anonUid: null,
  ownerLoginError: "",
  showRulesHelper: false,
  editingSeriesId: null,
  editingStoryId: null,
  draftCoverData: "",
  draftCoverInfo: "",

  dismissedAnnVersion: localStorage.getItem("tg_dismissed_ann") || "",

  profile: loadLS("tg_reader_profile", {
    displayName: "Độc giả Thư giãn",
    nickname: "may_xanh",
    avatarEmoji: "☁️",
    avatarUrl: "",
    bio: "Thích đọc tiểu thuyết nhẹ nhàng giữa chiều mây trôi và uống một ly trà ấm.",
    bookmarks: [],
    userRatings: {},
    lastRead: null,
    downloadsCount: 0,
    activity: generateInitialActivity()
  }),

  reader: {
    open: false,
    mode: "story",
    id: null,
    chapters: [],
    tocOpen: false
  },

  musicDrawerOpen: false,
  xmasHidden: false,
  exportingBusy: false,
  pendingDeleteKey: null,
  pendingDeleteTimer: null,
  reducedMotion: Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches),
  effectsEnabled: true,
  seriesFromServer: false,
  storiesFromServer: false,
  ownerSecretUnlocked: false,
  toolbarHidden: false,
  mailSending: false
};

{
  const savedFx = localStorage.getItem("thugian_effects_enabled");
  state.effectsEnabled = savedFx !== null ? savedFx === "true" : !state.reducedMotion;
}
state.theme = LEGACY_THEME_MAP[state.theme] || state.theme;

if (!state.profile.userRatings) state.profile.userRatings = {};
if (!state.profile.bookmarks) state.profile.bookmarks = [];

function isOwnerAuthenticated() {
  return Boolean(
    state.ownerUser &&
    !state.ownerUser.isAnonymous &&
    state.ownerUser.email &&
    state.ownerUser.email.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );
}

function getVisibleStories() {
  if (state.firestoreStories.length > 0 || state.firestoreSeries.length > 0) {
    return state.firestoreStories;
  }
  return SAMPLE_STORIES;
}

function sortChaptersAsc(list) {
  return [...list].sort((a, b) => {
    const oa = Number.isFinite(Number(a.chapterOrder)) ? Number(a.chapterOrder) : 999999;
    const ob = Number.isFinite(Number(b.chapterOrder)) ? Number(b.chapterOrder) : 999999;
    if (oa !== ob) return oa - ob;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });
}

function getChaptersForSeries(ser) {
  const stories = getVisibleStories();
  const matched = stories.filter((st) => {
    if (ser.isVirtual) return !st.seriesId && normalizeVN(st.series) === normalizeVN(ser.title);
    if (st.seriesId && st.seriesId === ser.id) return true;
    if (!st.seriesId && st.series && normalizeVN(st.series) === normalizeVN(ser.title)) return true;
    return false;
  });
  return sortChaptersAsc(matched);
}

function getVisibleSeries() {
  const realSeries = state.firestoreSeries;
  const stories = getVisibleStories();

  if (realSeries.length === 0 && state.firestoreStories.length === 0) {
    return SAMPLE_SERIES;
  }

  const result = [...realSeries];
  const existingTitles = new Set(realSeries.map((s) => normalizeVN(s.title)));
  const virtualMap = new Map();

  stories.forEach((st) => {
    if (st.seriesId && realSeries.some((s) => s.id === st.seriesId)) return;
    const sName = (st.series || "").trim();
    if (!sName) return;
    const norm = normalizeVN(sName);
    if (existingTitles.has(norm)) return;
    if (!virtualMap.has(norm)) {
      virtualMap.set(norm, {
        id: `virtual-${slugify(sName)}`,
        isVirtual: true,
        title: sName,
        author: state.siteConfig.ownerName || "Thư giãn",
        summary: st.summary || `Tổng hợp các kỳ đăng thuộc bộ "${sName}".`,
        tags: st.tags || ["#nguyệt-san"],
        status: "ongoing",
        coverData: "",
        ratingSum: 0,
        ratingCount: 0,
        createdAt: st.createdAt || Date.now(),
        updatedAt: st.updatedAt || st.createdAt || Date.now()
      });
    }
  });

  return [...result, ...Array.from(virtualMap.values())];
}

// =========================================================================
// 5. TOAST, HOẠT ĐỘNG & HIỂN THỊ BÌA SÁCH 2:3 + ĐÁNH GIÁ SAO
// =========================================================================
let toastTimer = null;
function showToast(msg, isError = false) {
  const el = document.getElementById("toast-el");
  const dot = document.getElementById("toast-dot");
  document.getElementById("toast-text").textContent = msg;
  dot.style.background = isError ? "#e11d48" : "";
  if (!isError) dot.style.backgroundImage = "var(--accent-gradient)";
  el.classList.remove("opacity-0", "pointer-events-none", "-translate-y-2");
  el.classList.add("opacity-100", "translate-y-0");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.add("opacity-0", "pointer-events-none", "-translate-y-2");
    el.classList.remove("opacity-100", "translate-y-0");
  }, isError ? 5200 : 3400);
}

function recordReadingActivity(points = 1) {
  if (!state.profile.activity) state.profile.activity = {};
  const key = formatDateKey();
  state.profile.activity[key] = (state.profile.activity[key] || 0) + points;
  saveLS("tg_reader_profile", state.profile);
}

function saveLastRead(mode, id, title, chapterLabel) {
  state.profile.lastRead = { mode, id, title, chapterLabel, updatedAt: Date.now() };
  saveLS("tg_reader_profile", state.profile);
}

function handleFirestoreWriteError(err, actionLabel) {
  console.error("Firestore error:", err);
  const code = err && err.code ? err.code : "";
  if (code === "permission-denied" || String(err && err.message).includes("permission")) {
    if (isOwnerAuthenticated()) state.showRulesHelper = true;
    showToast(`Bị từ chối quyền khi ${actionLabel}. Chủ web hãy kiểm tra đã bấm Publish bản Rules v2 trên Firestore chưa nhé!`, true);
    if (state.tab === "owner") renderApp();
  } else if (code === "auth/operation-not-allowed") {
    showToast("Chức năng đánh giá sao cần Chủ web bật công tắc 'Anonymous' trong Firebase Authentication → Sign-in method.", true);
  } else {
    showToast(`Lỗi khi ${actionLabel}: ${err.message || "Vui lòng thử lại."}`, true);
  }
}

function copyTextSafe(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
  } else {
    fallbackCopy(text, successMsg);
  }
}
function fallbackCopy(text, successMsg) {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(successMsg);
  } catch {
    showToast("Không thể sao chép tự động, vui lòng bôi đen sao chép thủ công.", true);
  }
}

const COVER_PALETTES = {
  sweet:   [["#D9669B", "#6FA8D6"], ["#C9577F", "#A97BC4"], ["#5B93C4", "#D97CA8"], ["#B8689A", "#7E9BD1"]],
  cream:   [["#3F7DAA", "#B98A3D"], ["#4E86A8", "#8F7A45"], ["#2F6E9E", "#6A9BB8"], ["#A66F2A", "#557F9E"]],
  barc:    [["#3A2F25", "#8A6B45"], ["#9A5B1C", "#C08A2E"], ["#5A4632", "#A8742C"], ["#2A2520", "#6E5A44"]],
  guofeng: [["#6B5C8E", "#4E7F86"], ["#7A6FA3", "#63969E"], ["#3C727A", "#8B7EB0"], ["#564A76", "#7FA0A8"]],
  fairy:   [["#3E5FA8", "#8E77C9"], ["#4A74B8", "#6C5BB0"], ["#2F4A87", "#5C9BC4"], ["#6D5CA8", "#4F86C6"]]
};

function getCoverGradientForTitle(title) {
  const palettes = COVER_PALETTES[state.theme] || COVER_PALETTES.sweet;
  let h = 0;
  for (let i = 0; i < (title || "").length; i++) h = (h * 31 + title.charCodeAt(i)) % 997;
  const p = palettes[Math.abs(h) % palettes.length];
  return `linear-gradient(145deg, ${p[0]}, ${p[1]})`;
}

function refreshCoverGradients() {
  document.querySelectorAll("[data-cover-title]").forEach((el) => {
    el.style.background = getCoverGradientForTitle(el.getAttribute("data-cover-title"));
  });
}

// Bìa sách 2:3 có lớp chữ dự phòng nằm sẵn bên dưới để ảnh URL lỗi vẫn hiện bìa đẹp
function renderBookCoverHTML(title, coverData, subtitle = "Thư giãn", badgeHtml = "", sizeClasses = "w-24 sm:w-28") {
  const hasCover = Boolean(coverData && coverData.trim());
  return `
    <div data-cover-title="${esc(title)}" class="${sizeClasses} book-cover-23 rounded-xl shrink-0 overflow-hidden relative shadow-md border th-border select-none" style="background: ${getCoverGradientForTitle(title)};">
      <div class="w-full h-full p-2.5 text-white flex flex-col justify-between relative">
        <div class="absolute inset-y-0 left-0 w-1.5 bg-black/15"></div>
        <span class="font-mono text-[8px] uppercase tracking-wider opacity-90 pl-1 truncate">${esc(subtitle)}</span>
        <span class="font-serif text-xs font-bold leading-snug line-clamp-4 pl-1 drop-shadow-sm">${esc(title)}</span>
        <span class="text-[9px] opacity-85 pl-1">☁️ Thư giãn</span>
      </div>
      ${hasCover ? `<img src="${esc(coverData.trim())}" alt="Bìa ${esc(title)}" loading="lazy" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()" />` : ""}
      ${badgeHtml}
    </div>`;
}

function renderStarRatingHTML(seriesObj, compact = false) {
  const count = Number(seriesObj.ratingCount || 0);
  const sum = Number(seriesObj.ratingSum || 0);
  const avg = count > 0 ? (sum / count).toFixed(1) : "—";
  const myScore = state.profile.userRatings[seriesObj.id] || 0;
  const canRate = !seriesObj.isSample && !seriesObj.isVirtual;

  const stars = [1, 2, 3, 4, 5].map((n) => {
    const filled = myScore ? n <= myScore : (count > 0 && n <= Math.round(sum / count));
    return `
      <button
        type="button"
        onclick="app.rateSeries('${escJs(seriesObj.id)}', ${n})"
        class="star-btn ${filled ? "th-star" : "th-text-muted opacity-45 hover:opacity-90"}"
        title="${canRate ? `Đánh giá ${n} sao` : "Chấm sao khả dụng trên bộ truyện đã lưu Firestore"}"
        aria-label="Đánh giá ${n} sao cho ${esc(seriesObj.title)}"
      >${filled ? "★" : "☆"}</button>`;
  }).join("");

  return `
    <div class="flex flex-wrap items-center gap-1.5 ${compact ? "text-xs" : "text-sm"}">
      <div class="inline-flex items-center -ml-1">${stars}</div>
      <span class="font-mono text-xs font-bold th-star">${avg}</span>
      <span class="text-[11px] th-text-muted">(${count} lượt${myScore ? ` • Bạn: ${myScore}★` : ""})</span>
    </div>`;
}

// =========================================================================
// 6. KẾT NỐI REAL-TIME FIRESTORE & AUTH (AN TOÀN CHO CẢ CHỦ WEB & ẨN DANH)
// =========================================================================
function updateFirebaseStatusUI() {
  const badge = document.getElementById("fb-live-badge");
  const footer = document.getElementById("footer-fb-status");
  if (state.fbStatus === "connected") {
    if (badge) badge.textContent = "Live";
    if (footer) footer.innerHTML = `<span class="text-emerald-500">●</span> Cloud Firestore: Trực tuyến`;
  } else if (state.fbStatus === "error") {
    if (badge) badge.textContent = "Cần Rules";
    if (footer) footer.innerHTML = `<span class="text-rose-500">●</span> Cần cập nhật Firestore Rules`;
  } else {
    if (footer) footer.innerHTML = `<span class="th-blue">●</span> Đang đồng bộ dữ liệu...`;
  }
}

function initRealtimeSubscriptions() {
  if (!auth || !db) {
    state.fbStatus = "error";
    state.seriesLoaded = true;
    state.storiesLoaded = true;
    updateFirebaseStatusUI();
    renderApp();
    return;
  }

  // Tách bạch phiên đăng nhập: KHÔNG đăng xuất người dùng ẩn danh!
  onAuthStateChanged(auth, async (user) => {
    if (user && user.isAnonymous) {
      state.anonUid = user.uid;
      state.ownerUser = null;
    } else if (user && user.email && user.email.toLowerCase() === OWNER_EMAIL.toLowerCase()) {
      state.ownerUser = user;
      state.anonUid = user.uid;
      state.ownerLoginError = "";
   } else {
      state.ownerUser = null;
      state.anonUid = user ? user.uid : null;
    }
    const isOwner = isOwnerAuthenticated();
    document.getElementById("owner-status-dot").classList.toggle("hidden", !isOwner);
    document.getElementById("mob-owner-dot").classList.toggle("hidden", !isOwner);
    updateOwnerVisibility();
    if (state.tab === "owner" || state.tab === "mailbox") renderApp();
  });

  // 1. Lắng nghe bộ truyện (series)
  onSnapshot(
    query(collection(db, "series"), orderBy("updatedAt", "desc")),
    (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, isSample: false, ...d.data() }));
      state.firestoreSeries = list;
      state.seriesLoaded = true;
      state.seriesFromServer = true;
      state.fbStatus = "connected";
      updateFirebaseStatusUI();
      renderApp();
      tryOpenDeepLink();
    },
    (err) => {
      console.warn("onSnapshot series:", err);
      state.seriesLoaded = true;
      if (err.code === "permission-denied") {
        state.fbStatus = "error";
        updateFirebaseStatusUI();
      }
      renderApp();
    }
  );

  // 2. Lắng nghe các kỳ đăng lẻ (stories) — chỉ dùng 1 trường orderBy (không cần Composite Index)
  onSnapshot(
    query(collection(db, "stories"), orderBy("createdAt", "desc")),
    (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, isSample: false, ...d.data() }));
      state.firestoreStories = list;
      state.storiesLoaded = true;
      state.fbStatus = "connected";
      updateFirebaseStatusUI();
      updateNavCounts();
      state.storiesFromServer = true;
      if (["stories", "ebooks", "owner", "profile"].includes(state.tab)) renderApp();
      tryOpenDeepLink();
    },
    (err) => {
      console.warn("onSnapshot stories:", err);
      state.storiesLoaded = true;
      state.fbStatus = "error";
      updateFirebaseStatusUI();
      renderApp();
    }
  );

  // 3. Lắng nghe hòm thư (mailbox)
  onSnapshot(
    query(collection(db, "mailbox"), orderBy("createdAt", "desc")),
    (snap) => {
      const list = [];
      snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
      state.mailbox = list;
      updateNavCounts();
      if (state.tab === "mailbox" || state.tab === "owner") renderApp();
    },
    (err) => console.warn("onSnapshot mailbox:", err)
  );

  // 4. Lắng nghe cấu hình chung + Thanh thông báo (settings/siteConfig)
  onSnapshot(
    doc(db, "settings", "siteConfig"),
    (snap) => {
      if (snap.exists()) {
        const raw = snap.data();
        state.siteConfig = {
          ...DEFAULT_SITE_CONFIG,
          ...raw,
          announcement: { ...DEFAULT_SITE_CONFIG.announcement, ...(raw.announcement || {}) }
        };
      } else {
        state.siteConfig = JSON.parse(JSON.stringify(DEFAULT_SITE_CONFIG));
      }
      renderAnnouncementBar();
      applySiteMusicConfig(false);
      if (state.tab === "stories" || state.tab === "owner") renderApp();
    },
    (err) => console.warn("onSnapshot settings:", err)
  );
}

// =========================================================================
// 7. THANH THÔNG BÁO TRANG CHỦ ĐỒNG BỘ THỜI GIAN THỰC
// =========================================================================
function renderAnnouncementBar() {
  const wrap = document.getElementById("announcement-bar-wrap");
  const ann = state.siteConfig.announcement || {};
  if (!ann.enabled || !ann.text || !ann.text.trim()) {
    wrap.classList.add("hidden");
    wrap.innerHTML = "";
    return;
  }
  if (ann.dismissible && state.dismissedAnnVersion && state.dismissedAnnVersion === ann.versionId) {
    wrap.classList.add("hidden");
    return;
  }

  const typeClass = ann.type === "warning" ? "ann-warning" : (ann.type === "info" ? "ann-info" : "ann-event");
  const icon = ann.type === "warning" ? "🔔" : (ann.type === "info" ? "☁️" : "✨");
  const badgeLabel = (ann.badge || "Thông báo").trim();
  const target = (ann.linkTarget || "").trim();
  const linkText = (ann.linkText || "Xem ngay →").trim();

  let linkHtml = "";
  if (target) {
    if (/^https?:\/\//i.test(target)) {
      linkHtml = `<a href="${esc(target)}" target="_blank" rel="noopener noreferrer" class="ann-accent font-semibold underline underline-offset-2 whitespace-nowrap shrink-0">${esc(linkText)}</a>`;
    } else if (target.startsWith("#")) {
      linkHtml = `<button type="button" onclick="app.handleInternalLink('${escJs(target)}')" class="ann-accent font-semibold underline underline-offset-2 whitespace-nowrap shrink-0">${esc(linkText)}</button>`;
    }
  }

  wrap.innerHTML = `
    <div class="ann-bar ${typeClass} rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-xs sm:text-sm shadow-sm">
      <div class="flex flex-wrap items-center gap-2 min-w-0">
        <span class="ann-badge px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0">${icon} ${esc(badgeLabel)}</span>
        <p class="leading-snug font-medium break-words">${esc(ann.text)}</p>
        ${linkHtml}
      </div>
      ${
        ann.dismissible !== false
          ? `<button type="button" onclick="app.dismissAnnouncement()" class="p-1.5 rounded-lg opacity-75 hover:opacity-100 shrink-0 text-xs" title="Ẩn tạm thông báo này" aria-label="Đóng thông báo">✕</button>`
          : ""
      }
    </div>`;
  wrap.classList.remove("hidden");
}

// =========================================================================
// 8. HỆ THỐNG 5 THEME ĐỘNG, 4 MÙA + GIÁNG SINH & CANVAS HẠT THEO THEME
// =========================================================================
const THEME_ORDER = ["sweet", "cream", "barc", "guofeng", "fairy"];
const THEME_INFO = {
  sweet:   { label: "Ngọt Ngào", icon: "🌸", meta: "#FDE3EB" },
  cream:   { label: "CreamUp",   icon: "🥛", meta: "#FEF8E6" },
  barc:    { label: "Tiệm Bơ",   icon: "🧈", meta: "#FFE787" },
  guofeng: { label: "Vân Mây",   icon: "☁️", meta: "#D8E6E8" },
  fairy:   { label: "Tiên Cảnh", icon: "❄️", meta: "#1B2442" }
};

function normalizeTheme(name) {
  const mapped = LEGACY_THEME_MAP[name] || name;
  return THEME_ORDER.includes(mapped) ? mapped : "sweet";
}

function setTheme(name, silent = false) {
  name = normalizeTheme(name);
  state.theme = name;
  document.documentElement.setAttribute("data-theme", name);
  const mc = document.getElementById("meta-theme-color");
  if (mc) mc.setAttribute("content", THEME_INFO[name].meta);
  const menuIcon = document.getElementById("theme-menu-icon");
  if (menuIcon) menuIcon.textContent = THEME_INFO[name].icon;
  try { localStorage.setItem("tg_theme", name); } catch {}

  document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
    const active = btn.getAttribute("data-theme-btn") === name;
    btn.classList.toggle("th-subtle-pink", active);
    btn.classList.toggle("font-bold", active);
    btn.classList.toggle("ring-2", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  refreshCoverGradients();
  initSeasonParticles();
  if (!silent) showToast(`Đã chuyển giao diện: ${THEME_INFO[name].label}`);
}

function detectRealSeason(date = new Date()) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (m === 12 && d >= 23 && d <= 25) return "christmas";
  if (m === 1 || m === 2 || (m === 3 && d <= 15)) return "spring";
  if ((m === 3 && d >= 16) || (m >= 4 && m <= 6)) return "summer";
  if (m >= 7 && m <= 9) return "autumn";
  return "winter";
}

function getActiveSeason() {
  return state.seasonOverride === "auto" ? detectRealSeason() : state.seasonOverride;
}

const SEASON_INFO = {
  spring:    { icon: "🌸", name: "Mùa Xuân",   badge: "Mùa Xuân • Hoa anh đào rơi" },
  summer:    { icon: "☀️", name: "Mùa Hạ",     badge: "Mùa Hạ • Nắng bờ biển" },
  autumn:    { icon: "🍁", name: "Mùa Thu",    badge: "Mùa Thu • Lá thu vàng rơi" },
  winter:    { icon: "❄️", name: "Mùa Đông",   badge: "Mùa Đông • Tuyết rơi nhẹ" },
  christmas: { icon: "🎄", name: "Giáng Sinh", badge: "Giáng Sinh • Tuyết & Cây thông" }
};

function updateChristmasTreeVisibility() {
  const tree = document.getElementById("christmas-tree-widget");
  if (!tree) return;
  const crowded = state.musicDrawerOpen && window.innerWidth < 640;
  const show = getActiveSeason() === "christmas" && !state.xmasHidden && !crowded;
  tree.classList.toggle("hidden", !show);
}

function applySeasonUI() {
  const active = getActiveSeason();
  const info = SEASON_INFO[active] || SEASON_INFO.winter;
  const now = new Date();
  const pill = document.getElementById("season-live-pill");
  if (pill) {
    const tag = state.seasonOverride === "auto" ? `${now.getDate()}/${now.getMonth() + 1}` : "Xem thử";
    pill.innerHTML = `<span>${info.icon}</span><span>${esc(info.name)} • ${tag}</span>`;
  }
  const sel = document.getElementById("season-selector");
  if (sel) sel.value = state.seasonOverride;
  updateChristmasTreeVisibility();
}

// Bảng màu hạt theo từng theme (hình dạng hạt vẫn đổi theo mùa)
const THEME_FX = {
  sweet: {
    petals: ["#FFB7D5", "#FFD6E8", "#F195BC", "#BFE3FB"], leaves: ["#F195BC", "#E8A06B", "#F2B0CD", "#8AC6F2"],
    snow: "#8FC3EE", bokeh: ["241, 149, 188", "138, 198, 242"], ambientKind: "bubble", ambient: ["241, 149, 188", "138, 198, 242"]
  },
  cream: {
    petals: ["#F2CE74", "#FFE3A3", "#ACD3EF", "#E8C16F"], leaves: ["#D69A3C", "#C27B45", "#E8C16F", "#7BB9E6"],
    snow: "#7BB9E6", bokeh: ["232, 193, 111", "255, 222, 150"], ambientKind: "glow", ambient: ["232, 193, 111", "255, 206, 120"]
  },
  barc: {
    petals: ["#F5C94C", "#FFE07A", "#E7A93B", "#C9822B"], leaves: ["#C9822B", "#A8611C", "#E7A93B", "#6E5A44"],
    snow: "#C99A45", bokeh: ["245, 201, 76", "255, 214, 110"], ambientKind: "glow", ambient: ["226, 165, 52", "245, 196, 82"]
  },
  guofeng: {
    petals: ["#B6AAC7", "#9DBEC3", "#D9D2E8", "#C4DEE0"], leaves: ["#8B7EB0", "#63969E", "#A99BC4", "#B5862A"],
    snow: "#7FA9AF", bokeh: ["157, 190, 195", "159, 155, 195"], ambientKind: "mist", ambient: ["99, 150, 158", "139, 126, 176"]
  },
  fairy: {
    petals: ["#E6C7FF", "#B8DAFF", "#FFFFFF", "#C7B3F2"], leaves: ["#FFE49E", "#C7B3F2", "#9DD5F5", "#DEC7FF"],
    snow: "#EAF4FF", bokeh: ["184, 218, 255", "230, 199, 255"], ambientKind: "fairy", ambient: ["255, 228, 158", "230, 199, 255", "184, 218, 255"]
  }
};

const seasonCanvas = document.getElementById("season-canvas");
const sCtx = seasonCanvas.getContext("2d");
let particles = [];
let ambientParticles = [];
let animTick = 0;
let rafId = null;
let lastViewportWidth = window.innerWidth;

function resizeSeasonCanvas() {
  seasonCanvas.width = window.innerWidth;
  seasonCanvas.height = window.innerHeight;
}

function initSeasonParticles() {
  particles = [];
  ambientParticles = [];
  const fx = THEME_FX[state.theme] || THEME_FX.sweet;
  const active = getActiveSeason();
  const w = seasonCanvas.width || window.innerWidth;
  const h = seasonCanvas.height || window.innerHeight;
  const mobile = w < 640;

  if (active === "spring") {
    const count = mobile ? 14 : 28;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h, size: 6 + Math.random() * 6,
        vx: -0.3 + Math.random() * 0.75, vy: 0.55 + Math.random() * 0.8,
        angle: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 0.03,
        sway: Math.random() * Math.PI * 2, opacity: 0.45 + Math.random() * 0.4, color: fx.petals[i % fx.petals.length]
      });
    }
  } else if (active === "summer") {
    const count = mobile ? 14 : 24;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h * 0.7, r: 3.5 + Math.random() * 13,
        vx: -0.2 + Math.random() * 0.4, vy: -0.14 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2, tone: i % 3 === 0 ? 1 : 0
      });
    }
  } else if (active === "autumn") {
    const count = mobile ? 13 : 24;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w, y: Math.random() * h, size: 8 + Math.random() * 7,
        vx: 0.25 + Math.random() * 0.7, vy: 0.65 + Math.random() * 0.9,
        angle: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 0.032,
        sway: Math.random() * Math.PI * 2, opacity: 0.42 + Math.random() * 0.35,
        color: fx.leaves[i % fx.leaves.length]
      });
    }
  } else {
    const count = mobile ? 24 : 46;
    for (let i = 0; i < count; i++) {
      const depth = 0.5 + Math.random() * 1.1;
      particles.push({
        x: Math.random() * w, y: Math.random() * h,
        r: (1.5 + Math.random() * 2.2) * depth,
        vx: (Math.random() - 0.5) * 0.3 * depth,
        vy: (0.45 + Math.random() * 0.8) * depth,
        sway: Math.random() * Math.PI * 2,
        opacity: Math.min(0.88, 0.32 + Math.random() * 0.42 * depth),
        crystal: i % 7 === 0
      });
    }
  }

  const ambientCount = fx.ambientKind === "fairy" ? (mobile ? 16 : 30) : (mobile ? 7 : 13);
  for (let i = 0; i < ambientCount; i++) {
    ambientParticles.push({
      x: Math.random() * w, y: Math.random() * h,
      r: fx.ambientKind === "mist" ? 16 + Math.random() * 26
        : fx.ambientKind === "bubble" ? 5 + Math.random() * 11
        : fx.ambientKind === "glow" ? 7 + Math.random() * 14
        : 2 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 0.22,
      vy: fx.ambientKind === "fairy" ? 0.1 + Math.random() * 0.34 : -(0.08 + Math.random() * 0.26),
      phase: Math.random() * Math.PI * 2,
      color: fx.ambient[i % fx.ambient.length],
      crystal: fx.ambientKind === "fairy" && i % 3 === 0
    });
  }
}

function drawSakura(ctx, p) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  ctx.scale(1, 0.68 + 0.32 * Math.sin(p.angle * 2));
  ctx.globalAlpha = p.opacity; ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(0, -p.size * 0.5);
  ctx.bezierCurveTo(p.size * 0.6, -p.size * 0.9, p.size * 0.9, p.size * 0.2, 0, p.size * 0.65);
  ctx.bezierCurveTo(-p.size * 0.9, p.size * 0.2, -p.size * 0.6, -p.size * 0.9, 0, -p.size * 0.5);
  ctx.fill(); ctx.restore();
}

function drawAutumnLeaf(ctx, p) {
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
  ctx.scale(1, 0.74 + 0.26 * Math.cos(p.angle * 1.8));
  ctx.globalAlpha = p.opacity; ctx.fillStyle = p.color;
  ctx.beginPath();
  ctx.moveTo(0, -p.size * 0.88);
  ctx.quadraticCurveTo(p.size * 0.76, -p.size * 0.22, 0, p.size * 0.88);
  ctx.quadraticCurveTo(-p.size * 0.76, -p.size * 0.22, 0, -p.size * 0.88);
  ctx.fill(); ctx.restore();
}

function drawSummerBeach(ctx, w, h, t) {
  const fx = THEME_FX[state.theme] || THEME_FX.sweet;
  const sunX = w * 0.88, sunY = h * 0.05;
  const isDark = state.theme === "fairy";
  const base = isDark ? 0.1 : 0.21;
  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, Math.max(w, h) * 0.5);
  glow.addColorStop(0, `rgba(255, 232, 145, ${base * 1.5})`);
  glow.addColorStop(0.35, `rgba(255, 198, 122, ${base * 0.68})`);
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h * 0.7);

  particles.forEach((p) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < -30) p.x = w + 30;
    if (p.x > w + 30) p.x = -30;
    if (p.y < -20) p.y = h * 0.66;
    if (p.y > h * 0.72) p.y = -15;
    const pulse = 0.24 + 0.34 * Math.sin(t * 0.025 + p.phase);
    const alpha = Math.max(0, isDark ? pulse * 0.34 : pulse * 0.42);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${fx.bokeh[p.tone]}, ${alpha})`;
    ctx.fill();
  });
}

function drawSnowflake(ctx, p) {
  const fx = THEME_FX[state.theme] || THEME_FX.sweet;
  ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha = p.opacity;
  ctx.fillStyle = fx.snow; ctx.strokeStyle = fx.snow;
  if (p.crystal) {
    ctx.lineWidth = 1;
    const r = p.r * 1.4;
    for (let k = 0; k < 3; k++) {
      ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    }
  } else {
    ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawAmbient(ctx, p, kind, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 0.022 + p.phase);
  ctx.save();
  ctx.translate(p.x, p.y);
  if (kind === "bubble") {
    ctx.fillStyle = `rgba(${p.color}, ${0.1 + pulse * 0.1})`;
    ctx.strokeStyle = `rgba(${p.color}, ${0.32 + pulse * 0.18})`;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath(); ctx.arc(-p.r * 0.34, -p.r * 0.34, p.r * 0.16, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "glow" || kind === "mist") {
    const strength = kind === "mist" ? 0.1 + pulse * 0.1 : 0.16 + pulse * 0.2;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
    g.addColorStop(0, `rgba(${p.color}, ${strength})`);
    g.addColorStop(1, `rgba(${p.color}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
  } else {
    const alpha = 0.25 + pulse * 0.65;
    ctx.shadowColor = `rgba(${p.color}, 0.95)`;
    ctx.shadowBlur = 9;
    if (p.crystal) {
      ctx.strokeStyle = `rgba(234, 244, 255, ${alpha})`;
      ctx.lineWidth = 1;
      const r = p.r * 2;
      for (let k = 0; k < 3; k++) {
        ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      }
    } else {
      const r = p.r * (0.8 + pulse * 0.6);
      ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
      ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
      ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
      ctx.fill();
    }
  }
  ctx.restore();
}

function canvasShouldRun() {
  return state.effectsEnabled && !state.reader.open && !document.hidden;
}

function stopCanvasLoop() {
  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = null;
  sCtx.clearRect(0, 0, seasonCanvas.width, seasonCanvas.height);
}

function animateSeasons() {
  if (!canvasShouldRun()) {
    stopCanvasLoop();
    return;
  }
  animTick++;
  const w = seasonCanvas.width, h = seasonCanvas.height;
  sCtx.clearRect(0, 0, w, h);
  const fx = THEME_FX[state.theme] || THEME_FX.sweet;

  ambientParticles.forEach((p) => {
    p.x += p.vx + Math.sin(animTick * 0.01 + p.phase) * 0.14;
    p.y += p.vy;
    if (p.y < -p.r - 8) { p.y = h + p.r; p.x = Math.random() * w; }
    if (p.y > h + p.r + 8) { p.y = -p.r; p.x = Math.random() * w; }
    if (p.x > w + p.r) p.x = -p.r;
    if (p.x < -p.r) p.x = w + p.r;
    drawAmbient(sCtx, p, fx.ambientKind, animTick);
  });

  const active = getActiveSeason();
  if (active === "summer") {
    drawSummerBeach(sCtx, w, h, animTick);
  } else {
    particles.forEach((p) => {
      p.sway += 0.018; p.x += p.vx + Math.sin(p.sway) * 0.38; p.y += p.vy;
      if (p.angle !== undefined) p.angle += p.spin;
      if (p.y > h + 22) { p.y = -20; p.x = Math.random() * w; }
      if (p.x > w + 25) p.x = -20;
      if (p.x < -25) p.x = w + 20;
      if (active === "spring") drawSakura(sCtx, p);
      else if (active === "autumn") drawAutumnLeaf(sCtx, p);
      else drawSnowflake(sCtx, p);
    });
  }
  rafId = requestAnimationFrame(animateSeasons);
}

// Một nơi duy nhất quyết định: nền CSS + canvas đang chạy hay tạm dừng
function syncEffectsState() {
  document.body.classList.toggle("effects-paused", !state.effectsEnabled || state.reader.open);
  seasonCanvas.style.display = state.effectsEnabled ? "block" : "none";
  const icon = document.getElementById("toggle-effects-icon");
  const label = document.getElementById("toggle-effects-label");
  if (icon) icon.textContent = state.effectsEnabled ? "✨" : "💤";
  if (label) label.textContent = state.effectsEnabled ? "Hiệu ứng: Bật" : "Hiệu ứng: Tắt";
  if (canvasShouldRun()) {
    if (rafId === null) rafId = requestAnimationFrame(animateSeasons);
  } else {
    stopCanvasLoop();
  }
}

// =========================================================================
// 9. TRÌNH PHÁT NHẠC WEB AUDIO + TƯƠNG THÍCH SAFARI iOS SILENT SWITCH
// =========================================================================
const audioEngine = {
  ctx: null, gain: null, timer: null, htmlAudio: null,
  isPlaying: false, step: 0, currentTrackId: "spring", volume: 0.45,
  autoUnlockBound: false,
  userControlled: false,
  token: 0
};

const SYNTH_MELODIES = {
  christmas: {
    tempoMs: 500, wave: "sine",
    notes: [
      [659.25, 329.63], [659.25], [659.25, 392.0], [0],
      [659.25, 261.63], [659.25], [659.25, 329.63], [0],
      [659.25, 392.0], [783.99], [523.25, 261.63], [587.33],
      [659.25, 329.63], [0], [392.0], [0],
      [698.46, 349.23], [698.46], [698.46], [698.46, 261.63],
      [698.46], [659.25, 329.63], [659.25], [659.25],
      [587.33, 293.66], [587.33], [659.25], [587.33],
      [783.99, 392.0], [0], [523.25, 261.63], [0]
    ]
  },
  spring: {
    tempoMs: 760, wave: "sine",
    notes: [
      [440.0, 220.0], [440.0], [493.88], [0],
      [440.0, 293.66], [440.0], [493.88], [0],
      [440.0, 220.0], [493.88], [523.25], [493.88],
      [440.0], [329.63], [293.66], [0]
    ]
  },
  summer: {
    tempoMs: 840, wave: "triangle",
    notes: [
      [293.66, 369.99, 440.0], [587.33],
      [246.94, 369.99, 493.88], [440.0],
      [196.0, 293.66, 392.0], [493.88],
      [220.0, 329.63, 440.0], [369.99]
    ]
  },
  autumn: {
    tempoMs: 1100, wave: "triangle",
    notes: [
      [261.63, 329.63, 392.0, 493.88], [587.33, 392.0],
      [220.0, 261.63, 329.63, 493.88], [440.0, 329.63],
      [174.61, 261.63, 329.63, 392.0], [523.25, 392.0],
      [196.0, 293.66, 329.63, 493.88], [392.0, 293.66]
    ]
  }
};

function getPlaylist() {
  const list = [...BUILTIN_TRACKS];
  const url = (state.siteConfig.customMp3Url || "").trim();
  if (url) list.unshift({ id: "custom-mp3", title: "Nhạc riêng Chủ web", subtitle: "Tệp MP3 tùy chỉnh", type: "mp3", url });
  return list;
}

function getCurrentTrack() {
  const list = getPlaylist();
  return list.find((t) => t.id === audioEngine.currentTrackId) || list[0];
}

function ensureAudioCtx() {
  if ("audioSession" in navigator) {
    try { navigator.audioSession.type = "playback"; } catch {}
  }
  if (!audioEngine.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioEngine.ctx = new AC();
    audioEngine.gain = audioEngine.ctx.createGain();
    audioEngine.gain.gain.value = audioEngine.volume * 0.26;
    audioEngine.gain.connect(audioEngine.ctx.destination);
  }
  if (audioEngine.ctx.state === "suspended") audioEngine.ctx.resume().catch(() => {});
}

function playSynthChord(freqs, wave, dur) {
  if (!audioEngine.ctx || !freqs) return;
  const now = audioEngine.ctx.currentTime;
  freqs.forEach((f) => {
    if (!f) return;
    const osc = audioEngine.ctx.createOscillator();
    const env = audioEngine.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(f, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.25 / freqs.length, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(env); env.connect(audioEngine.gain);
    osc.start(now); osc.stop(now + dur + 0.05);
  });
}

function stopMusic() {
  audioEngine.token++;
  clearInterval(audioEngine.timer);
  audioEngine.timer = null;
  if (audioEngine.htmlAudio) { audioEngine.htmlAudio.pause(); audioEngine.htmlAudio = null; }
  audioEngine.isPlaying = false;
  updateMusicUI();
}

function startMusic() {
  stopMusic();
  const token = audioEngine.token;
  const track = getCurrentTrack();
  if (!track) return;
  document.getElementById("music-autoplay-hint").classList.add("hidden");

  if ("audioSession" in navigator) {
    try { navigator.audioSession.type = "playback"; } catch {}
  }

  if (track.type === "mp3" && track.url) {
    try {
      const audio = new Audio(track.url);
      audio.loop = true;
      audio.volume = audioEngine.volume;
      audio.onerror = () => {
        if (token !== audioEngine.token) return;
        showToast("Link MP3 lỗi hoặc không tải được, tự chuyển về nhạc tích hợp!", true);
        audioEngine.currentTrackId = getActiveSeason() === "christmas" ? "christmas" : "spring";
        startMusic();
      };
      audio.play().then(() => {
        if (token !== audioEngine.token) {
          audio.pause();
          return;
        }
        audioEngine.htmlAudio = audio;
        audioEngine.isPlaying = true;
        updateMusicUI();
      }).catch(() => {
        document.getElementById("music-autoplay-hint").classList.remove("hidden");
      });
    } catch {
      audioEngine.currentTrackId = "spring";
      startMusic();
    }
    return;
  }

  ensureAudioCtx();
  const mel = SYNTH_MELODIES[track.id] || SYNTH_MELODIES.spring;
  audioEngine.step = 0;
  audioEngine.isPlaying = true;
  updateMusicUI();

  const tick = () => {
    if (!audioEngine.isPlaying) return;
    playSynthChord(mel.notes[audioEngine.step % mel.notes.length], mel.wave, (mel.tempoMs / 1000) * 1.45);
    audioEngine.step++;
  };
  tick();
  audioEngine.timer = setInterval(tick, mel.tempoMs);
}

function updateMusicUI() {
  const track = getCurrentTrack();
  if (!track) return;
  document.getElementById("music-track-title").textContent = track.title;
  document.getElementById("music-track-meta").textContent = track.subtitle;
  document.getElementById("music-play-icon").textContent = audioEngine.isPlaying ? "⏸" : "▶";
  document.getElementById("music-play-label").textContent = audioEngine.isPlaying ? "Dừng" : "Phát";
  document.getElementById("music-volume-slider").value = audioEngine.volume;
  document.getElementById("music-mini-label").textContent = audioEngine.isPlaying ? `Đang phát: ${track.title}` : "Nhạc thư giãn";
  document.getElementById("header-eq").classList.toggle("eq-playing", audioEngine.isPlaying);
}

function applySiteMusicConfig(fromUserClick = false) {
  const cfg = state.siteConfig;
  const dock = document.getElementById("music-player-dock");
  const fab = document.getElementById("music-mini-fab");

  if (!cfg.musicEnabled) {
    stopMusic();
    dock.classList.add("hidden");
    fab.classList.add("hidden");
    return;
  }
  dock.classList.toggle("hidden", !state.musicDrawerOpen);
  fab.classList.toggle("hidden", state.musicDrawerOpen);
  fab.classList.toggle("inline-flex", !state.musicDrawerOpen);

  audioEngine.volume = typeof cfg.volume === "number" ? cfg.volume : 0.45;
  if (audioEngine.gain) audioEngine.gain.gain.value = audioEngine.volume * 0.26;
  if (audioEngine.htmlAudio) audioEngine.htmlAudio.volume = audioEngine.volume;
  const activeSeason = getActiveSeason();
  const hasCustom = Boolean((cfg.customMp3Url || "").trim());

  // Đang phát thì không tự đổi bài giữa chừng
  if (!audioEngine.isPlaying) {
    if (activeSeason === "christmas" && cfg.autoPlayChristmas) {
      audioEngine.currentTrackId = hasCustom && cfg.selectedTrack === "custom-mp3" ? "custom-mp3" : "christmas";
    } else if (hasCustom && cfg.selectedTrack === "custom-mp3") {
      audioEngine.currentTrackId = "custom-mp3";
    } else {
      audioEngine.currentTrackId = cfg.selectedTrack || "spring";
    }
  }
  updateMusicUI();

  const shouldAuto = (activeSeason === "christmas" && cfg.autoPlayChristmas) || cfg.autoPlayAllYear;
  if (shouldAuto && !audioEngine.isPlaying) {
    if (fromUserClick) {
      startMusic();
    } else {
      const hint = document.getElementById("music-autoplay-hint");
      const txt = document.getElementById("music-autoplay-hint-text");
      if (hint && txt) {
        txt.textContent = activeSeason === "christmas" ? "🎄 Nhạc Giáng Sinh đã sẵn sàng" : "🎵 Nhạc nền Thư giãn đã sẵn sàng";
        hint.classList.remove("hidden");
      }
      if (!audioEngine.autoUnlockBound) {
        audioEngine.autoUnlockBound = true;
        const unlock = (ev) => {
          // Chạm vào chính các nút nhạc thì để nút đó tự xử lý
          if (ev.target.closest && ev.target.closest("#music-player-dock, #music-mini-fab, #header-music-btn, #christmas-tree-widget")) return;
          document.removeEventListener("pointerdown", unlock);
          if (!audioEngine.userControlled && !audioEngine.isPlaying && state.siteConfig.musicEnabled) startMusic();
        };
        document.addEventListener("pointerdown", unlock);
      }
    }
  }
}

// Dựng trình phát nhạc + cây thông Noel vào #floating-widgets-root
function mountFloatingWidgets() {
  const root = document.getElementById("floating-widgets-root");
  root.innerHTML = `
  <div id="christmas-tree-widget" class="hidden fixed left-3 sm:left-4 z-40 select-none float-above-nav">
<div class="relative flex flex-col items-center">
  <div id="xmas-wish-bubble" class="hidden sm:block mb-1.5 px-3 py-1.5 rounded-2xl border th-card text-[11px] font-medium shadow-lg text-center max-w-[185px] leading-snug">
    <span class="th-pink font-semibold">🎄 Giáng Sinh An Lành!</span><br />
    <span class="th-text-sec">Chạm cây thông để bật nhạc</span>
  </div>
  <button
    type="button"
    id="xmas-tree-btn"
    title="Bật nhạc Đêm Giáng Sinh"
    class="relative w-14 h-16 sm:w-28 sm:h-32 focus:outline-none hover:scale-105 transition-transform"
  >
    <svg viewBox="0 0 120 140" class="w-full h-full drop-shadow-lg" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="130" rx="44" ry="7" fill="rgba(255,255,255,0.75)" />
      <rect x="52" y="108" width="16" height="20" rx="3" fill="#7c5236" />
      <polygon points="60,22 28,62 92,62" fill="#2d7a5b" />
      <polygon points="60,44 20,88 100,88" fill="#24694d" />
      <polygon points="60,68 14,114 106,114" fill="#1d5940" />
      <path d="M36 56 Q60 66 84 54" fill="none" stroke="#ffd8f0" stroke-width="2" stroke-linecap="round" opacity="0.88" />
      <path d="M27 81 Q60 94 93 79" fill="none" stroke="#a8e6ff" stroke-width="2" stroke-linecap="round" opacity="0.88" />
      <path d="M20 105 Q60 118 100 103" fill="none" stroke="#ffe599" stroke-width="2" stroke-linecap="round" opacity="0.88" />
      <polygon points="60,6 63.5,15 73,15.5 65.5,21.5 68,31 60,25.5 52,31 54.5,21.5 47,15.5 56.5,15" fill="#ffe066" class="xmas-light" />
      <circle cx="48" cy="52" r="3.6" fill="#ff7cc3" class="xmas-light" />
      <circle cx="71" cy="48" r="3.6" fill="#6be2ff" class="xmas-light xmas-d1" />
      <circle cx="38" cy="78" r="4" fill="#ffe066" class="xmas-light xmas-d2" />
      <circle cx="62" cy="74" r="4" fill="#ff7cc3" class="xmas-light xmas-d3" />
      <circle cx="82" cy="80" r="3.8" fill="#6be2ff" class="xmas-light" />
      <circle cx="34" cy="103" r="4.2" fill="#6be2ff" class="xmas-light xmas-d1" />
      <circle cx="56" cy="99" r="4.2" fill="#ffe066" class="xmas-light xmas-d2" />
      <circle cx="78" cy="104" r="4.2" fill="#ff7cc3" class="xmas-light xmas-d3" />
      <rect x="26" y="116" width="14" height="12" rx="2" fill="#ff8fc2" />
      <line x1="33" y1="116" x2="33" y2="128" stroke="#fff" stroke-width="2" />
      <rect x="80" y="117" width="13" height="11" rx="2" fill="#6ab4ff" />
      <line x1="86.5" y1="117" x2="86.5" y2="128" stroke="#fff" stroke-width="2" />
    </svg>
  </button>
  <button
    type="button"
    id="xmas-hide-btn" style="position:absolute"
    class="absolute -top-1 -right-1 w-5 h-5 rounded-full border th-border th-card text-[10px] th-text-muted flex items-center justify-center opacity-80 hover:opacity-100"
    title="Ẩn tạm cây thông"
  >✕</button>
</div>
  </div>

  <div id="music-player-dock" style="position:fixed" class="hidden fixed right-3 sm:right-4 z-50 w-[276px] sm:w-[312px] rounded-2xl border th-card p-3.5 transition-all duration-300 ethereal-frame float-above-nav">
<div class="flex items-center justify-between gap-2 mb-2.5">
  <div class="flex items-center gap-2 min-w-0">
    <div class="w-9 h-9 rounded-xl th-btn-primary flex items-center justify-center text-sm shrink-0">🎵</div>
    <div class="min-w-0">
      <p id="music-track-title" class="text-xs font-semibold truncate">Mưa Xuân</p>
      <p id="music-track-meta" class="text-[10px] th-text-muted truncate">Web Audio • Thư giãn</p>
    </div>
  </div>
  <div class="flex items-center gap-1 shrink-0">
    <button type="button" id="music-settings-btn" title="Cài đặt nhạc (Chủ web)" class="hidden p-1.5 rounded-lg border th-border th-subtle text-[11px] hover:opacity-80">⚙️</button>
    <button type="button" id="music-collapse-btn" title="Thu gọn" class="p-1.5 rounded-lg border th-border th-subtle text-[11px] hover:opacity-80">—</button>
  </div>
</div>

<div id="music-autoplay-hint" class="hidden mb-2 px-2.5 py-1.5 rounded-xl th-subtle-pink border th-border text-[11px] flex items-center justify-between gap-2">
  <span id="music-autoplay-hint-text" class="truncate">🎄 Nhạc Giáng Sinh đã sẵn sàng</span>
  <button type="button" id="music-autoplay-btn" class="font-semibold th-pink underline shrink-0">Bật ngay</button>
</div>

<div class="flex items-center gap-2">
  <button type="button" id="music-prev-btn" class="p-2 rounded-xl border th-border th-subtle text-xs hover:opacity-80" title="Bản trước">⏮</button>
  <button type="button" id="music-toggle-btn" class="px-3.5 py-2 rounded-xl th-btn-primary text-xs font-semibold flex items-center gap-1.5">
    <span id="music-play-icon">▶</span>
    <span id="music-play-label">Phát</span>
  </button>
  <button type="button" id="music-next-btn" class="p-2 rounded-xl border th-border th-subtle text-xs hover:opacity-80" title="Bản tiếp">⏭</button>
  <div class="flex items-center gap-1.5 flex-1 ml-1">
    <span class="text-xs th-text-muted">🔈</span>
    <input id="music-volume-slider" type="range" min="0" max="1" step="0.05" value="0.45" class="w-full cursor-pointer h-1.5" aria-label="Âm lượng" />
  </div>
</div>
  </div>

  <!-- Nút thu gọn mở lại nhạc -->
  <button
id="music-mini-fab"
type="button" style="position:fixed"
class="inline-flex fixed right-3 sm:right-4 z-50 px-3.5 py-2 rounded-2xl border th-card shadow-lg text-xs font-semibold items-center gap-2 hover:scale-105 transition-transform ethereal-frame float-above-nav"
  >
<span>🎵</span>
<span id="music-mini-label" class="max-w-[155px] truncate">Nhạc thư giãn</span>
  </button>`;
  // Chừa chỗ ở chân trang để nút nhạc nổi không che trạng thái Firebase
  document.querySelector("footer")?.classList.add("md:!pb-16");
  const bind = (id, type, handler) => document.getElementById(id).addEventListener(type, handler);
  bind("xmas-tree-btn", "click", () => app.onChristmasTreeClick());
  bind("xmas-hide-btn", "click", () => app.hideChristmasWidget());
  bind("music-settings-btn", "click", () => app.switchTab("owner", "settings"));
  bind("music-collapse-btn", "click", () => app.toggleMusicDrawer());
  bind("music-autoplay-btn", "click", () => app.togglePlayMusic(true));
  bind("music-prev-btn", "click", () => app.prevTrack());
  bind("music-toggle-btn", "click", () => app.togglePlayMusic());
  bind("music-next-btn", "click", () => app.nextTrack());
  bind("music-volume-slider", "input", (e) => app.setMusicVolume(e.target.value));
  bind("music-mini-fab", "click", () => app.toggleMusicDrawer());
}

function setMusicDrawer(open) {
  const enabled = state.siteConfig.musicEnabled;
  state.musicDrawerOpen = Boolean(open && enabled);
  const dock = document.getElementById("music-player-dock");
  const fab = document.getElementById("music-mini-fab");
  if (!dock || !fab) return;
  dock.classList.toggle("hidden", !state.musicDrawerOpen);
  fab.classList.toggle("hidden", state.musicDrawerOpen || !enabled);
  fab.classList.toggle("inline-flex", !state.musicDrawerOpen && enabled);
  updateChristmasTreeVisibility();
}

// =========================================================================
// 10. XUẤT GỘP PDF (PDFMAKE 0.3 + MỤC LỤC + OUTLINES + BÌA) & EPUB 3 (JSZIP)
// =========================================================================
async function exportBookAsPdf({ title, author, issue, summary, tags, coverData, chapters }) {
  if (state.exportingBusy) return;
  state.exportingBusy = true;
  try {
    showToast("⏳ Đang nạp trình xuất PDF & đóng gói trang...");
    const pdfMake = await ensurePdfMakeLoaded();
    const coverJpeg = await resolveCoverAsJpegDataUrl(coverData);
    const contentArr = [];

    contentArr.push({
      text: `THƯ GIÃN  •  ${(issue || "ẤN BẢN TRỌN BỘ").toUpperCase()}`,
      fontSize: 10, bold: true, color: "#256ec9", alignment: "center", margin: [0, 12, 0, 14]
    });

    if (coverJpeg) {
      contentArr.push({
        image: coverJpeg,
        fit: [220, 330],
        alignment: "center",
        margin: [0, 4, 0, 18]
      });
    }

    contentArr.push(
      { text: title, fontSize: 23, bold: true, color: "#1b2436", alignment: "center", margin: [0, 4, 0, 8] },
      { text: `Tác giả / Biên tập: ${author}`, fontSize: 11.5, italics: true, color: "#586882", alignment: "center", margin: [0, 0, 0, 6] }
    );
    if (tags && tags.length) {
      contentArr.push({ text: tags.join("   "), fontSize: 9.5, color: "#c23b7a", alignment: "center", margin: [0, 0, 0, 14] });
    }
    if (summary) {
      contentArr.push({
        text: summary, fontSize: 11, italics: true, color: "#475873", alignment: "justify", margin: [20, 8, 20, 12]
      });
    }
    contentArr.push({ text: "", pageBreak: "after" });

    if (chapters.length > 1) {
      contentArr.push({
        toc: {
          title: { text: "MỤC LỤC", fontSize: 16, bold: true, color: "#256ec9", margin: [0, 0, 0, 12] },
          numberStyle: { bold: true, color: "#c23b7a" },
          textMargin: [0, 3, 0, 3],
          outlines: true
        },
        pageBreak: "after"
      });
    }

    chapters.forEach((ch, idx) => {
      const chTitle = ch.issue ? `${ch.issue} — ${ch.title}` : ch.title;
      contentArr.push({
        text: chTitle,
        fontSize: 16,
        bold: true,
        color: "#1b2436",
        tocItem: chapters.length > 1,
        pageBreak: idx > 0 ? "before" : undefined,
        margin: [0, 0, 0, 12]
      });

      const blocks = parseStoryBlocks(ch.content);
      blocks.forEach((b) => {
        if (b.type === "h2") {
          contentArr.push({ text: b.text, fontSize: 13.5, bold: true, color: "#c23b7a", margin: [0, 12, 0, 7] });
        } else if (b.type === "quote") {
          contentArr.push({ text: `“${b.text}”`, fontSize: 11.5, italics: true, color: "#475873", margin: [22, 6, 16, 10] });
        } else {
          contentArr.push({ text: b.text, fontSize: 11.8, lineHeight: 1.55, color: "#1f2937", alignment: "justify", margin: [0, 0, 0, 9] });
        }
      });

      if (ch.authorNote && ch.authorNote.trim()) {
        contentArr.push(
          { text: "Lời nhắn của tác giả", fontSize: 10.5, bold: true, color: "#c23b7a", margin: [0, 14, 0, 4] },
          { text: ch.authorNote.trim(), fontSize: 10.2, italics: true, color: "#475873", lineHeight: 1.45, margin: [0, 0, 0, 10] }
        );
      }
    });

    const docDef = {
      info: { title, author, subject: "Nguyệt san Thư giãn" },
      pageSize: "A4",
      pageMargins: [44, 52, 44, 54],
      defaultStyle: { font: "Roboto" },
      footer: (currentPage, pageCount) => ({
        text: `Thư giãn • ${title} — Trang ${currentPage} / ${pageCount}`,
        alignment: "center", fontSize: 8.8, color: "#7688a3", margin: [0, 14, 0, 0]
      }),
      content: contentArr
    };

    await Promise.resolve(pdfMake.createPdf(docDef).download(`${slugify(title)}.pdf`));
    state.profile.downloadsCount = (state.profile.downloadsCount || 0) + 1;
    recordReadingActivity(2);
    showToast(`📥 Đã xuất xong tệp .PDF: ${title}`);
  } catch (err) {
    console.error("PDF export error:", err);
    showToast("Lỗi khi xuất PDF: " + (err.message || "Vui lòng thử lại."), true);
  } finally {
    state.exportingBusy = false;
  }
}

async function exportBookAsEpub3({ title, author, issue, summary, coverData, chapters }) {
  if (state.exportingBusy) return;
  state.exportingBusy = true;
  try {
    showToast("⏳ Đang đóng gói sách chuẩn EPUB 3...");
    const JSZip = await ensureJSZipLoaded();
    const zip = new JSZip();
    const uid = `urn:uuid:thugian-${slugify(title)}-${Date.now()}`;
    const modifiedIso = new Date().toISOString().replace(/\.\d+Z$/, "Z");
    const coverJpeg = await resolveCoverAsJpegDataUrl(coverData);

    // 1. Bắt buộc mimetype đứng đầu và KHÔNG nén (STORE) theo chuẩn OCF EPUB 3
    zip.file("mimetype", "application/epub+zip", { compression: "STORE" });

    // 2. META-INF/container.xml
    zip.file("META-INF/container.xml", `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
<rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

    const manifestItems = [
      `<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>`,
      `<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>`,
      `<item id="css" href="style.css" media-type="text/css"/>`
    ];
    const spineItems = [];
    const navLi = [];
    const ncxPoints = [];
    let playOrder = 1;

    let metaCoverTag = "";
    if (coverJpeg && /^data:image\/(jpeg|jpg);base64,/i.test(coverJpeg)) {
      const b64 = coverJpeg.split(",")[1];
      zip.file("OEBPS/images/cover.jpg", b64, { base64: true, compression: "STORE" });
      metaCoverTag = `\n    <meta name="cover" content="cover-img"/>`;
      manifestItems.push(`<item id="cover-img" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>`);
      manifestItems.push(`<item id="cover-page" href="cover.xhtml" media-type="application/xhtml+xml"/>`);
      spineItems.push(`<itemref idref="cover-page"/>`);
      zip.file("OEBPS/cover.xhtml", `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="vi" lang="vi">
<head><meta charset="utf-8"/><title>${escXml(title)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body class="cover-body">
  <div class="cover-wrap"><img src="images/cover.jpg" alt="${escXml(title)}"/></div>
</body>
</html>`);
    }

    chapters.forEach((ch, idx) => {
      const num = String(idx + 1).padStart(3, "0");
      const itemId = `ch-${num}`;
      const fileName = `${itemId}.xhtml`;
      const label = ch.issue ? `${ch.issue} — ${ch.title}` : ch.title;

      manifestItems.push(`<item id="${itemId}" href="${fileName}" media-type="application/xhtml+xml"/>`);
      spineItems.push(`<itemref idref="${itemId}"/>`);
      navLi.push(`<li><a href="${fileName}">${escXml(label)}</a></li>`);
      ncxPoints.push(`<navPoint id="np-${num}" playOrder="${playOrder++}"><navLabel><text>${escXml(label)}</text></navLabel><content src="${fileName}"/></navPoint>`);

      const blocksHtml = parseStoryBlocks(ch.content).map((b) => {
        if (b.type === "h2") return `<h2>${escXml(b.text)}</h2>`;
        if (b.type === "quote") return `<blockquote>“${escXml(b.text)}”</blockquote>`;
        return `<p>${escXml(b.text)}</p>`;
      }).join("\n  ");

      const noteHtml = ch.authorNote && ch.authorNote.trim()
        ? `<div class="note"><strong>Lời nhắn của tác giả:</strong><br/>${escXml(ch.authorNote.trim())}</div>`
        : "";

      zip.file(`OEBPS/${fileName}`, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="vi" lang="vi">
<head><meta charset="utf-8"/><title>${escXml(label)}</title><link rel="stylesheet" type="text/css" href="style.css"/></head>
<body>
  <h1>${escXml(label)}</h1>
  <p class="meta">${escXml(title)} • ${escXml(author)}</p>
  ${blocksHtml}
  ${noteHtml}
</body>
</html>`);
    });

    zip.file("OEBPS/style.css", `body { font-family: Georgia, serif; line-height: 1.85; color: #2b2623; margin: 1.2em; }
.cover-body { margin: 0; padding: 0; text-align: center; }
.cover-wrap img { max-width: 100%; max-height: 98vh; object-fit: contain; }
h1 { color: #256ec9; font-size: 1.5em; margin-bottom: 0.3em; }
h2 { color: #c23b7a; font-size: 1.2em; margin-top: 1.4em; }
.meta { color: #6c5e53; font-style: italic; font-size: 0.9em; margin-bottom: 1.4em; }
blockquote { border-left: 3px solid #c23b7a; padding-left: 1em; font-style: italic; color: #475873; margin: 1.1em 0; }
p { text-align: justify; margin-bottom: 0.95em; }
.note { margin-top: 1.8em; padding-top: 0.9em; border-top: 1px solid #dfd3c3; font-size: 0.9em; font-style: italic; }`);

    zip.file("OEBPS/content.opf", `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="pub-id" xml:lang="vi">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="pub-id">${escXml(uid)}</dc:identifier>
<dc:title>${escXml(title)}</dc:title>
<dc:creator>${escXml(author)}</dc:creator>
<dc:language>vi</dc:language>
<dc:publisher>Thư giãn — Nguyệt San Tiểu Thuyết</dc:publisher>
<dc:description>${escXml(summary || issue || "")}</dc:description>
<meta property="dcterms:modified">${modifiedIso}</meta>${metaCoverTag}
  </metadata>
  <manifest>
${manifestItems.join("\n    ")}
  </manifest>
  <spine toc="ncx">
${spineItems.join("\n    ")}
  </spine>
</package>`);

    zip.file("OEBPS/nav.xhtml", `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="vi" lang="vi">
<head><meta charset="utf-8"/><title>Mục lục</title></head>
<body>
  <nav epub:type="toc" id="toc">
<h1>Mục lục — ${escXml(title)}</h1>
<ol>
  ${navLi.join("\n      ")}
</ol>
  </nav>
</body>
</html>`);

    zip.file("OEBPS/toc.ncx", `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="${escXml(uid)}"/><meta name="dtb:depth" content="1"/></head>
  <docTitle><text>${escXml(title)}</text></docTitle>
  <navMap>
${ncxPoints.join("\n    ")}
  </navMap>
</ncx>`);

    const blob = await zip.generateAsync({
      type: "blob",
      mimeType: "application/epub+zip",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(title)}.epub`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1800);

    state.profile.downloadsCount = (state.profile.downloadsCount || 0) + 1;
    recordReadingActivity(2);
    showToast(`📥 Đã tạo & tải tệp .EPUB 3 (${chapters.length} phần): ${title}`);
  } catch (err) {
    console.error("EPUB 3 export error:", err);
    showToast("Lỗi khi đóng gói EPUB 3: " + (err.message || "Vui lòng thử lại."), true);
  } finally {
    state.exportingBusy = false;
  }
}

// =========================================================================
// 11. GIAO DIỆN 5 TAB CHÍNH
// =========================================================================
function updateNavCounts() {
  const storiesCount = getVisibleStories().length;
  const mailCount = state.mailbox.length;
  document.getElementById("count-stories").textContent = state.storiesLoaded ? storiesCount : "—";
  document.getElementById("count-mailbox").textContent = mailCount;
  const mobBadge = document.getElementById("mob-count-mailbox");
  if (mobBadge) {
    mobBadge.textContent = mailCount > 99 ? "99+" : mailCount;
    mobBadge.classList.toggle("hidden", mailCount === 0);
    mobBadge.classList.toggle("inline-flex", mailCount > 0);
  }
}

function getCloudLayersHTML() {
  const l1 = `<svg viewBox="0 0 1000 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M-20 250 Q80 165 180 192 Q250 118 360 160 Q450 112 545 178 Q650 128 760 185 Q875 135 1020 212 L1020 320 L-20 320 Z" fill="var(--cloud-1)" /><ellipse cx="215" cy="92" rx="140" ry="38" fill="var(--cloud-2)" /><ellipse cx="695" cy="78" rx="165" ry="44" fill="var(--cloud-3)" /></svg>`;
  const l2 = `<svg viewBox="0 0 1000 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M-20 278 Q120 195 255 228 Q370 158 505 208 Q630 162 775 218 Q895 178 1020 242 L1020 320 L-20 320 Z" fill="var(--cloud-2)" /><ellipse cx="430" cy="122" rx="168" ry="46" fill="var(--cloud-1)" /><ellipse cx="870" cy="108" rx="135" ry="36" fill="var(--cloud-3)" /></svg>`;
  const l3 = `<svg viewBox="0 0 1000 300" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="155" cy="145" rx="145" ry="34" fill="var(--cloud-3)" /><ellipse cx="565" cy="148" rx="190" ry="40" fill="var(--cloud-1)" /><ellipse cx="915" cy="140" rx="128" ry="32" fill="var(--cloud-2)" /></svg>`;
  return `<div class="cloud-layer cloud-drift-slow">${l1}${l1}</div><div class="cloud-layer cloud-drift-mid">${l2}${l2}</div><div class="cloud-layer cloud-drift-fast">${l3}${l3}</div>`;
}

function renderAvatarEl(profile, sizeClass = "w-full h-full text-3xl") {
  if (profile.avatarUrl && profile.avatarUrl.trim()) {
    return `<img src="${esc(profile.avatarUrl.trim())}" alt="Avatar" class="${sizeClass} object-cover rounded-full" onerror="this.style.display='none'" />`;
  }
  return `<div class="${sizeClass} flex items-center justify-center rounded-full select-none" style="background-image: var(--accent-gradient);">${esc(profile.avatarEmoji || "☁️")}</div>`;
}

function getStatusBadge(status) {
  if (status === "completed") return `<span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-ok-pill">Hoàn thành</span>`;
  if (status === "hiatus") return `<span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle th-text-muted">Tạm nghỉ</span>`;
  return `<span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle th-blue">Đang ra kỳ</span>`;
}

// Thẻ "Đọc tiếp" nổi bật ở đầu trang chủ
function renderResumeCardHTML() {
  const lr = state.profile.lastRead;
  if (!lr || !lr.id) return "";
  let cover = "";
  if (lr.mode === "series") {
    const ser = getVisibleSeries().find((s) => s.id === lr.id);
    if (!ser) return "";
    cover = ser.coverData;
  } else {
    const st = getVisibleStories().find((s) => s.id === lr.id);
    if (!st) return "";
    const parent = getVisibleSeries().find((s) => s.id === st.seriesId);
    cover = parent ? parent.coverData : "";
  }
  const saved = getSavedScroll(lr.mode, lr.id);
  const percent = saved ? Math.round(saved.ratio * 100) : 0;
  return `
    <section class="rounded-3xl border th-card ethereal-frame p-3.5 sm:p-5 flex items-center gap-3.5">
      ${renderBookCoverHTML(lr.title, cover, "ĐANG ĐỌC", "", "w-14 sm:w-16")}
      <div class="flex-1 min-w-0 space-y-1">
        <p class="text-[11px] font-semibold th-pink">🔖 Đọc tiếp</p>
        <h2 class="font-serif font-bold text-sm sm:text-lg truncate">${esc(lr.title)}</h2>
        <p class="text-[11px] sm:text-xs th-text-muted truncate">${esc(lr.chapterLabel || "")}${percent ? ` • đã đọc ${percent}%` : ""}</p>
        <div class="h-1 rounded-full th-subtle overflow-hidden"><div class="h-full" style="width:${percent}%; background-image: var(--accent-gradient);"></div></div>
      </div>
      <button type="button" onclick="app.resumeLastRead()" class="px-3.5 py-2 rounded-xl th-btn-primary text-xs font-semibold shrink-0">Đọc tiếp →</button>
    </section>`;
}

// --- TAB 1: 📖 TỦ TRUYỆN ---
function renderStoriesTab() {
  const season = SEASON_INFO[getActiveSeason()];
  const allSeries = getVisibleSeries();
  const allStories = getVisibleStories();
  const nq = normalizeVN(state.searchQuery);

  const tagSet = new Set(["#tất-cả"]);
  allSeries.forEach((s) => (s.tags || []).forEach((t) => tagSet.add(t)));
  allStories.forEach((s) => (s.tags || []).forEach((t) => tagSet.add(t)));

  const matchTag = (tags) => state.activeTag === "#tất-cả" || (tags || []).includes(state.activeTag);
  const matchQuery = (fields) => !nq || fields.some((f) => normalizeVN(f).includes(nq));

  const filteredSeries = allSeries.filter((ser) =>
    matchTag(ser.tags) && matchQuery([ser.title, ser.author, ser.summary, ...(ser.tags || [])])
  );
  const filteredStories = allStories.filter((st) =>
    matchTag(st.tags) && matchQuery([st.title, st.series, st.issue, st.summary, ...(st.tags || [])])
  );

  const bookmarks = state.profile.bookmarks || [];
  const firstSeries = allSeries[0];
  const firstStory = allStories[0];
  const seriesCardsHtml = filteredSeries.map((ser) => {
    const chs = getChaptersForSeries(ser);
    const totalWords = chs.reduce((acc, c) => acc + countWords(c.content), 0);
    const avg = ser.ratingCount > 0 ? (ser.ratingSum / ser.ratingCount).toFixed(1) : null;
    const badgeOverCover = avg
      ? `<span class="absolute bottom-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-lg bg-black/65 text-amber-300 font-mono text-[10px] font-bold backdrop-blur-sm">★ ${avg}</span>`
      : "";
    const isSaved = bookmarks.includes(`series:${ser.id}`);

    return `
      <article class="rounded-2xl border th-card p-4 sm:p-5 flex gap-3.5 sm:gap-4 hover:-translate-y-0.5 transition-all ethereal-frame">
        <div onclick="app.openMergedSeries('${escJs(ser.id)}')" class="cursor-pointer">
          ${renderBookCoverHTML(ser.title, ser.coverData, `${chs.length} kỳ`, badgeOverCover, "w-24 sm:w-28")}
        </div>
        <div class="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center justify-between gap-1.5">
              <div class="flex flex-wrap items-center gap-1.5">
                ${getStatusBadge(ser.status)}
                <span class="font-mono text-[10px] px-2 py-0.5 rounded-full th-subtle-pink th-pink font-semibold">${chs.length} kỳ • ${totalWords.toLocaleString("vi-VN")} chữ</span>
                ${ser.isSample ? `<span class="font-mono text-[10px] px-1.5 py-0.5 rounded-full border th-border th-text-muted">Mẫu</span>` : ""}
              </div>
              <button type="button" onclick="app.toggleBookmark('series:${escJs(ser.id)}')" class="text-sm hover:scale-110 transition-transform" title="${isSaved ? "Bỏ đánh dấu bộ" : "Lưu bộ truyện"}">${isSaved ? "💖" : "🤍"}</button>
            </div>

            <h3 onclick="app.openMergedSeries('${escJs(ser.id)}')" class="font-serif font-bold text-base sm:text-lg leading-snug cursor-pointer hover:underline">${esc(ser.title)}</h3>
            <p class="text-xs th-text-sec leading-relaxed line-clamp-2">${esc(ser.summary)}</p>

            <div class="pt-0.5">${renderStarRatingHTML(ser, true)}</div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t th-border">
            <button
              type="button"
              onclick="app.openMergedSeries('${escJs(ser.id)}')"
              ${chs.length === 0 ? "disabled" : ""}
              class="px-3 py-1.5 rounded-xl th-btn-primary text-xs font-semibold disabled:opacity-45"
            >📖 Gộp đọc trọn bộ (${chs.length})</button>
            ${
              chs.length > 0
                ? `<button type="button" onclick="app.exportMergedSeries('${escJs(ser.id)}', 'PDF')" class="px-2.5 py-1.5 rounded-xl border th-border th-subtle text-[11px] font-semibold hover:opacity-80" title="Xuất gộp toàn bộ thành 1 tệp PDF">PDF</button>
                   <button type="button" onclick="app.exportMergedSeries('${escJs(ser.id)}', 'EPUB')" class="px-2.5 py-1.5 rounded-xl border th-border th-subtle-pink th-pink text-[11px] font-semibold hover:opacity-85" title="Xuất gộp toàn bộ thành 1 tệp EPUB 3">EPUB 3</button>`
                : ""
            }
          </div>
        </div>
      </article>`;
  }).join("");

  const storyCardsHtml = filteredStories.length > 0
    ? filteredStories.map((st) => {
        const isSaved = bookmarks.includes(st.id);
        const parentSer = allSeries.find((s) => s.id === st.seriesId || (!st.seriesId && st.series && normalizeVN(s.title) === normalizeVN(st.series)));
        const words = countWords(st.content);
        return `
          <article class="rounded-2xl border th-card p-4 hover:-translate-y-0.5 transition-all ethereal-frame flex flex-col justify-between gap-3">
            <div class="flex gap-3">
              <div onclick="app.openSingleStory('${escJs(st.id)}')" class="cursor-pointer">
                ${renderBookCoverHTML(st.title, parentSer ? parentSer.coverData : "", st.issue || "Kỳ lẻ", "", "w-14 sm:w-16")}
              </div>
              <div class="flex-1 min-w-0 space-y-1.5">
                <div class="flex items-center justify-between gap-1.5">
                  <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle-pink th-pink truncate">${esc(st.issue || "Kỳ lẻ")}</span>
                    ${st.series ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-medium th-subtle th-blue truncate">${esc(st.series)}</span>` : ""}
                  </div>
                  <button type="button" onclick="app.toggleBookmark('${escJs(st.id)}')" class="text-sm shrink-0">${isSaved ? "💖" : "🤍"}</button>
                </div>
                <h3 onclick="app.openSingleStory('${escJs(st.id)}')" class="font-serif font-bold text-base leading-snug cursor-pointer hover:underline">${esc(st.title)}</h3>
                <p class="text-xs th-text-sec leading-relaxed line-clamp-2">${esc(st.summary)}</p>
              </div>
            </div>
            <div class="pt-2.5 border-t th-border flex flex-wrap items-center justify-between gap-2 text-[11px] th-text-muted">
              <span class="font-mono">${words} chữ • ${formatDateShortVN(st.updatedAt || st.createdAt)}</span>
              <div class="flex items-center gap-1.5">
                ${parentSer ? `<button type="button" onclick="app.openMergedSeries('${escJs(parentSer.id)}')" class="px-2.5 py-1 rounded-xl border th-border th-subtle text-xs font-medium hover:opacity-80">📚 Cả bộ</button>` : ""}
                <button type="button" onclick="app.openSingleStory('${escJs(st.id)}')" class="px-3 py-1 rounded-xl th-btn-primary text-xs font-semibold">Đọc kỳ →</button>
              </div>
            </div>
          </article>`;
      }).join("")
    : `<div class="col-span-full rounded-3xl border th-card p-8 text-center space-y-2">
         <div class="text-3xl">☁️</div>
         <p class="text-sm font-bold">Không tìm thấy kỳ truyện nào khớp bộ lọc</p>
         <button type="button" onclick="app.clearSearch(); app.selectTag('#tất-cả');" class="px-4 py-2 rounded-xl th-btn-primary text-xs font-semibold">Xem tất cả</button>
       </div>`;

  return `
    <div class="space-y-6 fade-view">
      ${renderResumeCardHTML()}
      <!-- HERO MÂY TRÔI MỜ ẢO -->
      <section class="cloud-hero-bg rounded-3xl border th-border p-5 sm:p-9 shadow-sm ethereal-frame">
        ${getCloudLayersHTML()}
        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div class="lg:col-span-8 space-y-3">
            <div class="inline-flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-full border th-border th-card text-xs font-semibold flex items-center gap-1.5">
                <span>${season.icon}</span><span>${esc(season.badge)}</span>
              </span>
              <span class="font-mono px-3 py-1 rounded-full border th-border th-card text-[11px] th-text-sec">
                Chủ bút: ${esc(state.siteConfig.ownerName || "Minh Anh")}
              </span>
            </div>
            <h1 class="font-serif text-2xl sm:text-4xl font-bold leading-tight neon-text">
              Thư giãn giữa những áng mây trôi
            </h1>
            <p class="font-serif text-sm sm:text-base th-text-sec max-w-2xl leading-relaxed">
              ${esc(state.siteConfig.siteTagline)}
            </p>
            <div class="pt-1 flex flex-wrap items-center gap-2">
              ${firstSeries ? `<button type="button" onclick="app.openMergedSeries('${escJs(firstSeries.id)}')" class="px-4 py-2.5 rounded-2xl th-btn-primary text-xs sm:text-sm font-semibold">📖 Đọc gộp trọn bộ mới</button>` : (firstStory ? `<button type="button" onclick="app.openSingleStory('${escJs(firstStory.id)}')" class="px-4 py-2.5 rounded-2xl th-btn-primary text-xs sm:text-sm font-semibold">📖 Đọc kỳ mới nhất</button>` : "")}
              <button type="button" onclick="app.switchTab('ebooks')" class="px-4 py-2.5 rounded-2xl border th-border th-card text-xs sm:text-sm font-semibold hover:opacity-85">📥 Kho Ebook PDF / EPUB 3</button>
            </div>
          </div>

          <div class="lg:col-span-4 rounded-2xl border th-border th-card p-4 space-y-2.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold">✨ Thông số Tủ sách</span>
              <span class="font-mono px-2 py-0.5 rounded-full th-subtle-pink th-pink text-[10px] font-bold">Spark Free</span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center">
              <div class="p-2 rounded-xl th-subtle border th-border">
                <div class="font-mono text-base font-bold th-blue">${allSeries.length}</div>
                <div class="text-[10px] th-text-muted">Bộ truyện</div>
              </div>
              <div class="p-2 rounded-xl th-subtle-pink border th-border">
                <div class="font-mono text-base font-bold th-pink">${allStories.length}</div>
                <div class="text-[10px] th-text-muted">Kỳ đăng</div>
              </div>
              <div class="p-2 rounded-xl th-subtle border th-border">
                <div class="font-mono text-base font-bold th-blue">${state.mailbox.length}</div>
                <div class="text-[10px] th-text-muted">Thư góp ý</div>
              </div>
            </div>
            <p class="text-[11px] th-text-muted leading-relaxed">
              Lịch mùa tự động: Xuân (1/1–15/3) • Hạ (16/3–30/6) • Thu (1/7–30/9) • Đông (1/10–31/12) • Noel (23–25/12).
            </p>
          </div>
        </div>
      </section>

      <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
          <span class="text-xs font-semibold th-text-muted shrink-0">🏷️ Hashtag:</span>
          ${Array.from(tagSet).map((t) => `<button type="button" onclick="app.selectTag('${escJs(t)}')" class="font-mono px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-all ${state.activeTag === t ? "th-btn-primary border-transparent" : "th-border th-card th-text-sec"}">${esc(t)}</button>`).join("")}
        </div>
      </section>

      ${
        filteredSeries.length > 0
          ? `<section class="space-y-3">
               <div class="flex items-center justify-between">
                 <h2 class="font-serif text-xl sm:text-2xl font-bold">📚 Bộ truyện dài kỳ &amp; Đọc gộp liền mạch</h2>
                 <span class="font-mono text-xs th-text-muted">${filteredSeries.length} bộ</span>
               </div>
               <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">${seriesCardsHtml}</div>
             </section>`
          : ""
      }

      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="font-serif text-xl sm:text-2xl font-bold">🗓️ Các kỳ Nguyệt san mới nhất</h2>
          <span class="font-mono text-xs th-text-muted">${filteredStories.length} kỳ</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">${storyCardsHtml}</div>
      </section>
    </div>`;
}

// --- TAB 2: 📥 THƯ VIỆN EBOOK ---
function renderEbookResultsHTML() {
  const allSeries = getVisibleSeries();
  const allStories = getVisibleStories();
  const nq = normalizeVN(state.ebookSearch || state.searchQuery);
  const tagSet = new Set(["#tất-cả"]);
  allSeries.forEach((s) => (s.tags || []).forEach((t) => tagSet.add(t)));
  allStories.forEach((s) => (s.tags || []).forEach((t) => tagSet.add(t)));

  const match = (item) =>
    (state.ebookTag === "#tất-cả" || (item.tags || []).includes(state.ebookTag)) &&
    (!nq || normalizeVN(`${item.title} ${item.series || ""} ${item.issue || ""} ${item.summary || ""} ${(item.tags || []).join(" ")}`).includes(nq));

  const filteredSeries = allSeries.filter(match);
  const filteredStories = allStories.filter(match);

  const seriesEbooksHtml = filteredSeries.map((ser) => {
    const chs = getChaptersForSeries(ser);
    const totalWords = chs.reduce((a, c) => a + countWords(c.content), 0);
    const bigWarn = chs.length > 50 ? `<p class="text-[10.5px] th-pink">💡 Bộ dài &gt;50 kỳ: khuyên dùng EPUB 3 trên điện thoại cho nhẹ máy hơn PDF.</p>` : "";
    return `
      <article class="rounded-2xl border th-card p-4 sm:p-5 flex flex-col justify-between gap-3 ethereal-frame">
        <div class="flex gap-3.5">
          ${renderBookCoverHTML(ser.title, ser.coverData, "TRỌN BỘ", "", "w-20 sm:w-24")}
          <div class="flex-1 min-w-0 space-y-1.5">
            <div class="flex flex-wrap gap-1.5">
              <span class="font-mono px-2 py-0.5 rounded-md text-[10px] font-bold th-btn-primary">GỘP ${chs.length} KỲ</span>
              <span class="font-mono px-2 py-0.5 rounded-md text-[10px] font-bold th-subtle th-blue border th-border">PDF</span>
              <span class="font-mono px-2 py-0.5 rounded-md text-[10px] font-bold th-subtle-pink th-pink border th-border">EPUB 3</span>
            </div>
            <h3 class="font-serif font-bold text-base leading-snug">${esc(ser.title)}</h3>
            <p class="font-mono text-[11px] th-text-muted">${totalWords.toLocaleString("vi-VN")} chữ • ${esc(ser.author || state.siteConfig.ownerName)}</p>
            ${renderStarRatingHTML(ser, true)}
            ${bigWarn}
          </div>
        </div>
        <div class="pt-3 border-t th-border flex flex-wrap items-center justify-between gap-2">
          <button type="button" onclick="app.openMergedSeries('${escJs(ser.id)}')" class="text-xs font-medium th-text-sec hover:underline">📖 Đọc gộp trên web</button>
          <div class="flex items-center gap-1.5">
            <button type="button" onclick="app.exportMergedSeries('${escJs(ser.id)}', 'PDF')" ${chs.length === 0 ? "disabled" : ""} class="px-3 py-1.5 rounded-xl th-btn-primary text-xs font-semibold disabled:opacity-45">⬇ Gộp .PDF</button>
            <button type="button" onclick="app.exportMergedSeries('${escJs(ser.id)}', 'EPUB')" ${chs.length === 0 ? "disabled" : ""} class="px-3 py-1.5 rounded-xl border th-border th-subtle-pink th-pink text-xs font-semibold hover:opacity-85 disabled:opacity-45">⬇ Gộp .EPUB 3</button>
          </div>
        </div>
      </article>`;
  }).join("");

  const storyEbooksHtml = filteredStories.map((st) => `
    <article class="rounded-2xl border th-card p-4 flex flex-col justify-between gap-3">
      <div class="space-y-1">
        <div class="flex items-center gap-1.5">
          <span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle-pink th-pink">${esc(st.issue || "Kỳ lẻ")}</span>
          <span class="font-mono text-[10px] th-text-muted">${countWords(st.content)} chữ</span>
        </div>
        <h3 class="font-serif font-bold text-sm sm:text-base leading-snug">${esc(st.title)}</h3>
        <p class="text-xs th-text-sec line-clamp-2">${esc(st.summary)}</p>
      </div>
      <div class="pt-2.5 border-t th-border flex items-center justify-between gap-2">
        <button type="button" onclick="app.openSingleStory('${escJs(st.id)}')" class="text-xs th-text-sec hover:underline">👁 Đọc</button>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="app.exportSingleStory('${escJs(st.id)}', 'PDF')" class="px-2.5 py-1 rounded-xl th-btn-primary text-xs font-semibold">⬇ .PDF</button>
          <button type="button" onclick="app.exportSingleStory('${escJs(st.id)}', 'EPUB')" class="px-2.5 py-1 rounded-xl border th-border th-subtle-pink th-pink text-xs font-semibold">⬇ .EPUB 3</button>
        </div>
      </div>
    </article>`).join("");

  return `
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
        <span class="text-xs font-semibold th-text-muted shrink-0">🏷️ Chủ đề:</span>
        ${Array.from(tagSet).map((t) => `<button type="button" onclick="app.selectEbookTag('${escJs(t)}')" class="font-mono px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap ${state.ebookTag === t ? "th-btn-primary border-transparent" : "th-border th-card th-text-sec"}">${esc(t)}</button>`).join("")}
      </div>

      ${filteredSeries.length > 0 ? `<section class="space-y-3"><h3 class="font-serif text-lg sm:text-xl font-bold">📚 Ebook Gộp Trọn Bộ (${filteredSeries.length})</h3><div class="grid grid-cols-1 lg:grid-cols-2 gap-4">${seriesEbooksHtml}</div></section>` : ""}

      <section class="space-y-3">
        <h3 class="font-serif text-lg sm:text-xl font-bold">🗓️ Tải lẻ từng kỳ (${filteredStories.length})</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">${storyEbooksHtml || `<p class="col-span-full text-sm th-text-muted">Không có kết quả phù hợp.</p>`}</div>
      </section>`;
}

function renderEbooksTab() {
  return `
    <div class="space-y-6 fade-view">
      <section class="rounded-3xl border th-card p-5 sm:p-7 ethereal-frame space-y-3.5">
        <span class="font-mono px-2.5 py-0.5 rounded-full text-[11px] font-semibold th-subtle th-blue">pdfMake 0.3 (Mục lục &amp; Bookmarks) • JSZip 3.10.2 (EPUB 3 Kindle/Apple Books)</span>
        <h2 class="font-serif text-2xl sm:text-3xl font-bold">Thư Viện Ebook Trọn Bộ &amp; Kỳ Lẻ</h2>
        <p class="text-xs sm:text-sm th-text-sec max-w-2xl leading-relaxed">
          Thư viện xuất sách chỉ nạp lười khi bạn bấm tải để trang chủ luôn mở nhanh. Tệp <strong>.PDF</strong> nhúng ảnh bìa 2:3, tự sinh mục lục kèm số trang tiếng Việt không lỗi dấu; tệp <strong>.EPUB 3</strong> đóng gói tách chương chuẩn Apple Books &amp; Send to Kindle.
        </p>
        <div class="max-w-lg">
          <input id="ebook-search-input" type="text" value="${esc(state.ebookSearch)}" oninput="app.handleEbookSearch(this.value)" placeholder="Lọc nhanh tên bộ truyện, kỳ lẻ hoặc #hashtag..." class="w-full px-4 py-2 rounded-xl border th-border th-subtle text-xs sm:text-sm focus:outline-none" />
        </div>
      </section>
      <div id="ebook-results" class="space-y-6">${renderEbookResultsHTML()}</div>
    </div>`;
}

// --- TAB 3: 📮 HÒM THƯ GÓP Ý ---
function renderMailboxTab() {
  const lettersHtml = state.mailbox.length > 0
    ? state.mailbox.map((m) => `
        <article class="rounded-2xl border th-card p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-bold text-sm">${esc(m.senderName || "Ẩn danh")}</span>
              <span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle th-blue">${esc(m.topic || "Góp ý")}</span>
            </div>
            <span class="font-mono text-[11px] th-text-muted">${formatDateTimeVN(m.createdAt)}</span>
          </div>
          <p class="font-serif text-sm th-text-sec leading-relaxed whitespace-pre-line">${esc(m.message)}</p>
          ${
            m.reply
              ? `<div class="p-3.5 rounded-2xl th-subtle-pink border th-border space-y-1">
                   <div class="flex flex-wrap items-center justify-between gap-2">
                     <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold th-btn-primary">👑 Chủ web</span>
                     <span class="font-mono text-[10px] th-text-muted">${formatDateTimeVN(m.repliedAt)}</span>
                   </div>
                   <p class="text-xs sm:text-sm th-text-sec leading-relaxed pt-1 whitespace-pre-line">${esc(m.reply)}</p>
                 </div>`
              : `<p class="text-[11px] th-text-muted italic">Đang chờ Chủ web đọc thư...</p>`
          }
        </article>`).join("")
    : `<div class="rounded-2xl border th-card p-8 text-center text-sm th-text-muted space-y-1.5"><div class="text-3xl">📮</div><p>Hòm thư chưa có lá thư nào. Hãy gửi vài lời nhắn dễ thương cho Thư giãn nhé!</p></div>`;

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 fade-view">
      <section class="lg:col-span-5">
        <div class="rounded-3xl border th-card p-5 sm:p-7 sticky top-28 ethereal-frame">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold th-subtle-pink th-pink">Gửi trực tiếp • Không cần tài khoản</span>
          <h2 class="font-serif text-2xl font-bold mt-2">Hòm Thư Góp Ý</h2>
          <p class="text-xs sm:text-sm th-text-sec mt-1 leading-relaxed">
            Gửi cảm nhận truyện, đề xuất kỳ mới hoặc góp ý giao diện. Câu trả lời của Chủ web sẽ hiển thị công khai ngay bên dưới lá thư của bạn.
          </p>
          <form onsubmit="app.submitMailbox(event)" class="mt-4 space-y-3 text-xs sm:text-sm">
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Tên hiển thị (để trống nếu muốn Ẩn danh)</label>
              <input id="mb-name" type="text" maxlength="80" placeholder="Ví dụ: Mây Nhỏ..." class="w-full px-3.5 py-2.5 rounded-xl border th-border th-subtle focus:outline-none" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Chủ đề</label>
              <select id="mb-topic" class="w-full px-3.5 py-2.5 rounded-xl border th-border th-subtle focus:outline-none">
                <option value="Cảm nhận truyện">Cảm nhận truyện</option>
                <option value="Góp ý giao diện">Góp ý giao diện</option>
                <option value="Nhắn Chủ web">Nhắn Chủ web</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Nội dung lá thư *</label>
              <textarea id="mb-message" rows="4" required maxlength="2000" placeholder="Viết vài dòng dịu dàng gửi tới Thư giãn..." class="w-full px-3.5 py-2.5 rounded-xl border th-border th-subtle font-serif focus:outline-none"></textarea>
            </div>
            <button type="submit" id="mb-submit-btn" ${state.mailSending ? "disabled" : ""} class="w-full py-2.5 rounded-xl th-btn-primary font-semibold text-sm">📮 Gửi thư góp ý</button>
          </form>
        </div>
      </section>
      <section class="lg:col-span-7 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">📬 Thư Bạn Đọc (${state.mailbox.length})</h3>
          ${isOwnerRevealed() ? `<button type="button" onclick="app.switchTab('owner', 'mailbox')" class="text-xs th-pink font-semibold hover:underline">👑 Chủ web trả lời →</button>` : ""}
        </div>
        <div class="space-y-3.5">${lettersHtml}</div>
      </section>
    </div>`;
}

// --- TAB 4: 👤 CÁ NHÂN ---
function renderProfileTab() {
  const p = state.profile;
  const allSeries = getVisibleSeries();
  const allStories = getVisibleStories();
  const act = p.activity || {};
  const totalPts = Object.values(act).reduce((a, b) => a + b, 0);

  const cells = [];
  const today = new Date();
  for (let i = 111; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const k = formatDateKey(d);
    const v = act[k] || 0;
    const lv = v === 0 ? 0 : v === 1 ? 1 : v === 2 ? 2 : v <= 4 ? 3 : 4;
    cells.push(`<div class="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px]" style="background-color:var(--heat-${lv});" title="${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}: ${v} hoạt động"></div>`);
  }

  const savedItems = (p.bookmarks || []).map((key) => {
    if (key.startsWith("series:")) {
      const sid = key.slice(7);
      const ser = allSeries.find((s) => s.id === sid);
      return ser ? { key, type: "series", id: ser.id, title: ser.title, meta: `Bộ truyện • ${getChaptersForSeries(ser).length} kỳ` } : null;
    }
    const st = allStories.find((s) => s.id === key);
    return st ? { key, type: "story", id: st.id, title: st.title, meta: `${st.issue || "Kỳ lẻ"}${st.series ? ` • ${st.series}` : ""}` } : null;
  }).filter(Boolean);

  return `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 fade-view">
      <aside class="lg:col-span-4 space-y-4">
        <div class="rounded-3xl border th-card p-6 space-y-4 ethereal-frame">
          <div class="flex items-center gap-4 lg:flex-col lg:items-start">
            <div class="w-20 h-20 lg:w-24 lg:h-24 rounded-full border-4 th-border overflow-hidden shadow-md shrink-0">
              ${renderAvatarEl(p, "w-full h-full text-4xl")}
            </div>
            <div class="min-w-0">
              <h2 class="text-xl font-bold truncate">${esc(p.displayName)}</h2>
              <p class="font-mono text-xs th-text-muted">@${esc(p.nickname)}</p>
            </div>
          </div>
          <p class="text-xs sm:text-sm th-text-sec leading-relaxed">${esc(p.bio)}</p>

          <form onsubmit="app.saveProfile(event)" class="pt-4 border-t th-border space-y-3 text-xs">
            <p class="font-bold th-blue">✏️ Chỉnh sửa hồ sơ cá nhân</p>
            <div class="flex flex-wrap gap-1.5">
              ${AVATAR_EMOJIS.map((em) => `<button type="button" onclick="app.pickAvatarEmoji('${em}')" class="w-8 h-8 rounded-full border th-border th-subtle flex items-center justify-center text-sm ${!p.avatarUrl && p.avatarEmoji === em ? "ring-2 ring-current scale-110" : "opacity-80"}">${em}</button>`).join("")}
            </div>
            <input id="pf-url" type="url" value="${esc(p.avatarUrl || "")}" placeholder="Hoặc dán link ảnh đại diện (URL)..." class="w-full px-3 py-2 rounded-xl border th-border th-subtle" />
            <div class="grid grid-cols-2 gap-2">
              <input id="pf-name" type="text" required value="${esc(p.displayName)}" placeholder="Tên hiển thị" class="w-full px-3 py-2 rounded-xl border th-border th-subtle" />
              <input id="pf-nick" type="text" required value="${esc(p.nickname)}" placeholder="Biệt danh" class="w-full px-3 py-2 rounded-xl border th-border th-subtle" />
            </div>
            <textarea id="pf-bio" rows="2" class="w-full px-3 py-2 rounded-xl border th-border th-subtle">${esc(p.bio)}</textarea>
            <button type="submit" class="w-full py-2 rounded-xl th-btn-primary font-semibold">Lưu hồ sơ cá nhân</button>
          </form>
        </div>
      </aside>

      <section class="lg:col-span-8 space-y-5">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="rounded-2xl border th-card p-3.5 text-center"><div class="font-mono text-xl font-bold th-blue">${totalPts}</div><div class="text-[11px] th-text-muted">Điểm đọc</div></div>
          <div class="rounded-2xl border th-card p-3.5 text-center"><div class="font-mono text-xl font-bold th-pink">${savedItems.length}</div><div class="text-[11px] th-text-muted">Đã đánh dấu</div></div>
          <div class="rounded-2xl border th-card p-3.5 text-center"><div class="font-mono text-xl font-bold th-star">${Object.keys(p.userRatings || {}).length}</div><div class="text-[11px] th-text-muted">Bộ đã chấm sao</div></div>
          <div class="rounded-2xl border th-card p-3.5 text-center"><div class="font-mono text-xl font-bold th-blue">${p.downloadsCount || 0}</div><div class="text-[11px] th-text-muted">Ebook đã tải</div></div>
        </div>

        ${
          p.lastRead
            ? `<div class="rounded-2xl border th-card p-4 flex flex-wrap items-center justify-between gap-3">
                 <div class="min-w-0">
                   <p class="text-[11px] font-semibold th-pink">🔖 Đang đọc gần đây</p>
                   <p class="font-serif font-bold text-sm sm:text-base truncate">${esc(p.lastRead.title)}</p>
                   <p class="text-xs th-text-muted">${esc(p.lastRead.chapterLabel || "")} • ${formatDateTimeVN(p.lastRead.updatedAt)}</p>
                 </div>
                 <button type="button" onclick="app.resumeLastRead()" class="px-4 py-2 rounded-xl th-btn-primary text-xs font-semibold">Đọc tiếp →</button>
               </div>`
            : ""
        }

        <div class="rounded-3xl border th-card p-5 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm sm:text-base font-bold">📊 Biểu đồ hoạt động đọc sách (16 tuần)</h3>
            <div class="flex items-center gap-1 text-[10px] th-text-muted">
              <span>Ít</span>
              <span class="w-3 h-3 rounded-[2px]" style="background:var(--heat-0);"></span>
              <span class="w-3 h-3 rounded-[2px]" style="background:var(--heat-1);"></span>
              <span class="w-3 h-3 rounded-[2px]" style="background:var(--heat-2);"></span>
              <span class="w-3 h-3 rounded-[2px]" style="background:var(--heat-3);"></span>
              <span class="w-3 h-3 rounded-[2px]" style="background:var(--heat-4);"></span>
              <span>Nhiều</span>
            </div>
          </div>
          <div class="overflow-x-auto pb-1"><div class="grid grid-flow-col grid-rows-7 gap-1.5 w-max">${cells.join("")}</div></div>
        </div>

        <div class="rounded-3xl border th-card p-5 space-y-3">
          <h3 class="text-sm sm:text-base font-bold">💖 Kệ sách đã đánh dấu (${savedItems.length})</h3>
          ${
            savedItems.length > 0
              ? savedItems.map((it) => `
                  <div class="p-3.5 rounded-2xl border th-border th-subtle flex items-center justify-between gap-3">
                    <div class="min-w-0">
                      <p class="font-serif font-bold text-sm truncate">${esc(it.title)}</p>
                      <p class="text-xs th-text-muted">${esc(it.meta)}</p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                      <button type="button" onclick="${it.type === "series" ? `app.openMergedSeries('${escJs(it.id)}')` : `app.openSingleStory('${escJs(it.id)}')`}" class="px-3 py-1.5 rounded-xl th-btn-primary text-xs font-semibold">Mở đọc</button>
                      <button type="button" onclick="app.toggleBookmark('${escJs(it.key)}')" class="px-2 py-1.5 rounded-xl border th-border th-card text-xs">✕</button>
                    </div>
                  </div>`).join("")
              : `<p class="text-xs th-text-muted py-5 text-center">Chưa có truyện nào được đánh dấu. Nhấn 🤍 trên thẻ truyện để lưu lại nhé!</p>`
          }
        </div>
      </section>
    </div>`;
}

// --- TAB 5: 👑 PHÒNG CHỦ WEB (ẨN HOÀN TOÀN EMAIL KHI CHƯA ĐĂNG NHẬP) ---
function renderOwnerTab() {
  if (!isOwnerAuthenticated()) {
    return `
      <div class="max-w-md mx-auto py-4 sm:py-8 fade-view">
        <div class="rounded-3xl border th-card p-6 sm:p-8 space-y-5 ethereal-frame">
          <div class="text-center space-y-1.5">
            <div class="w-14 h-14 mx-auto rounded-2xl th-btn-primary flex items-center justify-center text-2xl shadow-md">👑</div>
            <h2 class="font-serif text-2xl font-bold">Phòng Chủ Web</h2>
            <p class="text-xs sm:text-sm th-text-sec leading-relaxed">
              Khu vực quản trị riêng tư. Vui lòng đăng nhập bằng tài khoản quản trị viên đã được cấp quyền.
            </p>
          </div>
          ${state.ownerLoginError ? `<div class="p-3 rounded-2xl bg-rose-500/10 border border-rose-400/40 text-rose-500 text-xs font-medium">⚠️ ${esc(state.ownerLoginError)}</div>` : ""}
          <form onsubmit="app.handleOwnerLogin(event)" class="space-y-3.5 text-xs sm:text-sm">
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Email quản trị</label>
              <input id="owner-email" type="email" required autocomplete="email" placeholder="Nhập email quản trị..." class="w-full px-3.5 py-2.5 rounded-xl border th-border th-subtle focus:outline-none" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Mật khẩu</label>
              <input id="owner-pass" type="password" required autocomplete="current-password" placeholder="Nhập mật khẩu..." class="w-full px-3.5 py-2.5 rounded-xl border th-border th-subtle focus:outline-none" />
            </div>
            <button type="submit" id="owner-login-btn" class="w-full py-2.5 rounded-xl th-btn-primary font-semibold text-sm">🔐 Đăng nhập</button>
          </form>
        </div>
      </div>`;
  }

  const sub = state.ownerSubTab;
  const pendingMailCount = state.mailbox.filter((m) => !m.reply).length;
  const emailVerified = Boolean(state.ownerUser && state.ownerUser.emailVerified);

  const rulesHelperHtml = state.showRulesHelper
    ? `<div class="rounded-2xl border border-rose-400/50 bg-rose-500/10 p-4 space-y-2 text-xs">
         <div class="flex flex-wrap items-center justify-between gap-2">
           <p class="font-bold text-rose-500">⚠️ Firestore từ chối quyền ghi — Cần dán Rules v2 mới</p>
           <button type="button" onclick="app.copyRulesSnippet()" class="px-3 py-1 rounded-xl th-btn-primary text-[11px] font-semibold">📋 Copy mã Rules v2</button>
         </div>
         <pre class="p-3 rounded-xl border th-border th-subtle font-mono text-[10.5px] overflow-x-auto max-h-52">${esc(buildFirestoreRulesSnippet())}</pre>
       </div>`
    : "";

  let bodyPane = "";

  if (sub === "series") {
    const editing = state.editingSeriesId ? state.firestoreSeries.find((s) => s.id === state.editingSeriesId) : null;
    const previewCover = state.draftCoverData === "__CLEAR__" ? "" : (state.draftCoverData !== "" ? state.draftCoverData : (editing ? editing.coverData || "" : ""));
    const previewTitle = editing ? editing.title : "Xem trước bìa 2:3";
    const previewAvg = editing && editing.ratingCount > 0 ? (editing.ratingSum / editing.ratingCount).toFixed(1) : "5.0";

    bodyPane = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 rounded-3xl border th-card p-5 sm:p-6">
          <div class="flex items-center justify-between pb-3 mb-4 border-b th-border">
            <h3 class="font-bold text-base sm:text-lg">${editing ? "✏️ Đang sửa Bộ truyện" : "📚 Tạo Bộ truyện mới (Gắn bìa & mở chấm sao)"}</h3>
            ${editing ? `<button type="button" onclick="app.cancelEditSeries()" class="px-3 py-1 rounded-xl border th-border th-subtle text-xs">Hủy sửa</button>` : ""}
          </div>
          <form onsubmit="app.saveSeries(event)" class="space-y-3.5 text-xs sm:text-sm">
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
              <div class="sm:col-span-4 flex flex-col items-center gap-2">
                <div id="ser-cover-preview-box">
                  ${renderBookCoverHTML(previewTitle, previewCover, "BÌA 2:3", `<span class="absolute bottom-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-lg bg-black/65 text-amber-300 font-mono text-[10px] font-bold">★ ${previewAvg}</span>`, "w-28 sm:w-32")}
                </div>
                <p id="ser-cover-size-info" class="text-[10.5px] th-text-muted text-center">${esc(state.draftCoverInfo || (previewCover ? "Đã có ảnh bìa" : "Dùng bìa mặc định Xanh–Hồng"))}</p>
              </div>

              <div class="sm:col-span-8 space-y-3">
                <div>
                  <label class="block text-xs font-semibold mb-1 th-text-sec">Tên bộ truyện *</label>
                  <input id="ser-title" type="text" required value="${esc(editing ? editing.title : "")}" placeholder="Ví dụ: Gió Tháng Mười Một" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle" />
                </div>
                <div class="grid grid-cols-2 gap-2.5">
                  <div>
                    <label class="block text-xs font-semibold mb-1 th-text-sec">Tác giả</label>
                    <input id="ser-author" type="text" value="${esc(editing ? editing.author : (state.siteConfig.ownerName || "Minh Anh"))}" class="w-full px-3 py-2 rounded-xl border th-border th-subtle" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold mb-1 th-text-sec">Trạng thái</label>
                    <select id="ser-status" class="w-full px-3 py-2 rounded-xl border th-border th-subtle">
                      <option value="ongoing" ${!editing || editing.status === "ongoing" ? "selected" : ""}>Đang ra kỳ</option>
                      <option value="completed" ${editing && editing.status === "completed" ? "selected" : ""}>Đã hoàn thành</option>
                      <option value="hiatus" ${editing && editing.status === "hiatus" ? "selected" : ""}>Tạm nghỉ</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label class="block text-xs font-semibold mb-1 th-text-sec">Tải ảnh bìa (tự cắt 2:3 &amp; nén JPEG ≤ 64 KiB tương thích Safari)</label>
                  <input id="ser-cover-file" type="file" accept="image/*" onchange="app.handleCoverFileSelect(this)" class="block w-full text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:th-subtle" />
                </div>
                <div class="flex gap-2">
                  <input id="ser-cover-url" type="text" value="${esc(previewCover && !previewCover.startsWith("data:") ? previewCover : "")}" oninput="app.handleCoverUrlInput(this.value)" placeholder="Hoặc dán link ảnh ./covers/bia.jpg / https://..." class="flex-1 px-3 py-1.5 rounded-xl border th-border th-subtle font-mono text-[11px]" />
                  <button type="button" onclick="app.clearDraftCover()" class="px-2.5 py-1.5 rounded-xl border th-border th-subtle text-xs shrink-0" title="Xóa ảnh bìa">Xóa bìa</button>
                </div>
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Giới thiệu bộ truyện *</label>
              <textarea id="ser-summary" rows="2" required placeholder="Vài dòng mô tả chung về bộ truyện..." class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle">${esc(editing ? editing.summary : "")}</textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Hashtag bộ truyện (cách nhau dấu phẩy)</label>
              <input id="ser-tags" type="text" value="${esc(editing ? (editing.tags || []).join(", ") : "#nguyệt-san, #chữa-lành")}" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle font-mono text-xs" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl th-btn-primary font-semibold text-sm">
              ${editing ? "💾 Cập nhật Bộ truyện" : "✨ Tạo Bộ truyện lên Firestore"}
            </button>
          </form>
        </div>

        <div class="lg:col-span-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-bold text-base">📚 Bộ truyện trên Firestore (${state.firestoreSeries.length})</h3>
            ${state.firestoreSeries.length === 0 && state.firestoreStories.length === 0 ? `<button type="button" onclick="app.seedSampleData()" class="px-2.5 py-1 rounded-xl th-btn-primary text-[11px] font-semibold">☁️ Nạp bộ mẫu</button>` : ""}
          </div>
          <div class="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            ${
              state.firestoreSeries.length > 0
                ? state.firestoreSeries.map((ser) => {
                    const chs = getChaptersForSeries(ser);
                    const avg = ser.ratingCount > 0 ? (ser.ratingSum / ser.ratingCount).toFixed(1) : "—";
                    const confirmDel = state.pendingDeleteKey === `series:${ser.id}`;
                    return `
                      <div class="p-3.5 rounded-2xl border th-card flex gap-3">
                        ${renderBookCoverHTML(ser.title, ser.coverData, `${chs.length} kỳ`, "", "w-14")}
                        <div class="flex-1 min-w-0 space-y-1.5">
                          <div class="flex items-center justify-between gap-1">
                            <p class="font-serif font-bold text-sm truncate">${esc(ser.title)}</p>
                            <span class="font-mono text-xs font-bold th-star shrink-0">★ ${avg} (${ser.ratingCount || 0})</span>
                          </div>
                          <p class="font-mono text-[11px] th-text-muted">${chs.length} kỳ đã gộp • ${ser.status === "completed" ? "Hoàn thành" : "Đang ra"}</p>
                          <div class="flex flex-wrap items-center gap-1.5 pt-1">
                            <button type="button" onclick="app.openMergedSeries('${escJs(ser.id)}')" class="px-2.5 py-1 rounded-lg th-subtle th-blue text-[11px] font-semibold">📖 Xem gộp</button>
                            <button type="button" onclick="app.startEditSeries('${escJs(ser.id)}')" class="px-2.5 py-1 rounded-lg border th-border th-subtle text-[11px] font-semibold">✏️ Sửa</button>
                            <button type="button" onclick="app.deleteSeries('${escJs(ser.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold ${confirmDel ? "bg-rose-500 text-white" : "border th-border th-subtle-pink th-pink"}">${confirmDel ? "Xác nhận xóa?" : "🗑 Xóa"}</button>
                          </div>
                        </div>
                      </div>`;
                  }).join("")
                : `<div class="rounded-2xl border th-card p-6 text-center text-xs th-text-muted">Chưa có bộ truyện chính thức nào. Hãy tạo một Bộ truyện ở cột bên trái để tải ảnh bìa và bật chấm 1–5 sao nhé!</div>`
            }
          </div>
        </div>
      </div>`;
  } else if (sub === "stories") {
    const editing = state.editingStoryId ? state.firestoreStories.find((s) => s.id === state.editingStoryId) : null;
    bodyPane = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-7 rounded-3xl border th-card p-5 sm:p-6">
          <div class="flex items-center justify-between pb-3 mb-4 border-b th-border">
            <h3 class="font-bold text-base sm:text-lg">${editing ? "✏️ Sửa kỳ đăng lẻ" : "✍️ Đăng kỳ mới / Thêm chương vào Bộ truyện"}</h3>
            ${editing ? `<button type="button" onclick="app.cancelEditStory()" class="px-3 py-1 rounded-xl border th-border th-subtle text-xs">Hủy sửa</button>` : ""}
          </div>
          <form onsubmit="app.saveStory(event)" class="space-y-3.5 text-xs sm:text-sm">
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div class="sm:col-span-8">
                <label class="block text-xs font-semibold mb-1 th-text-sec">Thuộc Bộ truyện (để nút Gộp tự gom liền mạch)</label>
                <select id="st-series-id" class="w-full px-3 py-2 rounded-xl border th-border th-subtle">
                  <option value="">— Kỳ độc lập (không gắn bộ) —</option>
                  ${state.firestoreSeries.map((ser) => `<option value="${esc(ser.id)}" ${editing && editing.seriesId === ser.id ? "selected" : ""}>📚 ${esc(ser.title)}</option>`).join("")}
                </select>
              </div>
              <div class="sm:col-span-4">
                <label class="block text-xs font-semibold mb-1 th-text-sec">Thứ tự chương *</label>
                <input id="st-order" type="number" step="0.5" min="0" value="${editing && editing.chapterOrder !== undefined ? editing.chapterOrder : 1}" placeholder="1, 2, 2.5..." class="w-full px-3 py-2 rounded-xl border th-border th-subtle font-mono" />
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Số kỳ / Nguyệt san *</label>
                <input id="st-issue" type="text" required value="${esc(editing ? editing.issue : "Nguyệt san Số 01")}" placeholder="Nguyệt san Số 01" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle" />
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Tiêu đề kỳ / chương *</label>
                <input id="st-title" type="text" required value="${esc(editing ? editing.title : "")}" placeholder="Chương 1: ..." class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Tóm tắt ngắn *</label>
              <textarea id="st-summary" rows="2" required class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle">${esc(editing ? editing.summary : "")}</textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Hashtag (cách nhau dấu phẩy)</label>
              <input id="st-tags" type="text" value="${esc(editing ? (editing.tags || []).join(", ") : "#nguyệt-san, #chữa-lành")}" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle font-mono text-xs" />
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Nội dung đầy đủ * <span class="font-normal th-text-muted">(Gõ <code>## Tiêu đề phụ</code> hoặc <code>&gt; Trích dẫn</code>)</span></label>
              <textarea id="st-content" rows="9" required class="w-full px-3.5 py-2.5 rounded-xl border th-border th-subtle font-serif leading-relaxed">${esc(editing ? editing.content : "")}</textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Lời nhắn cuối chương</label>
              <textarea id="st-note" rows="2" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle">${esc(editing ? editing.authorNote : "")}</textarea>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl th-btn-primary font-semibold text-sm">
              ${editing ? "💾 Lưu chỉnh sửa" : "🚀 Xuất bản kỳ mới"}
            </button>
          </form>
        </div>

        <div class="lg:col-span-5 space-y-3">
          <h3 class="font-bold text-base">🗓️ Các kỳ đã đăng trên Firestore (${state.firestoreStories.length})</h3>
          <div class="space-y-2.5 max-h-[700px] overflow-y-auto pr-1">
            ${
              state.firestoreStories.length > 0
                ? state.firestoreStories.map((st) => {
                    const confirmDel = state.pendingDeleteKey === `story:${st.id}`;
                    return `
                      <div class="p-3.5 rounded-2xl border th-card space-y-1.5">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <span class="font-mono px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle-pink th-pink">${esc(st.issue)}</span>
                          ${st.series ? `<span class="px-2 py-0.5 rounded-full text-[10px] th-subtle th-blue">${esc(st.series)} (#${st.chapterOrder ?? "?"})</span>` : ""}
                        </div>
                        <p class="font-serif font-bold text-sm">${esc(st.title)}</p>
                        <div class="flex justify-end gap-2 pt-1.5 border-t th-border text-xs">
                          <button type="button" onclick="app.startEditStory('${escJs(st.id)}')" class="px-2.5 py-1 rounded-lg border th-border th-subtle font-semibold">✏️ Sửa / Gắn bộ</button>
                          <button type="button" onclick="app.deleteStory('${escJs(st.id)}')" class="px-2.5 py-1 rounded-lg font-semibold ${confirmDel ? "bg-rose-500 text-white" : "border th-border th-subtle-pink th-pink"}">${confirmDel ? "Bấm lại để xóa" : "🗑 Xóa"}</button>
                        </div>
                      </div>`;
                  }).join("")
                : `<div class="rounded-2xl border th-card p-6 text-center text-xs th-text-muted">Chưa có kỳ truyện nào trên Firestore.</div>`
            }
          </div>
        </div>
      </div>`;
  } else if (sub === "mailbox") {
    const list = state.mailbox.filter((m) => state.ownerMailFilter === "pending" ? !m.reply : (state.ownerMailFilter === "replied" ? Boolean(m.reply) : true));
    bodyPane = `
      <div class="space-y-4">
        <div class="inline-flex rounded-2xl border th-border th-subtle p-1 gap-1 text-xs font-semibold">
          <button type="button" onclick="app.setOwnerMailFilter('all')" class="px-3 py-1.5 rounded-xl ${state.ownerMailFilter === "all" ? "th-btn-primary" : "th-text-sec"}">Tất cả (${state.mailbox.length})</button>
          <button type="button" onclick="app.setOwnerMailFilter('pending')" class="px-3 py-1.5 rounded-xl ${state.ownerMailFilter === "pending" ? "th-btn-primary" : "th-text-sec"}">Chờ trả lời (${pendingMailCount})</button>
          <button type="button" onclick="app.setOwnerMailFilter('replied')" class="px-3 py-1.5 rounded-xl ${state.ownerMailFilter === "replied" ? "th-btn-primary" : "th-text-sec"}">Đã trả lời (${state.mailbox.length - pendingMailCount})</button>
        </div>
        <div class="space-y-3">
          ${
            list.length > 0
              ? list.map((m) => {
                  const confirmDel = state.pendingDeleteKey === `mail:${m.id}`;
                  return `
                    <div class="rounded-2xl border th-card p-4 space-y-2.5">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2"><span class="font-bold text-sm">${esc(m.senderName || "Ẩn danh")}</span><span class="font-mono px-2 py-0.5 rounded-full text-[10px] th-subtle th-blue">${esc(m.topic)}</span></div>
                        <button type="button" onclick="app.deleteMail('${escJs(m.id)}')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold ${confirmDel ? "bg-rose-500 text-white" : "border th-border th-subtle-pink th-pink"}">${confirmDel ? "Xác nhận xóa?" : "🗑 Xóa"}</button>
                      </div>
                      <p class="font-serif text-sm th-text-sec whitespace-pre-line">${esc(m.message)}</p>
                      <form onsubmit="app.sendOwnerReply(event, '${escJs(m.id)}')" class="pt-2 border-t th-border flex flex-col sm:flex-row gap-2">
                        <input id="reply-input-${esc(m.id)}" type="text" required value="${esc(m.reply || "")}" placeholder="Nhập câu trả lời công khai..." class="flex-1 px-3 py-2 rounded-xl border th-border th-subtle text-xs sm:text-sm" />
                        <button type="submit" class="px-4 py-2 rounded-xl th-btn-primary text-xs font-semibold shrink-0">👑 ${m.reply ? "Cập nhật" : "Trả lời"}</button>
                      </form>
                    </div>`;
                }).join("")
              : `<p class="text-sm th-text-muted text-center py-6">Không có thư trong mục này.</p>`
          }
        </div>
      </div>`;
  } else {
    const cfg = state.siteConfig;
    const ann = cfg.announcement || DEFAULT_SITE_CONFIG.announcement;
    bodyPane = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onsubmit="app.saveSiteConfig(event)" class="lg:col-span-7 space-y-5 text-xs sm:text-sm">
          <div class="rounded-3xl border th-card p-5 sm:p-6 space-y-3.5">
            <div class="flex items-center justify-between gap-2 pb-2 border-b th-border">
              <h3 class="font-bold text-base">📢 Thanh thông báo Trang chủ (Real-time)</h3>
              <label class="inline-flex items-center gap-2 cursor-pointer font-semibold text-xs">
                <input id="ann-enabled" type="checkbox" ${ann.enabled ? "checked" : ""} class="w-4 h-4" />
                <span>Hiển thị</span>
              </label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Sắc thái thông báo (chuẩn WCAG 4 giao diện)</label>
                <select id="ann-type" class="w-full px-3 py-2 rounded-xl border th-border th-subtle">
                  <option value="event" ${ann.type === "event" ? "selected" : ""}>✨ Sự kiện / Ra kỳ mới (Hồng nhấn)</option>
                  <option value="info" ${ann.type === "info" ? "selected" : ""}>☁️ Tin tức chung (Xanh lam)</option>
                  <option value="warning" ${ann.type === "warning" ? "selected" : ""}>🔔 Lưu ý / Lịch nghỉ (Vàng hổ phách)</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Nhãn ngắn (Badge)</label>
                <input id="ann-badge" type="text" maxlength="24" value="${esc(ann.badge || "Thông báo")}" placeholder="Kỳ mới / Lưu ý..." class="w-full px-3 py-2 rounded-xl border th-border th-subtle" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1 th-text-sec">Nội dung thanh thông báo</label>
              <input id="ann-text" type="text" maxlength="220" value="${esc(ann.text || "")}" placeholder="Ví dụ: Bộ Gió Tháng Mười Một vừa ra trọn bộ Kỳ 3, bấm gộp đọc ngay nhé!" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Chữ nút liên kết (tùy chọn)</label>
                <input id="ann-link-text" type="text" value="${esc(ann.linkText || "")}" placeholder="Đọc ngay →" class="w-full px-3 py-2 rounded-xl border th-border th-subtle" />
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Đích đến (#tab:ebooks, #series:ID, https://...)</label>
                <input id="ann-link-target" type="text" value="${esc(ann.linkTarget || "")}" placeholder="#tab:ebooks hoặc https://..." class="w-full px-3 py-2 rounded-xl border th-border th-subtle font-mono text-xs" />
              </div>
            </div>
            <label class="inline-flex items-center gap-2 cursor-pointer text-xs th-text-sec">
              <input id="ann-dismissible" type="checkbox" ${ann.dismissible !== false ? "checked" : ""} class="w-4 h-4" />
              <span>Cho phép độc giả bấm dấu ✕ ẩn tạm thông báo (tự hiện lại khi bạn đăng tin mới)</span>
            </label>
          </div>

          <div class="rounded-3xl border th-card p-5 sm:p-6 space-y-3.5">
            <h3 class="font-bold text-base pb-2 border-b th-border">🎵 Nhạc tự động &amp; Lời chào Trang chủ</h3>
            <div class="space-y-2 p-3.5 rounded-2xl border th-border th-subtle text-xs">
              <label class="flex items-center gap-2 cursor-pointer font-medium"><input id="cfg-music-enabled" type="checkbox" ${cfg.musicEnabled ? "checked" : ""} class="w-4 h-4" /><span>Bật trình phát nhạc trên toàn web</span></label>
              <label class="flex items-center gap-2 cursor-pointer font-medium"><input id="cfg-auto-xmas" type="checkbox" ${cfg.autoPlayChristmas ? "checked" : ""} class="w-4 h-4" /><span>🎄 Tự động bật nhạc dịp Giáng Sinh (23/12 – 25/12)</span></label>
              <label class="flex items-center gap-2 cursor-pointer font-medium"><input id="cfg-auto-year" type="checkbox" ${cfg.autoPlayAllYear ? "checked" : ""} class="w-4 h-4" /><span>☁️ Tự động kích hoạt nhạc nền quanh năm</span></label>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Giai điệu mặc định</label>
                <select id="cfg-track" class="w-full px-3 py-2 rounded-xl border th-border th-subtle">
                  <option value="christmas" ${cfg.selectedTrack === "christmas" ? "selected" : ""}>🎄 Đêm Giáng Sinh</option>
                  <option value="spring" ${cfg.selectedTrack === "spring" ? "selected" : ""}>🌸 Mưa Xuân</option>
                  <option value="summer" ${cfg.selectedTrack === "summer" ? "selected" : ""}>☀️ Gió Biển Hạ</option>
                  <option value="autumn" ${cfg.selectedTrack === "autumn" ? "selected" : ""}>🍁 Đêm Thu</option>
                  <option value="custom-mp3" ${cfg.selectedTrack === "custom-mp3" ? "selected" : ""}>🎧 Link .MP3 riêng bên dưới</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-semibold mb-1 th-text-sec">Âm lượng (<span id="cfg-vol-label">${Math.round((cfg.volume ?? 0.45) * 100)}%</span>)</label>
                <input id="cfg-vol" type="range" min="0.1" max="1" step="0.05" value="${cfg.volume ?? 0.45}" oninput="document.getElementById('cfg-vol-label').textContent=Math.round(this.value*100)+'%'" class="w-full mt-2" />
              </div>
            </div>
            <input id="cfg-mp3" type="text" value="${esc(cfg.customMp3Url || "")}" placeholder="Link file .mp3 riêng (vd: ./nhac-chill.mp3 hoặc https://...)" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle font-mono text-xs" />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input id="cfg-owner-name" type="text" required value="${esc(cfg.ownerName || "Minh Anh")}" placeholder="Bút danh Chủ web" class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle" />
              <button type="button" onclick="app.testCurrentTrackConfig()" class="py-2 rounded-xl border th-border th-subtle-pink th-pink font-semibold text-xs">▶ Nghe thử nhạc đang chọn</button>
            </div>
            <textarea id="cfg-tagline" rows="2" required class="w-full px-3.5 py-2 rounded-xl border th-border th-subtle font-serif">${esc(cfg.siteTagline)}</textarea>
            <button type="submit" class="w-full py-2.5 rounded-xl th-btn-primary font-semibold text-sm">💾 Lưu toàn bộ Thông báo &amp; Cài đặt</button>
          </div>
        </form>

        <div class="lg:col-span-5 space-y-4 text-xs">
          <div class="rounded-3xl border th-card p-5 space-y-2.5">
            <h4 class="font-bold text-sm">🎧 4 Giai điệu tích hợp sẵn</h4>
            ${BUILTIN_TRACKS.map((t) => `<div class="flex items-center justify-between p-2.5 rounded-xl border th-border th-subtle"><div><p class="font-semibold">${esc(t.title)}</p><p class="text-[11px] th-text-muted">${esc(t.subtitle)}</p></div><button type="button" onclick="app.playSpecificTrack('${t.id}')" class="px-3 py-1 rounded-lg th-card border th-border th-blue font-semibold">▶ Nghe</button></div>`).join("")}
          </div>

          <details class="rounded-3xl border th-card p-5 space-y-2.5">
            <summary class="font-bold text-sm cursor-pointer select-none">🔒 Công cụ bảo mật Firestore Rules v2 (Nhấn để mở)</summary>
            <p class="th-text-muted pt-2 leading-relaxed">Gồm bảng <code>series</code>, đánh giá 1–5 sao chống gian lận, chặn giả mạo phản hồi ở <code>mailbox</code>, quyền cho bình luận/cảm xúc (<code>chapterEngagement</code>) và tủ sách (<code>readerProfiles</code>). Hãy so với Rules đang chạy trước khi Publish.</p>
            <button type="button" onclick="app.copyRulesSnippet()" class="w-full py-2 rounded-xl th-btn-primary font-semibold">📋 Sao chép mã Rules v2</button>
          </details>
        </div>
      </div>`;
  }

  return `
    <div class="space-y-5 fade-view">
      <div class="rounded-3xl border th-card p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 ethereal-frame">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-11 h-11 rounded-2xl th-btn-primary flex items-center justify-center text-xl shrink-0">👑</div>
          <div class="min-w-0">
            <h2 class="font-serif text-lg sm:text-2xl font-bold truncate">Phòng Chủ Web</h2>
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-[11px] th-text-muted truncate">${esc(state.ownerUser.email)}</span>
              ${emailVerified ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-semibold th-ok-pill">✓ Đã xác minh</span>` : `<button type="button" onclick="app.sendOwnerVerificationEmail()" class="px-2 py-0.5 rounded-full text-[10px] font-semibold th-subtle-pink th-pink hover:underline">Gửi email xác minh</button>`}
            </div>
          </div>
        </div>
        <button type="button" onclick="app.ownerLogout()" class="px-4 py-2 rounded-xl border th-border th-subtle text-xs font-semibold hover:opacity-80">Đăng xuất</button>
      </div>

      ${rulesHelperHtml}

      <div class="flex flex-wrap gap-2 text-xs sm:text-sm font-semibold">
        <button type="button" onclick="app.setOwnerSubTab('series')" class="px-3.5 py-2 rounded-2xl ${sub === "series" ? "th-btn-primary" : "border th-border th-card th-text-sec"}">📚 Bộ truyện &amp; Bìa</button>
        <button type="button" onclick="app.setOwnerSubTab('stories')" class="px-3.5 py-2 rounded-2xl ${sub === "stories" ? "th-btn-primary" : "border th-border th-card th-text-sec"}">✍️ Đăng Kỳ mới</button>
        <button type="button" onclick="app.setOwnerSubTab('mailbox')" class="px-3.5 py-2 rounded-2xl ${sub === "mailbox" ? "th-btn-primary" : "border th-border th-card th-text-sec"}">📮 Hòm thư ${pendingMailCount > 0 ? `<span class="ml-1 font-mono px-1.5 py-0.5 rounded-full bg-white/25 text-[10px]">${pendingMailCount}</span>` : ""}</button>
        <button type="button" onclick="app.setOwnerSubTab('settings')" class="px-3.5 py-2 rounded-2xl ${sub === "settings" ? "th-btn-primary" : "border th-border th-card th-text-sec"}">📢 Thông báo &amp; Nhạc</button>
      </div>

      ${bodyPane}
    </div>`;
}

// Giữ lại skeleton gốc trong index.html để dùng khi dữ liệu chưa về
const SKELETON_HTML = document.getElementById("app-main").innerHTML;

// Dữ liệu real-time vẽ lại trang: giữ nguyên chữ đang gõ dở và con trỏ
function captureDraft(main) {
  const fields = [];
  main.querySelectorAll("input[id], textarea[id], select[id]").forEach((el) => {
    if (el.type === "file") return;
    if (el.type === "checkbox") {
      if (el.checked !== el.defaultChecked) fields.push({ id: el.id, checked: el.checked });
      return;
    }
    let initial = el.defaultValue;
    if (el.tagName === "SELECT") {
      const def = Array.from(el.options).find((o) => o.defaultSelected) || el.options[0];
      initial = def ? def.value : "";
    }
    if (el.value !== initial) fields.push({ id: el.id, value: el.value });
  });
  const active = document.activeElement;
  const focus = active && active.id && main.contains(active)
    ? { id: active.id, start: active.selectionStart, end: active.selectionEnd }
    : null;
  return { fields, focus };
}

function restoreDraft(main, draft) {
  draft.fields.forEach((f) => {
    const el = document.getElementById(f.id);
    if (!el || !main.contains(el)) return;
    if (f.checked !== undefined) el.checked = f.checked;
    else el.value = f.value;
  });
  if (!draft.focus) return;
  const el = document.getElementById(draft.focus.id);
  if (!el || !main.contains(el)) return;
  el.focus({ preventScroll: true });
  try { el.setSelectionRange(draft.focus.start, draft.focus.end); } catch {}
}

function renderApp({ keepDraft = true } = {}) {
  updateNavCounts();
  const main = document.getElementById("app-main");
  const waiting = !(state.seriesLoaded && state.storiesLoaded) && (state.tab === "stories" || state.tab === "ebooks");
  if (waiting) {
    if (main.dataset.view) main.innerHTML = SKELETON_HTML;
    delete main.dataset.view;
    return;
  }
  const view = [state.tab, state.ownerSubTab, state.editingSeriesId, state.editingStoryId, isOwnerAuthenticated()].join("|");
  const draft = keepDraft && main.dataset.view === view ? captureDraft(main) : null;
  if (state.tab === "stories") main.innerHTML = renderStoriesTab();
  else if (state.tab === "ebooks") main.innerHTML = renderEbooksTab();
  else if (state.tab === "mailbox") main.innerHTML = renderMailboxTab();
  else if (state.tab === "profile") main.innerHTML = renderProfileTab();
  else if (state.tab === "owner") main.innerHTML = renderOwnerTab();
  main.dataset.view = view;
  if (draft) restoreDraft(main, draft);
}

// =========================================================================
// 12. TRÌNH ĐỌC TRUYỆN (HỖ TRỢ ĐỌC GỘP TRỌN BỘ LIỀN MẠCH + MỤC LỤC + 7 PHÔNG)
// =========================================================================
function applyReaderTypography() {
  const f = READER_FONTS[state.readerFont] || READER_FONTS.lora;
  ensureFontLoaded(state.readerFont);
  const prose = document.getElementById("reader-body-prose");
  if (!prose) return;
  prose.style.fontFamily = f.css;
  prose.style.fontSize = `${Math.round(state.fontSize * f.scale * 10) / 10}px`;
  prose.style.lineHeight = String(state.lineHeight);
  document.getElementById("reader-font-select").value = state.readerFont;
  document.getElementById("reader-fs-label").textContent = `${state.fontSize}px`;
  document.getElementById("reader-lh-btn").textContent = `↕ ${state.lineHeight}`;
}

function renderReaderModalContent() {
  const { mode, id } = state.reader;
  const tocToggleBtn = document.getElementById("reader-toc-toggle-btn");
  const tocDrawer = document.getElementById("reader-toc-drawer");
  const tocList = document.getElementById("reader-toc-list");
  const headerArea = document.getElementById("reader-header-area");
  const proseArea = document.getElementById("reader-body-prose");
  const footerArea = document.getElementById("reader-footer-area");
  if (mode === "series") {
    const ser = getVisibleSeries().find((s) => s.id === id);
    if (!ser) return;
    const chs = getChaptersForSeries(ser);
    state.reader.chapters = chs;
    const totalWords = chs.reduce((a, c) => a + countWords(c.content), 0);

    document.getElementById("reader-top-title").textContent = ser.title;
    document.getElementById("reader-top-meta").textContent = `Trọn bộ gộp liền mạch • ${chs.length} kỳ • ${totalWords.toLocaleString("vi-VN")} chữ`;
    tocToggleBtn.classList.remove("hidden");
    tocDrawer.classList.toggle("hidden", !state.reader.tocOpen);

    tocList.innerHTML = chs.map((ch, idx) => `
      <button
        type="button"
        onclick="app.jumpToMergedChapter(${idx})"
        class="w-full text-left px-3 py-2 rounded-xl border th-border th-subtle hover:opacity-85 transition-opacity block">
        <span class="font-mono text-[10px] th-pink font-semibold block">${esc(ch.issue || `Phần ${idx + 1}`)}</span>
        <span class="font-medium line-clamp-2">${esc(ch.title)}</span>
      </button>`).join("");

    headerArea.innerHTML = `
      <div class="flex flex-col items-center gap-4">
        ${renderBookCoverHTML(ser.title, ser.coverData, "TRỌN BỘ", "", "w-28 sm:w-36")}
        <div class="space-y-1.5">
          <span class="font-mono px-3 py-1 rounded-full text-[11px] font-semibold th-btn-primary">📖 Bản gộp trọn bộ • ${chs.length} kỳ</span>
          <h1 class="font-serif text-2xl sm:text-4xl font-bold leading-snug pt-1">${esc(ser.title)}</h1>
          <p class="text-xs sm:text-sm th-text-muted">Tác giả: ${esc(ser.author || state.siteConfig.ownerName)} • ${totalWords.toLocaleString("vi-VN")} chữ</p>
          <p class="font-serif italic text-xs sm:text-sm th-text-sec max-w-xl mx-auto pt-1">${esc(ser.summary)}</p>
        </div>
      </div>`;

    proseArea.innerHTML = chs.map((ch, idx) => {
      const blocksHtml = parseStoryBlocks(ch.content).map((b) => {
        if (b.type === "h2") return `<h2>${esc(b.text)}</h2>`;
        if (b.type === "quote") return `<blockquote>“${esc(b.text)}”</blockquote>`;
        return `<p>${esc(b.text)}</p>`;
      }).join("");
      const noteHtml = ch.authorNote && ch.authorNote.trim()
        ? `<div class="mt-5 p-4 rounded-2xl border th-border th-subtle-pink text-xs sm:text-sm"><p class="font-bold th-pink mb-1">💌 Lời nhắn cuối ${esc(ch.issue || `kỳ ${idx + 1}`)}</p><p class="th-text-sec whitespace-pre-line">${esc(ch.authorNote.trim())}</p></div>`
        : "";
      return `
        <section id="merged-ch-${idx}" class="${idx > 0 ? "mt-12 pt-10 border-t-2 border-dashed th-border" : ""}">
          <div class="mb-5 text-center">
            <span class="font-mono text-[11px] px-2.5 py-0.5 rounded-full th-subtle-pink th-pink font-semibold">${esc(ch.issue || `Kỳ ${idx + 1}`)}</span>
            <h2 class="!mt-2 !mb-1 !text-center !text-xl sm:!text-2xl" style="color: var(--text-main);">${esc(ch.title)}</h2>
          </div>
          ${blocksHtml}
          ${noteHtml}
        </section>`;
    }).join("");

    footerArea.innerHTML = `
      <div class="rounded-2xl border th-border th-card p-5 text-center space-y-3">
        <p class="font-bold text-sm">Bạn thấy bộ truyện "${esc(ser.title)}" thế nào?</p>
        <div class="flex justify-center">${renderStarRatingHTML(ser, false)}</div>
      </div>
      <div class="flex flex-wrap items-center justify-center gap-2.5">
        <button type="button" onclick="app.exportMergedSeries('${escJs(ser.id)}', 'PDF')" class="px-4 py-2.5 rounded-xl th-btn-primary text-xs sm:text-sm font-semibold">📥 Xuất gộp trọn bộ (.PDF)</button>
        <button type="button" onclick="app.exportMergedSeries('${escJs(ser.id)}', 'EPUB')" class="px-4 py-2.5 rounded-xl border th-border th-subtle-pink th-pink text-xs sm:text-sm font-semibold hover:opacity-85">📥 Xuất gộp (.EPUB 3)</button>
      </div>`;

    const saved = state.profile.bookmarks.includes(`series:${ser.id}`);
    document.getElementById("reader-bookmark-btn").textContent = saved ? "💖" : "🔖";
    saveLastRead("series", ser.id, ser.title, `Trọn bộ (${chs.length} kỳ)`);
  } else {
    const st = getVisibleStories().find((s) => s.id === id);
    if (!st) return;
    const parentSer = getVisibleSeries().find((s) => s.id === st.seriesId || (!st.seriesId && st.series && normalizeVN(s.title) === normalizeVN(st.series)));

    document.getElementById("reader-top-title").textContent = st.title;
    document.getElementById("reader-top-meta").textContent = `${st.issue || "Kỳ lẻ"}${st.series ? ` • ${st.series}` : ""}`;
    tocToggleBtn.classList.add("hidden");
    tocDrawer.classList.add("hidden");

    headerArea.innerHTML = `
      <div class="space-y-2.5">
        <div class="flex flex-wrap items-center justify-center gap-2">
          ${st.series ? `<span class="px-3 py-1 rounded-full text-[11px] font-semibold th-subtle th-blue">${esc(st.series)}</span>` : ""}
          <span class="px-3 py-1 rounded-full text-[11px] font-semibold th-subtle-pink th-pink">${esc(st.issue || "Nguyệt san")}</span>
        </div>
        <h1 class="font-serif text-2xl sm:text-4xl font-bold leading-snug">${esc(st.title)}</h1>
        <p class="text-xs sm:text-sm th-text-muted">${countWords(st.content)} chữ • ${(st.tags || []).join(" ")} • ${formatDateShortVN(st.updatedAt || st.createdAt)}</p>
      </div>`;

    proseArea.innerHTML = parseStoryBlocks(st.content).map((b) => {
      if (b.type === "h2") return `<h2>${esc(b.text)}</h2>`;
      if (b.type === "quote") return `<blockquote>“${esc(b.text)}”</blockquote>`;
      return `<p>${esc(b.text)}</p>`;
    }).join("") + (st.authorNote && st.authorNote.trim()
      ? `<div class="mt-8 p-4 rounded-2xl border th-border th-subtle-pink text-xs sm:text-sm"><p class="font-bold th-pink mb-1">💌 Lời nhắn của tác giả</p><p class="th-text-sec whitespace-pre-line">${esc(st.authorNote.trim())}</p></div>`
      : "");

    footerArea.innerHTML = `
      ${parentSer ? `<div class="rounded-2xl border th-border th-card p-4 text-center space-y-2.5"><p class="text-xs font-semibold th-blue">Thuộc bộ: ${esc(parentSer.title)}</p><div class="flex justify-center">${renderStarRatingHTML(parentSer, false)}</div><button type="button" onclick="app.openMergedSeries('${escJs(parentSer.id)}')" class="px-4 py-2 rounded-xl th-btn-primary text-xs font-semibold">📖 Gộp đọc liền mạch cả bộ</button></div>` : ""}
      <div class="flex flex-wrap items-center justify-center gap-2.5">
        <button type="button" onclick="app.exportSingleStory('${escJs(st.id)}', 'PDF')" class="px-4 py-2 rounded-xl th-btn-primary text-xs font-semibold">📥 Tải kỳ này (.PDF)</button>
        <button type="button" onclick="app.exportSingleStory('${escJs(st.id)}', 'EPUB')" class="px-4 py-2 rounded-xl border th-border th-subtle-pink th-pink text-xs font-semibold">📥 Tải (.EPUB 3)</button>
      </div>`;

    const saved = state.profile.bookmarks.includes(st.id);
    document.getElementById("reader-bookmark-btn").textContent = saved ? "💖" : "🔖";
    saveLastRead("story", st.id, st.title, st.issue || "Kỳ lẻ");
  }

  applyReaderTypography();
}

// =========================================================================
// 12b. VỊ TRÍ CUỘN, DEEP LINK / NÚT BACK, CHẾ ĐỘ TẬP TRUNG, CHUYỂN KỲ
// =========================================================================
const SCROLL_KEY = "tg_scroll_positions";
let scrollSaveTimer = null;
let pendingScroll = null;
let suppressScrollSave = false;

function typographySignature() {
  return [state.readerFont, state.fontSize, state.lineHeight, window.innerWidth].join("|");
}

function getSavedScroll(mode, id) {
  const all = loadLS(SCROLL_KEY, {}) || {};
  return all[`${mode}:${id}`] || null;
}

function captureScroll() {
  if (!state.reader.open || suppressScrollSave) return;
  const box = document.getElementById("reader-scroll-container");
  const max = box.scrollHeight - box.clientHeight;
  pendingScroll = {
    key: `${state.reader.mode}:${state.reader.id}`,
    data: {
      top: Math.round(box.scrollTop),
      ratio: max > 0 ? Math.min(1, box.scrollTop / max) : 0,
      sig: typographySignature(),
      updatedAt: Date.now()
    }
  };
}

function flushScroll() {
  clearTimeout(scrollSaveTimer);
  if (!pendingScroll) return;
  const all = loadLS(SCROLL_KEY, {}) || {};
  all[pendingScroll.key] = pendingScroll.data;
  // Chỉ giữ 80 vị trí mới nhất để localStorage không phình mãi
  const trimmed = Object.fromEntries(
    Object.entries(all).sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0)).slice(0, 80)
  );
  saveLS(SCROLL_KEY, trimmed);
  pendingScroll = null;
}

function scheduleScrollSave() {
  captureScroll();
  clearTimeout(scrollSaveTimer);
  scrollSaveTimer = setTimeout(flushScroll, 350);
}

function positionReader(restore) {
  const box = document.getElementById("reader-scroll-container");
  const key = `${state.reader.mode}:${state.reader.id}`;
  const saved = restore ? getSavedScroll(state.reader.mode, state.reader.id) : null;
  let applied = 0;
  suppressScrollSave = true;

  const apply = () => {
    let top = 0;
    if (saved) {
      const max = box.scrollHeight - box.clientHeight;
      top = saved.sig === typographySignature() ? saved.top : Math.round(saved.ratio * max);
    }
    box.scrollTop = top;
    applied = box.scrollTop;
    app.updateReaderProgress();
  };

  apply();
  // Phông chữ nạp lười làm đổi chiều cao bài: canh lại nếu người đọc chưa tự cuộn
  if (saved && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (state.reader.open && key === `${state.reader.mode}:${state.reader.id}` && Math.abs(box.scrollTop - applied) < 2) apply();
    });
  }
  requestAnimationFrame(() => requestAnimationFrame(() => { suppressScrollSave = false; }));
}

function parseReaderParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("series")) return { mode: "series", id: params.get("series") };
  if (params.get("story")) return { mode: "story", id: params.get("story") };
  return null;
}

function buildReaderUrl(mode = null, id = null) {
  const url = new URL(window.location.href);
  url.searchParams.delete("story");
  url.searchParams.delete("series");
  if (mode) url.searchParams.set(mode, id);
  return url.pathname + url.search + url.hash;
}

function syncReaderHistory(mode, id, wasOpen) {
  try {
    const url = buildReaderUrl(mode, id);
    if (wasOpen) {
      const pushed = Boolean(history.state && history.state.tgPushed);
      history.replaceState({ tgReader: true, tgPushed: pushed }, "", url);
    } else {
      history.pushState({ tgReader: true, tgPushed: true }, "", url);
    }
  } catch (err) {
    console.warn("history:", err);
  }
}

function setToolbarHidden(hidden) {
  const toolbar = document.getElementById("reader-toolbar");
  const box = document.getElementById("reader-scroll-container");
  state.toolbarHidden = hidden;
  toolbar.style.transition = "margin-top 0.22s ease";
  toolbar.style.marginTop = hidden ? `-${toolbar.offsetHeight}px` : "";
  toolbar.toggleAttribute("inert", hidden);
  box.style.paddingTop = hidden ? "calc(1.75rem + env(safe-area-inset-top, 0px))" : "";
}

function openReader(mode, id, { restore = false, fromHistory = false } = {}) {
  let chapters = [];
  if (mode === "series") {
    const ser = getVisibleSeries().find((s) => s.id === id);
    if (!ser) {
      showToast("Không tìm thấy bộ truyện này, có thể đã bị gỡ.", true);
      return false;
    }
    chapters = getChaptersForSeries(ser);
    if (chapters.length === 0) {
      showToast("Bộ truyện này chưa có kỳ nào được đăng.");
      return false;
    }
  } else if (!getVisibleStories().some((s) => s.id === id)) {
    showToast("Không tìm thấy kỳ truyện này, có thể đã bị gỡ.", true);
    return false;
  }

  const wasOpen = state.reader.open;
  if (wasOpen) {
    captureScroll();
    flushScroll();
  }
  suppressScrollSave = true;
  closeAllPopups();

  state.reader = { open: true, mode, id, chapters, tocOpen: mode === "series" && window.innerWidth >= 1024 };
  renderReaderModalContent();
  const modal = document.getElementById("reader-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.getElementById("read-progress-wrap").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  setToolbarHidden(false);
  positionReader(restore);
  syncReaderExtras();
  if (!fromHistory) syncReaderHistory(mode, id, wasOpen);
  syncEffectsState();
  recordReadingActivity(1);
  return true;
}

function closeReaderUI() {
  captureScroll();
  flushScroll();
  state.reader.open = false;
  const modal = document.getElementById("reader-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.getElementById("read-progress-wrap").classList.add("hidden");
  document.body.style.overflow = "";
  setToolbarHidden(false);
  resetEngagement();
  syncEffectsState();
  renderApp();
}

// Mở đúng bài khi vào bằng link ?story=ID hoặc ?series=ID (chờ dữ liệu từ Firestore)
let pendingDeepLink = parseReaderParams();
function tryOpenDeepLink() {
  if (!pendingDeepLink || !state.seriesFromServer || !state.storiesFromServer) return;
  const target = pendingDeepLink;
  pendingDeepLink = null;
  if (state.reader.open) return;
  // Đưa URL về trang chủ trước rồi mới push, để nút Back đóng trình đọc thay vì rời web
  try { history.replaceState(null, "", buildReaderUrl()); } catch {}
  openReader(target.mode, target.id, { restore: true });
}

function goAdjacentChapter(step) {
  if (!state.reader.open) return;
  const endMsg = step > 0 ? "Đây là kỳ mới nhất rồi." : "Đây là kỳ đầu tiên rồi.";

  if (state.reader.mode === "series") {
    const box = document.getElementById("reader-scroll-container");
    const boxTop = box.getBoundingClientRect().top;
    let current = -1;
    state.reader.chapters.forEach((_, idx) => {
      const el = document.getElementById(`merged-ch-${idx}`);
      if (el && el.getBoundingClientRect().top - boxTop <= 90) current = idx;
    });
    const next = current + step;
    if (next >= state.reader.chapters.length) return showToast(endMsg);
    if (next < 0) return box.scrollTo({ top: 0, behavior: state.reducedMotion ? "auto" : "smooth" });
    app.jumpToMergedChapter(next);
    return;
  }

  const story = getVisibleStories().find((s) => s.id === state.reader.id);
  if (!story) return;
  const parent = getVisibleSeries().find((s) => s.id === story.seriesId || (!story.seriesId && story.series && normalizeVN(s.title) === normalizeVN(story.series)));
  const list = parent
    ? getChaptersForSeries(parent)
    : [...getVisibleStories()].filter((s) => !s.seriesId && !s.series).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const target = list[list.findIndex((s) => s.id === story.id) + step];
  if (!target) return showToast(endMsg);
  openReader("story", target.id);
}

// =========================================================================
// 13. API CÔNG KHAI GẮN VÀO WINDOW.APP
// =========================================================================
const app = {
  switchTab(tab, ownerSub = null) {
    if (tab === "owner" && !isOwnerRevealed()) return;
    setThemePopover(false);
    state.tab = tab;
    if (ownerSub) state.ownerSubTab = ownerSub;
    ["stories", "ebooks", "mailbox", "profile", "owner"].forEach((t) => {
      const dt = document.getElementById(`tab-${t}`);
      const mt = document.getElementById(`mob-tab-${t}`);
      if (dt) dt.classList.toggle("active", t === tab);
      if (mt) mt.classList.toggle("active", t === tab);
    });
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },

  setTheme,
  cycleTheme() {
    const next = THEME_ORDER[(THEME_ORDER.indexOf(state.theme) + 1) % THEME_ORDER.length];
    setTheme(next);
  },

  setSeasonOverride(val) {
    state.seasonOverride = val;
    try { localStorage.setItem("tg_season", val); } catch {}
    state.xmasHidden = false;
    applySeasonUI();
    initSeasonParticles();
    syncEffectsState();
    const active = getActiveSeason();
    showToast(val === "auto" ? `Tự động: ${SEASON_INFO[active].icon} ${SEASON_INFO[active].name}` : `Xem thử: ${SEASON_INFO[active].icon} ${SEASON_INFO[active].name}`);
    if (active === "christmas" && state.siteConfig.musicEnabled && state.siteConfig.autoPlayChristmas) {
      audioEngine.currentTrackId = state.siteConfig.customMp3Url ? "custom-mp3" : "christmas";
      startMusic();
    }
    if (state.tab === "stories") renderApp();
  },

  handleSearch(val) {
    state.searchQuery = val.trim();
    document.getElementById("clear-search-btn").classList.toggle("hidden", !state.searchQuery);
    document.getElementById("search-kbd-hint").classList.toggle("sm:inline-block", !state.searchQuery);
    if (state.tab !== "stories" && state.tab !== "ebooks") this.switchTab("stories");
    else renderApp();
  },
  clearSearch() {
    const inp = document.getElementById("global-search-input");
    if (inp) inp.value = "";
    this.handleSearch("");
  },
  selectTag(t) { state.activeTag = t; renderApp(); },
  handleEbookSearch(val) {
    state.ebookSearch = val;
    const box = document.getElementById("ebook-results");
    if (box) box.innerHTML = renderEbookResultsHTML();
  },
  selectEbookTag(t) { state.ebookTag = t; renderApp(); },

  dismissAnnouncement() {
    const ver = (state.siteConfig.announcement && state.siteConfig.announcement.versionId) || "ann_dismissed";
    state.dismissedAnnVersion = ver;
    try { localStorage.setItem("tg_dismissed_ann", ver); } catch {}
    document.getElementById("announcement-bar-wrap").classList.add("hidden");
  },
  handleInternalLink(hashTarget) {
    if (hashTarget.startsWith("#series:")) this.openMergedSeries(hashTarget.slice(8));
    else if (hashTarget.startsWith("#story:")) this.openSingleStory(hashTarget.slice(7));
    else if (hashTarget.startsWith("#tab:")) {
      const t = hashTarget.slice(5);
      if (["stories", "ebooks", "mailbox", "profile", "owner"].includes(t)) this.switchTab(t);
    }
  },

  async rateSeries(seriesId, rawScore) {
    const score = Math.min(5, Math.max(1, Math.round(Number(rawScore))));
    const ser = getVisibleSeries().find((s) => s.id === seriesId);
    if (!ser) return;
    if (ser.isSample || ser.isVirtual) {
      showToast("Bộ mẫu/ảo chưa lưu trên Firestore — Chủ web hãy tạo Bộ truyện trong Phòng Chủ Web để mở đánh giá sao thật nhé!");
      return;
    }
    if (!auth || !db) return showToast("Chưa kết nối được với Firebase.", true);

    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      const uid = auth.currentUser.uid;
      const seriesRef = doc(db, "series", seriesId);
      const voteRef = doc(db, "series", seriesId, "ratings", uid);

      await runTransaction(db, async (tx) => {
        const [seriesSnap, voteSnap] = await Promise.all([tx.get(seriesRef), tx.get(voteRef)]);
        if (!seriesSnap.exists()) throw new Error("Bộ truyện không tồn tại.");

        const curData = seriesSnap.data();
        const oldSum = Number(curData.ratingSum || 0);
        const oldCount = Number(curData.ratingCount || 0);

        let newSum, newCount;
        if (voteSnap.exists()) {
          const prevScore = Number(voteSnap.data().score || 0);
          newSum = oldSum - prevScore + score;
          newCount = oldCount;
        } else {
          newSum = oldSum + score;
          newCount = oldCount + 1;
        }

        tx.set(voteRef, { score, updatedAt: Date.now() });
        tx.update(seriesRef, { ratingSum: newSum, ratingCount: newCount });
      });

      state.profile.userRatings[seriesId] = score;
      saveLS("tg_reader_profile", state.profile);
      recordReadingActivity(1);
      showToast(`⭐ Cảm ơn bạn đã đánh giá ${score} sao cho "${ser.title}"!`);
      if (state.reader.open) {
        const box = document.getElementById("reader-scroll-container");
        const prevTop = box ? box.scrollTop : 0;
        renderReaderModalContent();
        if (box) box.scrollTop = prevTop;
      }
      renderApp();
    } catch (err) {
      handleFirestoreWriteError(err, "gửi đánh giá sao");
    }
  },

  openSingleStory(storyId) {
    openReader("story", storyId);
  },
  openMergedSeries(seriesId) {
    openReader("series", seriesId);
  },
  resumeLastRead() {
    const lr = state.profile.lastRead;
    if (lr) openReader(lr.mode === "series" ? "series" : "story", lr.id, { restore: true });
  },
  closeReader() {
    if (!state.reader.open) return;
    const pushed = Boolean(history.state && history.state.tgReader && history.state.tgPushed);
    closeReaderUI();
    if (pushed) history.back();
    else if (parseReaderParams()) history.replaceState(null, "", buildReaderUrl());
  },
  toggleReaderToc(forceState = null) {
    state.reader.tocOpen = forceState !== null ? forceState : !state.reader.tocOpen;
    document.getElementById("reader-toc-drawer").classList.toggle("hidden", !state.reader.tocOpen);
  },
  jumpToMergedChapter(idx) {
    const target = document.getElementById(`merged-ch-${idx}`);
    if (target) target.scrollIntoView({ behavior: state.reducedMotion ? "auto" : "smooth", block: "start" });
    if (window.innerWidth < 768) this.toggleReaderToc(false);
  },
  setReaderFont(fontKey) {
    if (!READER_FONTS[fontKey]) return;
    state.readerFont = fontKey;
    try { localStorage.setItem("tg_reader_font", fontKey); } catch {}
    applyReaderTypography();
  },
  adjustFontSize(delta) {
    state.fontSize = Math.min(26, Math.max(14, state.fontSize + delta));
    try { localStorage.setItem("tg_fs", String(state.fontSize)); } catch {}
    applyReaderTypography();
  },
  cycleLineHeight() {
    const idx = LINE_HEIGHTS.indexOf(state.lineHeight);
    state.lineHeight = LINE_HEIGHTS[(idx + 1) % LINE_HEIGHTS.length];
    try { localStorage.setItem("tg_reader_lh", String(state.lineHeight)); } catch {}
    applyReaderTypography();
  },
  updateReaderProgress() {
    const box = document.getElementById("reader-scroll-container");
    const bar = document.getElementById("read-progress-bar");
    if (!box || !bar) return;
    const max = box.scrollHeight - box.clientHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (box.scrollTop / max) * 100)) : 100;
    bar.style.width = `${pct}%`;
  },
  toggleBookmark(key) {
    const i = state.profile.bookmarks.indexOf(key);
    if (i >= 0) {
      state.profile.bookmarks.splice(i, 1);
      showToast("Đã bỏ đánh dấu khỏi kệ cá nhân.");
    } else {
      state.profile.bookmarks.unshift(key);
      showToast("💖 Đã lưu vào kệ cá nhân!");
    }
    saveLS("tg_reader_profile", state.profile);
    renderApp();
  },
  bookmarkCurrentReaderItem() {
    if (!state.reader.id) return;
    const key = state.reader.mode === "series" ? `series:${state.reader.id}` : state.reader.id;
    this.toggleBookmark(key);
    const box = document.getElementById("reader-scroll-container");
    const prevTop = box ? box.scrollTop : 0;
    renderReaderModalContent();
    if (box) box.scrollTop = prevTop;
  },

  exportMergedSeries(seriesId, fmt) {
    const ser = getVisibleSeries().find((s) => s.id === seriesId);
    if (!ser) return;
    const chs = getChaptersForSeries(ser);
    if (chs.length === 0) return showToast("Bộ truyện chưa có kỳ nào để xuất.");
    const book = {
      title: ser.title,
      author: ser.author || state.siteConfig.ownerName || "Thư giãn",
      issue: `Trọn bộ ${chs.length} kỳ`,
      summary: ser.summary || "",
      tags: ser.tags || [],
      coverData: ser.coverData || "",
      chapters: chs
    };
    if (fmt === "PDF") exportBookAsPdf(book);
    else exportBookAsEpub3(book);
  },
  exportSingleStory(storyId, fmt) {
    const st = getVisibleStories().find((s) => s.id === storyId);
    if (!st) return;
    const parentSer = getVisibleSeries().find((s) => s.id === st.seriesId || (!st.seriesId && st.series && normalizeVN(s.title) === normalizeVN(st.series)));
    const book = {
      title: st.title,
      author: (parentSer && parentSer.author) || state.siteConfig.ownerName || "Thư giãn",
      issue: st.issue || "Nguyệt san",
      summary: st.summary || "",
      tags: st.tags || [],
      coverData: parentSer ? parentSer.coverData || "" : "",
      chapters: [st]
    };
    if (fmt === "PDF") exportBookAsPdf(book);
    else exportBookAsEpub3(book);
  },

  togglePlayMusic(forcePlay = false) {
    audioEngine.userControlled = true;
    if (audioEngine.isPlaying && !forcePlay) stopMusic();
    else startMusic();
  },
  nextTrack() {
    const list = getPlaylist();
    audioEngine.currentTrackId = list[(list.findIndex((t) => t.id === audioEngine.currentTrackId) + 1) % list.length].id;
    if (audioEngine.isPlaying) startMusic(); else updateMusicUI();
  },
  prevTrack() {
    const list = getPlaylist();
    audioEngine.currentTrackId = list[(list.findIndex((t) => t.id === audioEngine.currentTrackId) - 1 + list.length) % list.length].id;
    if (audioEngine.isPlaying) startMusic(); else updateMusicUI();
  },
  setMusicVolume(v) {
    audioEngine.volume = parseFloat(v);
    if (audioEngine.gain) audioEngine.gain.gain.value = audioEngine.volume * 0.26;
    if (audioEngine.htmlAudio) audioEngine.htmlAudio.volume = audioEngine.volume;
  },
  toggleMusicDrawer() {
    if (!state.siteConfig.musicEnabled) return showToast("Chủ web đang tắt trình phát nhạc.");
    const open = !state.musicDrawerOpen;
    if (open) {
      setThemePopover(false);
      closeBookshelf();
    }
    setMusicDrawer(open);
  },
  playSpecificTrack(id) { audioEngine.userControlled = true; audioEngine.currentTrackId = id; startMusic(); },
  testCurrentTrackConfig() {
    const sel = document.getElementById("cfg-track").value;
    const mp3 = document.getElementById("cfg-mp3").value.trim();
    state.siteConfig.customMp3Url = mp3;
    audioEngine.currentTrackId = sel === "custom-mp3" && mp3 ? "custom-mp3" : (sel === "custom-mp3" ? "christmas" : sel);
    startMusic();
  },
  onChristmasTreeClick() {
    const wishes = [
      "🎄 Giáng Sinh an lành! Chúc bạn đọc truyện thật ấm áp bên tách trà nóng.",
      "✨ Tuyết rơi nhẹ ngoài cửa sổ, để Thư giãn mở bản Đêm Giáng Sinh nhé!",
      "🔔 Mong mùa lễ hội mang đến cho bạn thật nhiều bình yên."
    ];
    document.getElementById("xmas-wish-bubble").innerHTML = `<span class="th-text-sec">${wishes[Math.floor(Math.random() * wishes.length)]}</span>`;
    audioEngine.userControlled = true;
    audioEngine.currentTrackId = "christmas";
    startMusic();
  },
  hideChristmasWidget() {
    state.xmasHidden = true;
    document.getElementById("christmas-tree-widget").classList.add("hidden");
  },

  async submitMailbox(event) {
    event.preventDefault();
    if (!db) return showToast("Chưa kết nối Firestore.", true);
    const senderName = (document.getElementById("mb-name").value || "").trim().slice(0, 80) || "Ẩn danh";
    const topic = document.getElementById("mb-topic").value;
    const message = document.getElementById("mb-message").value.trim().slice(0, 2000);
    if (!message || state.mailSending) return;
    state.mailSending = true;
    const btn = document.getElementById("mb-submit-btn");
    if (btn) btn.disabled = true;
    let sent = false;
    try {
      await addDoc(collection(db, "mailbox"), {
        senderName, topic, message, createdAt: Date.now(), reply: "", repliedAt: null
      });
      sent = true;
      showToast("📮 Đã gửi thư góp ý thành công!");
    } catch (err) {
      handleFirestoreWriteError(err, "gửi thư góp ý");
    } finally {
      state.mailSending = false;
      if (state.tab === "mailbox") renderApp({ keepDraft: !sent });
    }
  },

  pickAvatarEmoji(em) { state.profile.avatarEmoji = em; state.profile.avatarUrl = ""; saveLS("tg_reader_profile", state.profile); renderApp(); },
  saveProfile(event) {
    event.preventDefault();
    state.profile.displayName = document.getElementById("pf-name").value.trim() || "Độc giả Thư giãn";
    state.profile.nickname = document.getElementById("pf-nick").value.trim().replace(/^@/, "") || "docgia";
    state.profile.bio = document.getElementById("pf-bio").value.trim();
    state.profile.avatarUrl = document.getElementById("pf-url").value.trim();
    saveLS("tg_reader_profile", state.profile);
    showToast("✨ Đã lưu hồ sơ cá nhân!");
    renderApp({ keepDraft: false });
  },

  async handleOwnerLogin(event) {
    event.preventDefault();
    if (!auth) return showToast("Lỗi Firebase Auth.", true);
    const email = document.getElementById("owner-email").value.trim();
    const pass = document.getElementById("owner-pass").value;
    const btn = document.getElementById("owner-login-btn");
    if (btn) { btn.disabled = true; btn.textContent = "Đang xác thực..."; }
    state.ownerLoginError = "";
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      if (!cred.user.email || cred.user.email.toLowerCase() !== OWNER_EMAIL.toLowerCase()) {
        await signOut(auth);
        state.ownerLoginError = "Tài khoản này không có quyền quản trị.";
        renderApp();
        return;
      }
      showToast("👑 Chào mừng Chủ web quay trở lại!");
    } catch (err) {
      state.ownerLoginError = "Email hoặc mật khẩu chưa chính xác. Vui lòng thử lại.";
      renderApp();
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🔐 Đăng nhập"; }
    }
  },
  async ownerLogout() {
    if (!auth) return;
    try {
      await signOut(auth);
      state.editingSeriesId = null; state.editingStoryId = null;
      showToast("Đã đăng xuất Phòng Chủ Web.");
    } catch (err) { showToast("Lỗi đăng xuất: " + err.message, true); }
  },
  async sendOwnerVerificationEmail() {
    if (!auth || !auth.currentUser || auth.currentUser.isAnonymous) return;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast("📧 Đã gửi email xác minh tới hộp thư Gmail của Chủ web!");
    } catch (err) {
      showToast("Không gửi được email xác minh: " + (err.message || ""), true);
    }
  },
  setOwnerSubTab(sub) { state.ownerSubTab = sub; renderApp(); },
  setOwnerMailFilter(f) { state.ownerMailFilter = f; renderApp(); },
  copyRulesSnippet() { copyTextSafe(buildFirestoreRulesSnippet(), "📋 Đã copy mã Rules v2 vào bộ nhớ tạm!"); },

  async handleCoverFileSelect(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      showToast("⏳ Đang cắt tỷ lệ 2:3 & nén JPEG...");
      const dataUrl = await compressBookCoverToJpeg(file);
      state.draftCoverData = dataUrl;
      const kb = (dataUrl.length / 1024).toFixed(1);
      state.draftCoverInfo = `JPEG 360×540 • ${kb} KiB (An toàn Spark)`;
      const urlInput = document.getElementById("ser-cover-url");
      if (urlInput) urlInput.value = "";
      const previewBox = document.getElementById("ser-cover-preview-box");
      if (previewBox) {
        const titleVal = (document.getElementById("ser-title") && document.getElementById("ser-title").value.trim()) || "Xem trước bìa";
        previewBox.innerHTML = renderBookCoverHTML(titleVal, dataUrl, "BÌA 2:3", `<span class="absolute bottom-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-lg bg-black/65 text-amber-300 font-mono text-[10px] font-bold">★ 5.0</span>`, "w-28 sm:w-32");
      }
      const infoEl = document.getElementById("ser-cover-size-info");
      if (infoEl) infoEl.textContent = state.draftCoverInfo;
      showToast(`✅ Đã nén ảnh bìa gọn còn ${kb} KiB!`);
    } catch (err) {
      showToast("Không thể đọc tệp ảnh này, hãy thử ảnh JPG/PNG khác.", true);
    }
  },
  handleCoverUrlInput(val) {
    const trimmed = val.trim();
    state.draftCoverData = trimmed || "__CLEAR__";
    state.draftCoverInfo = trimmed ? "Dùng ảnh từ đường dẫn URL" : "Dùng bìa mặc định Xanh–Hồng";
    const previewBox = document.getElementById("ser-cover-preview-box");
    if (previewBox) {
      const titleVal = (document.getElementById("ser-title") && document.getElementById("ser-title").value.trim()) || "Xem trước bìa";
      previewBox.innerHTML = renderBookCoverHTML(titleVal, trimmed, "BÌA 2:3", "", "w-28 sm:w-32");
    }
    const infoEl = document.getElementById("ser-cover-size-info");
    if (infoEl) infoEl.textContent = state.draftCoverInfo;
  },
  clearDraftCover() {
    state.draftCoverData = "__CLEAR__";
    state.draftCoverInfo = "Đã gỡ ảnh bìa (dùng bìa mặc định)";
    const f = document.getElementById("ser-cover-file"); if (f) f.value = "";
    const u = document.getElementById("ser-cover-url"); if (u) u.value = "";
    const previewBox = document.getElementById("ser-cover-preview-box");
    if (previewBox) previewBox.innerHTML = renderBookCoverHTML("Bìa mặc định", "", "BÌA 2:3", "", "w-28 sm:w-32");
    const infoEl = document.getElementById("ser-cover-size-info");
    if (infoEl) infoEl.textContent = state.draftCoverInfo;
  },

  startEditSeries(id) {
    state.editingSeriesId = id;
    state.draftCoverData = "";
    state.draftCoverInfo = "";
    renderApp();
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
  cancelEditSeries() {
    state.editingSeriesId = null;
    state.draftCoverData = "";
    state.draftCoverInfo = "";
    renderApp();
  },

  async saveSeries(event) {
    event.preventDefault();
    if (!isOwnerAuthenticated() || !db) return;
    const title = document.getElementById("ser-title").value.trim();
    const author = document.getElementById("ser-author").value.trim() || state.siteConfig.ownerName || "Minh Anh";
    const status = document.getElementById("ser-status").value;
    const summary = document.getElementById("ser-summary").value.trim();
    const tags = document.getElementById("ser-tags").value.split(",").map((t) => t.trim()).filter(Boolean).map((t) => (t.startsWith("#") ? t : "#" + t));

    const editId = state.editingSeriesId;
    const existing = editId ? state.firestoreSeries.find((s) => s.id === editId) : null;
    let coverData = existing ? (existing.coverData || "") : "";
    if (state.draftCoverData === "__CLEAR__") coverData = "";
    else if (state.draftCoverData) coverData = state.draftCoverData;

    const now = Date.now();
    try {
      if (editId) {
        await updateDoc(doc(db, "series", editId), {
          title, slug: slugify(title), author, status, summary,
          tags: tags.length ? tags : ["#nguyệt-san"],
          coverData, updatedAt: now
        });
        showToast("✅ Đã cập nhật Bộ truyện!");
      } else {
        await addDoc(collection(db, "series"), {
          title, slug: slugify(title), author, status, summary,
          tags: tags.length ? tags : ["#nguyệt-san"],
          coverData, coverAspect: "2:3",
          ratingSum: 0, ratingCount: 0,
          createdAt: now, updatedAt: now
        });
        showToast("✨ Đã tạo Bộ truyện mới! Giờ bạn có thể thêm các kỳ vào bộ này.");
      }
      state.editingSeriesId = null;
      state.draftCoverData = "";
      state.draftCoverInfo = "";
      state.showRulesHelper = false;
      renderApp({ keepDraft: false });
    } catch (err) {
      handleFirestoreWriteError(err, "lưu Bộ truyện");
    }
  },

  async deleteSeries(id) {
    if (!isOwnerAuthenticated() || !db) return;
    const key = `series:${id}`;
    if (state.pendingDeleteKey !== key) {
      state.pendingDeleteKey = key;
      clearTimeout(state.pendingDeleteTimer);
      state.pendingDeleteTimer = setTimeout(() => { state.pendingDeleteKey = null; if (state.tab === "owner") renderApp(); }, 4000);
      renderApp();
      return;
    }
    state.pendingDeleteKey = null;
    try {
      await deleteDoc(doc(db, "series", id));
      if (state.editingSeriesId === id) state.editingSeriesId = null;
      showToast("🗑 Đã xóa Bộ truyện (các kỳ lẻ vẫn còn trong mục Đăng Kỳ).");
    } catch (err) {
      handleFirestoreWriteError(err, "xóa Bộ truyện");
    }
  },

  async seedSampleData() {
    if (!isOwnerAuthenticated() || !db) return;
    try {
      const s0 = SAMPLE_SERIES[0];
      const serRef = await addDoc(collection(db, "series"), {
        title: s0.title, slug: slugify(s0.title), author: state.siteConfig.ownerName || "Minh Anh",
        summary: s0.summary, tags: s0.tags, status: "ongoing", coverData: "",
        coverAspect: "2:3", ratingSum: 0, ratingCount: 0, createdAt: Date.now(), updatedAt: Date.now()
      });
      for (const st of SAMPLE_STORIES) {
        await addDoc(collection(db, "stories"), {
          seriesId: serRef.id, series: s0.title, chapterOrder: st.chapterOrder,
          issue: st.issue, title: st.title, summary: st.summary, tags: st.tags,
          content: st.content, authorNote: st.authorNote, createdAt: Date.now() + st.chapterOrder * 1000, updatedAt: Date.now()
        });
      }
      state.showRulesHelper = false;
      showToast("☁️ Đã nạp bộ truyện mẫu lên Firestore!");
    } catch (err) {
      handleFirestoreWriteError(err, "nạp dữ liệu mẫu");
    }
  },

  startEditStory(id) { state.editingStoryId = id; renderApp(); window.scrollTo({ top: 0, behavior: "smooth" }); },
  cancelEditStory() { state.editingStoryId = null; renderApp(); },

  async saveStory(event) {
    event.preventDefault();
    if (!isOwnerAuthenticated() || !db) return;
    const seriesId = document.getElementById("st-series-id").value;
    const linkedSer = state.firestoreSeries.find((s) => s.id === seriesId);
    const chapterOrder = parseFloat(document.getElementById("st-order").value) || 1;
    const issue = document.getElementById("st-issue").value.trim();
    const title = document.getElementById("st-title").value.trim();
    const summary = document.getElementById("st-summary").value.trim();
    const content = document.getElementById("st-content").value.trim();
    const authorNote = document.getElementById("st-note").value.trim();
    const tags = document.getElementById("st-tags").value.split(",").map((t) => t.trim()).filter(Boolean).map((t) => (t.startsWith("#") ? t : "#" + t));

    const now = Date.now();
    const payload = {
      seriesId: linkedSer ? linkedSer.id : "",
      series: linkedSer ? linkedSer.title : "",
      chapterOrder, issue, title, summary,
      tags: tags.length ? tags : ["#nguyệt-san"],
      content, authorNote, updatedAt: now
    };

    try {
      if (state.editingStoryId) {
        await updateDoc(doc(db, "stories", state.editingStoryId), payload);
        showToast("✅ Đã cập nhật kỳ truyện!");
      } else {
        await addDoc(collection(db, "stories"), { ...payload, createdAt: now });
        showToast("🚀 Đã xuất bản kỳ mới lên web!");
      }
      if (linkedSer) {
        await updateDoc(doc(db, "series", linkedSer.id), { updatedAt: now });
      }
      state.editingStoryId = null;
      state.showRulesHelper = false;
      renderApp({ keepDraft: false });
    } catch (err) {
      handleFirestoreWriteError(err, "lưu kỳ truyện");
    }
  },

  async deleteStory(id) {
    if (!isOwnerAuthenticated() || !db) return;
    const key = `story:${id}`;
    if (state.pendingDeleteKey !== key) {
      state.pendingDeleteKey = key;
      clearTimeout(state.pendingDeleteTimer);
      state.pendingDeleteTimer = setTimeout(() => { state.pendingDeleteKey = null; if (state.tab === "owner") renderApp(); }, 4000);
      renderApp();
      return;
    }
    state.pendingDeleteKey = null;
    try {
      await deleteDoc(doc(db, "stories", id));
      if (state.editingStoryId === id) state.editingStoryId = null;
      showToast("🗑 Đã xóa kỳ truyện.");
    } catch (err) {
      handleFirestoreWriteError(err, "xóa kỳ truyện");
    }
  },

  async sendOwnerReply(event, mailId) {
    event.preventDefault();
    if (!isOwnerAuthenticated() || !db) return;
    const inp = document.getElementById(`reply-input-${mailId}`);
    const reply = (inp && inp.value || "").trim();
    if (!reply) return;
    try {
      await updateDoc(doc(db, "mailbox", mailId), { reply, repliedAt: Date.now() });
      state.showRulesHelper = false;
      showToast("👑 Đã gửi phản hồi công khai!");
    } catch (err) {
      handleFirestoreWriteError(err, "trả lời thư");
    }
  },

  async deleteMail(mailId) {
    if (!isOwnerAuthenticated() || !db) return;
    const key = `mail:${mailId}`;
    if (state.pendingDeleteKey !== key) {
      state.pendingDeleteKey = key;
      clearTimeout(state.pendingDeleteTimer);
      state.pendingDeleteTimer = setTimeout(() => { state.pendingDeleteKey = null; if (state.tab === "owner") renderApp(); }, 4000);
      renderApp();
      return;
    }
    state.pendingDeleteKey = null;
    try {
      await deleteDoc(doc(db, "mailbox", mailId));
      showToast("🗑 Đã xóa thư.");
    } catch (err) {
      handleFirestoreWriteError(err, "xóa thư");
    }
  },

  async saveSiteConfig(event) {
    event.preventDefault();
    if (!isOwnerAuthenticated() || !db) return;

    const prevAnn = state.siteConfig.announcement || {};
    const newAnnText = document.getElementById("ann-text").value.trim();
    const newAnnType = document.getElementById("ann-type").value;
    const changedAnn = newAnnText !== (prevAnn.text || "") || newAnnType !== (prevAnn.type || "");

    const nextCfg = {
      musicEnabled: document.getElementById("cfg-music-enabled").checked,
      autoPlayChristmas: document.getElementById("cfg-auto-xmas").checked,
      autoPlayAllYear: document.getElementById("cfg-auto-year").checked,
      selectedTrack: document.getElementById("cfg-track").value,
      customMp3Url: document.getElementById("cfg-mp3").value.trim(),
      volume: parseFloat(document.getElementById("cfg-vol").value),
      siteTagline: document.getElementById("cfg-tagline").value.trim(),
      ownerName: document.getElementById("cfg-owner-name").value.trim() || "Minh Anh",
      announcement: {
        enabled: document.getElementById("ann-enabled").checked,
        type: newAnnType,
        badge: document.getElementById("ann-badge").value.trim() || "Thông báo",
        text: newAnnText,
        linkText: document.getElementById("ann-link-text").value.trim(),
        linkTarget: document.getElementById("ann-link-target").value.trim(),
        dismissible: document.getElementById("ann-dismissible").checked,
        versionId: changedAnn ? `ann_${Date.now()}` : (prevAnn.versionId || `ann_${Date.now()}`)
      }
    };

    try {
      await setDoc(doc(db, "settings", "siteConfig"), nextCfg, { merge: true });
      state.showRulesHelper = false;
      renderApp({ keepDraft: false });
      showToast("💾 Đã lưu Thanh thông báo & Cấu hình nhạc thời gian thực!");
    } catch (err) {
      handleFirestoreWriteError(err, "lưu cấu hình");
    }
  }
};

window.app = app;

// =========================================================================
// 14. ẨN / HIỆN PHÒNG CHỦ WEB
// =========================================================================
function isOwnerRevealed() {
  return isOwnerAuthenticated() || window.location.hash === "#admin" || state.ownerSecretUnlocked;
}

function updateOwnerVisibility() {
  const show = isOwnerRevealed();
  ["tab-owner", "mob-tab-owner", "footer-owner-btn", "music-settings-btn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", !show);
  });
  const grid = document.getElementById("mobile-nav-grid");
  grid.classList.toggle("grid-cols-5", show);
  grid.classList.toggle("grid-cols-4", !show);
  if (!show && state.tab === "owner") app.switchTab("stories");
}

// =========================================================================
// 15. POPOVER GIAO DIỆN & ĐÓNG CÁC CỬA SỔ NỔI
// =========================================================================
function isThemePopoverOpen() {
  return !document.getElementById("theme-popover").classList.contains("hidden");
}

function setThemePopover(open) {
  document.getElementById("theme-popover").classList.toggle("hidden", !open);
  document.getElementById("theme-menu-btn").setAttribute("aria-expanded", String(open));
  if (open) {
    setMusicDrawer(false);
    closeBookshelf();
  }
}

function isBookshelfOpen() {
  return !document.getElementById("bookshelf-modal").classList.contains("hidden");
}

function openBookshelf() {
  setThemePopover(false);
  setMusicDrawer(false);
  const modal = document.getElementById("bookshelf-modal");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  renderBookshelfUI();
}

function closeBookshelf() {
  const modal = document.getElementById("bookshelf-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function closeAllPopups() {
  setThemePopover(false);
  closeBookshelf();
  setMusicDrawer(false);
}

// =========================================================================
// 16. NỀN ĐỌC RIÊNG (GIỮ NGUYÊN KHÓA thugian_reader_bg_theme)
// =========================================================================
const READER_BG_KEY = "thugian_reader_bg_theme";

function applyReaderBackground(theme) {
  const modal = document.getElementById("reader-modal");
  if (["light", "sepia", "dark"].includes(theme)) {
    modal.setAttribute("data-reader-theme", theme);
  } else {
    theme = "";
    modal.removeAttribute("data-reader-theme");
  }
  try {
    if (theme) localStorage.setItem(READER_BG_KEY, theme);
    else localStorage.removeItem(READER_BG_KEY);
  } catch {}
  document.querySelectorAll(".theme-dot").forEach((btn) => btn.classList.toggle("active", btn.dataset.setTheme === theme));
}

// =========================================================================
// 17. CẢM XÚC & BÌNH LUẬN CUỐI CHƯƠNG (chapterEngagement)
// =========================================================================
const googleProvider = auth ? new GoogleAuthProvider() : null;
let activeChapterKey = null;
let reactionsMap = {};

// Giữ NGUYÊN công thức cũ để không mất bình luận / cảm xúc đã có trên Firestore
function buildChapterKey() {
  const title = document.getElementById("reader-top-title").textContent || "";
  const meta = document.getElementById("reader-top-meta").textContent || "";
  const raw = `${title}_${meta}`.trim();
  if (!raw || raw === "_") return "";
  return encodeURIComponent(raw).replace(/%/g, "_").slice(0, 120);
}

function formatRelativeTime(ts) {
  if (!ts) return "Vừa xong";
  const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  if (mins < 1440) return `${Math.floor(mins / 60)} giờ trước`;
  return d.toLocaleDateString("vi-VN");
}

function getRealUser() {
  const u = auth && auth.currentUser;
  return u && !u.isAnonymous ? u : null;
}

async function signInWithGoogle() {
  if (!auth) {
    showToast("Chưa kết nối được với Firebase.", true);
    return false;
  }
  try {
    await signInWithPopup(auth, googleProvider);
    return true;
  } catch (err) {
    if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(err && err.code)) {
      console.warn("Google sign-in:", err);
      showToast("Không mở được cửa sổ đăng nhập Google. Hãy thử lại trong trình duyệt Safari/Chrome.", true);
    }
    return false;
  }
}

function renderReactions() {
  const counts = { heart: 0, cry: 0, wow: 0, laugh: 0 };
  Object.values(reactionsMap).forEach((t) => { if (counts[t] !== undefined) counts[t]++; });
  const user = getRealUser();
  const myReact = user ? reactionsMap[user.uid] : null;
  document.querySelectorAll("#reaction-bar .react-btn").forEach((btn) => {
    const t = btn.dataset.react;
    const c = btn.querySelector(".react-count");
    if (c) c.textContent = String(counts[t] || 0);
    btn.classList.toggle("is-active", myReact === t);
  });
}

function syncCommentAuthUI() {
  const user = getRealUser();
  document.getElementById("comment-login-prompt").hidden = Boolean(user);
  document.getElementById("comment-form").hidden = !user;
  renderReactions();
}

function setCommentListMessage(message) {
  document.getElementById("comment-count").textContent = "0";
  document.getElementById("comment-list").innerHTML = `<li class="text-xs th-text-muted text-center py-4">${esc(message)}</li>`;
}

function renderComments(comments) {
  const listEl = document.getElementById("comment-list");
  const countEl = document.getElementById("comment-count");
  if (!comments.length) {
    setCommentListMessage("Chưa có bình luận nào. Mở bát cảm nhận đầu tiên nhé!");
    return;
  }
  countEl.textContent = String(comments.length);
  const user = getRealUser();
  const isAdmin = Boolean(user && user.email === OWNER_EMAIL);

  listEl.innerHTML = comments.map((c) => {
    const canDel = Boolean(user && (user.uid === c.uid || isAdmin));
    const photo = typeof c.authorPhoto === "string" && /^(https:\/\/|\/)/.test(c.authorPhoto) ? c.authorPhoto : "/icon-192.png";
    return `
      <li class="flex gap-2.5 p-3 rounded-xl border th-border">
        <img src="${esc(photo)}" alt="" class="w-8 h-8 rounded-full object-cover shrink-0" loading="lazy" />
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 text-xs mb-1">
            <strong>${esc(c.authorName || "Độc giả")}</strong>
            ${c.isAuthor ? '<span class="author-badge">✍️ Tác giả</span>' : ""}
            <span class="th-text-muted">• ${esc(formatRelativeTime(c.createdAt))}</span>
            ${canDel ? `<button type="button" data-del-cmt="${esc(c.id)}" class="ml-auto text-red-500 hover:underline">Xóa</button>` : ""}
          </div>
          <p class="text-sm whitespace-pre-wrap break-words">${esc(c.text)}</p>
        </div>
      </li>`;
  }).join("");

  listEl.querySelectorAll("[data-del-cmt]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const key = activeChapterKey;
      if (!key || !confirm("Xóa bình luận này?")) return;
      try {
        await deleteDoc(doc(db, "chapterEngagement", key, "comments", btn.dataset.delCmt));
        await reloadComments(key);
      } catch (err) {
        handleFirestoreWriteError(err, "xóa bình luận");
      }
    });
  });
}

async function reloadComments(key) {
  const snap = await getDocs(query(collection(db, "chapterEngagement", key, "comments"), orderBy("createdAt", "desc"), limit(30)));
  if (key === activeChapterKey) renderComments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
}

function resetEngagement() {
  activeChapterKey = null;
  reactionsMap = {};
}

async function loadEngagementForKey(key) {
  if (!key || key === activeChapterKey) return;
  activeChapterKey = key;
  reactionsMap = {};
  document.getElementById("comment-input").value = "";
  document.getElementById("comment-char-count").textContent = "0 / 500";
  syncCommentAuthUI();
  if (!db) {
    setCommentListMessage("Chưa kết nối được với máy chủ bình luận.");
    return;
  }
  setCommentListMessage("Đang tải bình luận...");

  const [rRes, cRes] = await Promise.allSettled([
    getDoc(doc(db, "chapterEngagement", key)),
    getDocs(query(collection(db, "chapterEngagement", key, "comments"), orderBy("createdAt", "desc"), limit(30)))
  ]);
  if (key !== activeChapterKey) return; // người đọc đã chuyển sang chương khác

  if (rRes.status === "fulfilled" && rRes.value.exists()) {
    reactionsMap = rRes.value.data().byUser || {};
  }
  renderReactions();
  if (cRes.status === "fulfilled") {
    renderComments(cRes.value.docs.map((d) => ({ id: d.id, ...d.data() })));
  } else {
    setCommentListMessage("Chưa tải được bình luận. Vui lòng thử lại sau.");
  }
}

function syncReaderExtras() {
  updateReaderFollowBtn();
  loadEngagementForKey(buildChapterKey());
}

async function toggleReaction(type) {
  const key = activeChapterKey;
  if (!key || !db) return;
  if (!getRealUser() && !(await signInWithGoogle())) return;
  const user = getRealUser();
  if (!user || key !== activeChapterKey) return;
  const prev = reactionsMap[user.uid];
  const removing = prev === type;
  if (removing) delete reactionsMap[user.uid];
  else reactionsMap[user.uid] = type;
  renderReactions();
  try {
    await setDoc(doc(db, "chapterEngagement", key), {
      byUser: { [user.uid]: removing ? deleteField() : type }
    }, { merge: true });
  } catch (err) {
    if (key === activeChapterKey) {
      if (prev) reactionsMap[user.uid] = prev;
      else delete reactionsMap[user.uid];
      renderReactions();
    }
    handleFirestoreWriteError(err, "thả cảm xúc");
  }
}

async function submitComment(event) {
  event.preventDefault();
  const key = activeChapterKey;
  const user = getRealUser();
  const input = document.getElementById("comment-input");
  const text = input.value.trim().slice(0, 500);
  if (!user || !key || !db || !text) return;
  const submitBtn = document.getElementById("comment-submit-btn");
  submitBtn.disabled = true;
  try {
    await addDoc(collection(db, "chapterEngagement", key, "comments"), {
      uid: user.uid,
      authorName: user.displayName || "Độc giả Thư giãn",
      authorPhoto: user.photoURL || "/icon-192.png",
      isAuthor: user.email === OWNER_EMAIL,
      text,
      createdAt: serverTimestamp()
    });
    if (key === activeChapterKey) {
      input.value = "";
      document.getElementById("comment-char-count").textContent = "0 / 500";
    }
    await reloadComments(key);
  } catch (err) {
    handleFirestoreWriteError(err, "gửi bình luận");
  } finally {
    submitBtn.disabled = false;
  }
}

// =========================================================================
// 18. TỦ SÁCH ĐỒNG BỘ GOOGLE (readerProfiles + khóa thugian_bookshelf_v2)
// =========================================================================
const BS_KEY = "thugian_bookshelf_v2";
let savedStories = loadLS(BS_KEY, []);
if (!Array.isArray(savedStories)) savedStories = [];

function setSyncStatus(text) {
  const el = document.getElementById("bs-sync-status");
  if (el) el.textContent = text;
}

async function saveBookshelf() {
  saveLS(BS_KEY, savedStories);
  renderBookshelfUI();
  const user = getRealUser();
  if (user && db) {
    try {
      await setDoc(doc(db, "readerProfiles", user.uid), { savedStories, updatedAt: Date.now() }, { merge: true });
      setSyncStatus("☁️ Đã đồng bộ");
    } catch (err) {
      console.warn("readerProfiles:", err);
      setSyncStatus("Lưu trên máy");
    }
  }
}

// Mục cũ chỉ lưu { title, meta }, nên phải dò lại theo tên; mục mới có thêm mode + id
function resolveBookshelfTarget(item) {
  const series = getVisibleSeries();
  const stories = getVisibleStories();
  if (item.id && item.mode === "series" && series.some((s) => s.id === item.id)) return { mode: "series", id: item.id };
  if (item.id && item.mode === "story" && stories.some((s) => s.id === item.id)) return { mode: "story", id: item.id };
  const ser = series.find((s) => s.title === item.title);
  const st = stories.find((s) => s.title === item.title);
  if (/^Trọn bộ/.test(item.meta || "") && ser) return { mode: "series", id: ser.id };
  if (st) return { mode: "story", id: st.id };
  return ser ? { mode: "series", id: ser.id } : null;
}

function renderBookshelfUI() {
  document.getElementById("header-saved-count").textContent = String(savedStories.length);
  const listEl = document.getElementById("bs-story-list");

  if (!savedStories.length) {
    listEl.innerHTML = `<li class="text-xs th-text-muted text-center py-4">Chưa có truyện nào. Mở đọc một chương rồi bấm nút ❤️ Theo dõi nhé!</li>`;
    return;
  }

  listEl.innerHTML = savedStories.map((item, idx) => `
    <li class="flex items-center justify-between gap-2 p-2.5 rounded-xl border th-border">
      <button type="button" data-open-bs="${idx}" class="min-w-0 flex-1 text-left hover:opacity-75" title="Mở đọc">
        <span class="block font-semibold text-xs truncate">${esc(item.title)}</span>
        <span class="block text-[11px] th-text-muted truncate">${esc(item.meta || "Đang theo dõi")}</span>
      </button>
      <button type="button" data-rm-bs="${idx}" class="px-2 py-1 rounded-lg border th-border text-[11px] text-red-500 shrink-0">Bỏ lưu</button>
    </li>`).join("");

  listEl.querySelectorAll("[data-open-bs]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = savedStories[Number(btn.dataset.openBs)];
      if (!item) return;
      const target = resolveBookshelfTarget(item);
      if (!target) return showToast("Truyện này chưa tải xong hoặc không còn trên web.", true);
      closeBookshelf();
      openReader(target.mode, target.id, { restore: true });
    });
  });

  listEl.querySelectorAll("[data-rm-bs]").forEach((btn) => {
    btn.addEventListener("click", () => {
      savedStories.splice(Number(btn.dataset.rmBs), 1);
      saveBookshelf();
      updateReaderFollowBtn();
    });
  });
}

function updateReaderFollowBtn() {
  const btn = document.getElementById("reader-follow-btn");
  const title = document.getElementById("reader-top-title").textContent.trim();
  const isSaved = Boolean(title && savedStories.some((s) => s.title === title));
  btn.textContent = isSaved ? "❤️ Đã lưu" : "🤍 Theo dõi";
}

function toggleFollowCurrent() {
  const title = document.getElementById("reader-top-title").textContent.trim();
  const meta = document.getElementById("reader-top-meta").textContent.trim();
  if (!title) return;
  const idx = savedStories.findIndex((s) => s.title === title);
  if (idx >= 0) savedStories.splice(idx, 1);
  else savedStories.unshift({ title, meta, savedAt: Date.now(), mode: state.reader.mode, id: state.reader.id });
  saveBookshelf();
  updateReaderFollowBtn();
}

function initReaderAccount() {
  if (!auth || !db) return;
  onAuthStateChanged(auth, async (user) => {
    syncCommentAuthUI();
    const realUser = user && !user.isAnonymous ? user : null;
    const guestBox = document.getElementById("bs-guest-box");
    const userBox = document.getElementById("bs-user-box");

    if (!realUser) {
      guestBox.classList.remove("hidden");
      userBox.classList.add("hidden");
      setSyncStatus("Lưu trên máy");
      return;
    }

    guestBox.classList.add("hidden");
    userBox.classList.remove("hidden");
    document.getElementById("bs-user-avatar").src = realUser.photoURL || "/icon-192.png";
    document.getElementById("bs-user-name").textContent = realUser.displayName || "Độc giả Thư giãn";
    document.getElementById("bs-user-email").textContent = realUser.email || "";

    try {
      const snap = await getDoc(doc(db, "readerProfiles", realUser.uid));
      if (snap.exists() && Array.isArray(snap.data().savedStories)) {
        const map = new Map();
        [...snap.data().savedStories, ...savedStories].forEach((s) => map.set(s.title, s));
        savedStories = Array.from(map.values());
        await saveBookshelf();
      } else if (savedStories.length) {
        await saveBookshelf();
      }
      setSyncStatus("☁️ Đã đồng bộ");
    } catch (err) {
      console.warn("readerProfiles:", err);
    }
    updateReaderFollowBtn();
  });
}

// =========================================================================
// 19. GẮN SỰ KIỆN CHO index.html, PHÍM TẮT & VÒNG ĐỜI TRANG
// =========================================================================
let logoTapCount = 0;
let logoTapTimer = null;

function on(id, type, handler, options) {
  const el = document.getElementById(id);
  if (el) el.addEventListener(type, handler, options);
  else console.warn(`Thiếu phần tử #${id} trong index.html`);
}

function handleLogoTap() {
  logoTapCount++;
  clearTimeout(logoTapTimer);
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 600);
  if (logoTapCount >= 5) {
    logoTapCount = 0;
    state.ownerSecretUnlocked = true;
    updateOwnerVisibility();
    showToast("👑 Đã mở lối vào Phòng Chủ Web");
    app.switchTab("owner");
  } else if (logoTapCount === 1) {
    app.switchTab("stories");
  }
}

function bindStaticEvents() {
  document.getElementById("brand-logo-btn").style.touchAction = "manipulation";
  on("brand-logo-btn", "click", handleLogoTap);

  document.querySelectorAll("[data-nav-tab]").forEach((btn) => {
    btn.addEventListener("click", () => app.switchTab(btn.dataset.navTab));
  });

  // Popover giao diện
  on("theme-menu-btn", "click", () => setThemePopover(!isThemePopoverOpen()));
  on("close-theme-popover-btn", "click", () => setThemePopover(false));
  document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
    btn.addEventListener("click", () => setTheme(btn.dataset.themeBtn));
  });
  document.addEventListener("pointerdown", (e) => {
    if (!isThemePopoverOpen()) return;
    if (e.target.closest("#theme-popover, #theme-menu-btn")) return;
    setThemePopover(false);
  });
  on("season-selector", "change", (e) => app.setSeasonOverride(e.target.value));
  on("toggle-effects-btn", "click", () => {
    state.effectsEnabled = !state.effectsEnabled;
    try { localStorage.setItem("thugian_effects_enabled", String(state.effectsEnabled)); } catch {}
    syncEffectsState();
  });

  // Tủ sách & nhạc (#header-eq nằm trong #header-music-btn nên một listener là đủ)
  on("open-bookshelf-btn", "click", openBookshelf);
  on("close-bookshelf-btn", "click", closeBookshelf);
  on("bookshelf-modal", "click", (e) => { if (e.target.id === "bookshelf-modal") closeBookshelf(); });
  on("bs-google-login-btn", "click", signInWithGoogle);
  on("bs-logout-btn", "click", () => { if (auth) signOut(auth); });
  on("header-music-btn", "click", () => app.toggleMusicDrawer());

  // Tìm kiếm
  on("global-search-input", "input", (e) => app.handleSearch(e.target.value));
  on("clear-search-btn", "click", () => app.clearSearch());

  // Trình đọc
  on("reader-close-btn", "click", () => app.closeReader());
  on("reader-toc-toggle-btn", "click", () => app.toggleReaderToc());
  on("reader-toc-close-btn", "click", () => app.toggleReaderToc(false));
  on("reader-font-select", "change", (e) => app.setReaderFont(e.target.value));
  on("reader-fs-dec", "click", () => app.adjustFontSize(-1));
  on("reader-fs-inc", "click", () => app.adjustFontSize(1));
  on("reader-lh-btn", "click", () => app.cycleLineHeight());
  on("reader-cycle-theme-btn", "click", () => app.cycleTheme());
  on("reader-bookmark-btn", "click", () => app.bookmarkCurrentReaderItem());
  on("reader-follow-btn", "click", toggleFollowCurrent);
  document.querySelectorAll(".theme-dot").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = document.getElementById("reader-modal").getAttribute("data-reader-theme");
      // Bấm lại đúng chấm đang chọn -> quay về nền theo theme của web
      applyReaderBackground(current === btn.dataset.setTheme ? "" : btn.dataset.setTheme);
    });
  });
  on("reader-scroll-container", "scroll", () => {
    app.updateReaderProgress();
    scheduleScrollSave();
  }, { passive: true });
  on("reader-scroll-container", "click", (e) => {
    if (window.innerWidth >= 768) return;
    if (e.target.closest("button, a, input, textarea, select, label, form, summary, #chapter-engagement, #reader-footer-area")) return;
    const selection = window.getSelection();
    if (selection && String(selection).trim()) return;
    if (state.reader.tocOpen) return app.toggleReaderToc(false);
    setToolbarHidden(!state.toolbarHidden);
  });

  // Cảm xúc & bình luận
  on("comment-google-login-btn", "click", signInWithGoogle);
  on("comment-form", "submit", submitComment);
  on("comment-input", "input", (e) => {
    document.getElementById("comment-char-count").textContent = `${e.target.value.length} / 500`;
  });
  document.querySelectorAll("#reaction-bar .react-btn").forEach((btn) => {
    btn.addEventListener("click", () => toggleReaction(btn.dataset.react));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (isThemePopoverOpen()) setThemePopover(false);
      else if (isBookshelfOpen()) closeBookshelf();
      else if (state.reader.open) {
        if (state.reader.tocOpen && window.innerWidth < 768) app.toggleReaderToc(false);
        else app.closeReader();
      } else if (state.musicDrawerOpen) setMusicDrawer(false);
      return;
    }
    const el = document.activeElement;
    const typing = el && (["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.isContentEditable);
    if (typing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey && e.key.startsWith("Arrow")) return;
    if (e.key === "/" && !state.reader.open) {
      e.preventDefault();
      document.getElementById("global-search-input").focus();
    } else if (state.reader.open && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      e.preventDefault();
      goAdjacentChapter(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  window.addEventListener("popstate", () => {
    const target = parseReaderParams();
    if (!target) {
      if (state.reader.open) closeReaderUI();
      return;
    }
    if (state.reader.open && state.reader.mode === target.mode && state.reader.id === target.id) return;
    openReader(target.mode, target.id, { restore: true, fromHistory: true });
  });

  window.addEventListener("hashchange", () => {
    updateOwnerVisibility();
    if (window.location.hash === "#admin") app.switchTab("owner");
    else if (state.tab === "mailbox") renderApp();
  });

  window.addEventListener("resize", () => {
    resizeSeasonCanvas();
    // Thanh địa chỉ điện thoại co giãn chỉ đổi chiều cao: không tạo lại hạt
    if (window.innerWidth !== lastViewportWidth) {
      lastViewportWidth = window.innerWidth;
      initSeasonParticles();
    }
    updateChristmasTreeVisibility();
    if (window.innerWidth >= 768 && state.toolbarHidden) setToolbarHidden(false);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      captureScroll();
      flushScroll();
    }
    syncEffectsState();
  });
  window.addEventListener("pagehide", () => {
    captureScroll();
    flushScroll();
  });

  if (window.matchMedia) {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", (ev) => {
      state.reducedMotion = ev.matches;
      if (localStorage.getItem("thugian_effects_enabled") === null) state.effectsEnabled = !ev.matches;
      syncEffectsState();
    });
  }
}

// =========================================================================
// 20. KHỞI CHẠY
// =========================================================================
mountFloatingWidgets();
bindStaticEvents();
applyReaderBackground(localStorage.getItem(READER_BG_KEY) || "");
resizeSeasonCanvas();
setTheme(state.theme, true);
ensureFontLoaded(state.readerFont);
applySeasonUI();
syncEffectsState();
updateOwnerVisibility();
renderAnnouncementBar();
applySiteMusicConfig(false);
renderBookshelfUI();
renderApp();
initRealtimeSubscriptions();
initReaderAccount();
if (window.location.hash === "#admin") app.switchTab("owner");

// Mạng quá chậm: sau 12 giây thì thôi giữ skeleton (dữ liệu thật về sau vẫn tự thay vào)
setTimeout(() => {
  if (state.seriesLoaded && state.storiesLoaded) return;
  state.seriesLoaded = true;
  state.storiesLoaded = true;
  renderApp();
}, 12000);

// --- ĐĂNG KÝ SERVICE WORKER (PWA) ---
if ("serviceWorker" in navigator) {
  const registerSW = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
  if (document.readyState === "complete") registerSW();
  else window.addEventListener("load", registerSW);
}
