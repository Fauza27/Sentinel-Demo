// Mock Chatbot API - No backend required, simulates SSE streaming locally
import type {
  SendMessageRequest,
  CreateThreadResponse,
  GetThreadsResponse,
  GetMessagesResponse,
  StreamingEvent,
} from '@/types/chatbot';

const TOKEN_KEYS = {
  ACCESS: 'accessToken',
  REFRESH: 'refreshToken',
} as const;

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEYS.ACCESS) || 'demo-token';
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(TOKEN_KEYS.REFRESH) || 'demo-refresh';
}

export function setTokens(accessToken: string, refreshToken?: string): void {
  localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
  if (refreshToken) {
    localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);
  }
}

export function clearTokens(): void {
  localStorage.removeItem(TOKEN_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_KEYS.REFRESH);
}

export async function refreshAccessToken(): Promise<string | null> {
  return 'demo-refreshed-token';
}

// ── In-memory store for demo threads ─────────────────────────────────────────
interface DemoThread {
  thread_id: string;
  title: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  messages: { role: 'user' | 'assistant'; content: string; metadata?: any; created_at: string }[];
}

const demoThreads: DemoThread[] = [
  {
    thread_id: 'thread-demo-1',
    title: 'Analisis Mesin L12345',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    is_active: true,
    messages: [
      { role: 'user', content: 'Berapa probabilitas kegagalan mesin L12345?', created_at: new Date(Date.now() - 3600000).toISOString() },
      {
        role: 'assistant',
        content: 'Berdasarkan analisis sensor terbaru, mesin **L12345** memiliki probabilitas kegagalan sebesar **85.5%** dengan tipe prediksi **Heat Dissipation Failure**.\n\n### Detail Analisis:\n- 🌡️ **Suhu Proses:** 312.5K (melebihi batas aman)\n- ⚙️ **RPM:** 1,350 (di bawah optimal)\n- 🔧 **Tool Wear:** 195 menit\n- ⚡ **Risk Score:** 4/5\n\n### Rekomendasi:\nSegera jadwalkan maintenance dalam **4 jam ke depan**. Teknisi yang direkomendasikan: **Budi Santoso** (Thermal Specialist).',
        metadata: { confidence_score: 0.95, selected_tools: ['database_query', 'predictive_maintenance_api'], reasoning_steps: [{ step_number: 1, action: 'Mengambil data sensor terbaru', status: 'completed' }, { step_number: 2, action: 'Menjalankan prediksi ML', status: 'completed' }] },
        created_at: new Date(Date.now() - 3590000).toISOString(),
      },
    ],
  },
  {
    thread_id: 'thread-demo-2',
    title: 'Laporan Mingguan',
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date(Date.now() - 172800000).toISOString(),
    is_active: true,
    messages: [
      { role: 'user', content: 'Buatkan laporan maintenance minggu ini', created_at: new Date(Date.now() - 172800000).toISOString() },
      {
        role: 'assistant',
        content: '## 📊 Laporan Maintenance Mingguan\n**Periode:** 1 - 7 Desember 2025\n\n### Ringkasan Eksekutif\n| Metrik | Nilai |\n|--------|-------|\n| Total Tiket | 24 |\n| Selesai | 20 |\n| Dalam Proses | 3 |\n| Terjadwal | 1 |\n| Rata-rata MTTR | 3.8 jam |\n| Total Biaya | Rp 22,000,000 |\n\n### Mesin Paling Berisiko\n1. **L12345** - Heat Dissipation (85.5%)\n2. **M67890** - Tool Wear (65.2%)\n3. **H54321** - Power Failure (55.0%)\n\n### Tren\nProbabilitas kegagalan rata-rata meningkat **2.3%** dibanding minggu lalu. Disarankan untuk meningkatkan frekuensi inspeksi pada mesin tipe **Low Quality**.',
        metadata: { confidence_score: 0.92, selected_tools: ['report_generator', 'database_query'] },
        created_at: new Date(Date.now() - 172790000).toISOString(),
      },
    ],
  },
];

// ── Scenario-based responses ─────────────────────────────────────────────────
interface DemoScenario {
  keywords: string[];
  tools: string[];
  reasoningSteps: { action: string }[];
  agentDiscussions: { from_agent: string; to_agent: string; message: string; response: string }[];
  answer: string;
  confidence: number;
}

const DEMO_SCENARIOS: DemoScenario[] = [
  {
    keywords: ['status', 'kondisi', 'kritis', 'aman', 'bahaya'],
    tools: ['database_query', 'predictive_maintenance_api'],
    reasoningSteps: [
      { action: 'Menganalisis query pengguna' },
      { action: 'Mengambil data sensor dari database' },
      { action: 'Menjalankan model prediksi ML (XGBoost V3)' },
    ],
    agentDiscussions: [
      { from_agent: 'Intent Classifier', to_agent: 'Tool Selector', message: 'Query membutuhkan data mesin dan prediksi ML', response: 'Dipilih: database_query + predictive_maintenance_api' },
    ],
    answer: 'Berdasarkan analisis data sensor terbaru, berikut status mesin yang diminta:\n\n### Status Mesin\n| Mesin | Probabilitas | Health Score | Status |\n|-------|-------------|-------------|--------|\n| L12345 | 85.5% | 35.0 | 🔴 Critical |\n| M67890 | 65.2% | 65.0 | 🟠 Warning |\n| H54321 | 55.0% | 75.0 | 🟡 Warning |\n| L99999 | 12.0% | 95.0 | 🟢 Normal |\n\n### Rekomendasi\n- **L12345**: Segera jadwalkan maintenance (Heat Dissipation Failure terdeteksi)\n- **M67890**: Jadwalkan penggantian tool dalam 24 jam\n- **H54321**: Monitor lebih ketat, jadwalkan dalam 7 hari',
    confidence: 0.95,
  },
  {
    keywords: ['jadwal', 'schedule', 'maintenance', 'penjadwalan', 'optimasi', 'optimize'],
    tools: ['optimization_engine', 'database_query'],
    reasoningSteps: [
      { action: 'Mengidentifikasi kebutuhan penjadwalan' },
      { action: 'Mengambil data prioritas mesin' },
      { action: 'Menjalankan algoritma optimasi jadwal' },
    ],
    agentDiscussions: [
      { from_agent: 'Tool Selector', to_agent: 'Tool Executor', message: 'Optimasi jadwal memerlukan data prioritas terlebih dahulu', response: 'Eksekusi sequential: database_query → optimization_engine' },
    ],
    answer: '## 📅 Hasil Optimasi Jadwal Maintenance\n\nBerikut jadwal optimal yang direkomendasikan:\n\n### Hari 1 (Besok)\n| Waktu | Mesin | Teknisi | Tipe |\n|-------|-------|---------|------|\n| 08:00-12:00 | L12345 | Budi Santoso | Corrective |\n\n### Hari 2\n| Waktu | Mesin | Teknisi | Tipe |\n|-------|-------|---------|------|\n| 08:00-10:00 | M67890 | Andi Pratama | Preventive |\n| 13:00-16:00 | H54321 | Fajar Rahman | Corrective |\n\n### Ringkasan\n- **Total Mesin:** 3\n- **Estimasi Biaya:** Rp 5,500,000\n- **Konflik Teratasi:** 1\n\nApakah Anda ingin mengkonfirmasi jadwal ini?',
    confidence: 0.90,
  },
  {
    keywords: ['simulasi', 'simulation', 'delay', 'tunda', 'what-if', 'dampak'],
    tools: ['simulation_engine', 'database_query'],
    reasoningSteps: [
      { action: 'Memproses parameter simulasi' },
      { action: 'Mengambil kondisi terkini mesin' },
      { action: 'Menjalankan simulasi what-if' },
    ],
    agentDiscussions: [
      { from_agent: 'Agent Collaborator', to_agent: 'Result Validator', message: 'Validasi hasil simulasi cost impact', response: 'Hasil valid: cost increase linear dengan delay days' },
    ],
    answer: '## ⚠️ Hasil Simulasi What-If\n\n### Skenario: Menunda maintenance L12345 selama 3 hari\n\n| Parameter | Saat Ini | Setelah Delay |\n|-----------|----------|---------------|\n| Probabilitas | 85.5% | 98.5% |\n| Health Score | 35.0 | 12.0 |\n| RUL | 2 hari | 0 hari |\n| Risk Level | Critical | ⛔ Imminent |\n\n### Dampak Biaya\n- **Biaya sekarang:** Rp 2,500,000\n- **Biaya setelah delay:** Rp 7,500,000\n- **Kenaikan:** 📈 **200%** (Rp 5,000,000)\n\n### Dampak Produksi\n- Downtime: 24 jam\n- Kehilangan produksi: 750 unit\n\n> 🚨 **Rekomendasi:** Jangan tunda maintenance. Risiko kegagalan total sangat tinggi.',
    confidence: 0.93,
  },
  {
    keywords: ['sop', 'prosedur', 'panduan', 'cara', 'manual', 'dokumentasi'],
    tools: ['qdrant_search'],
    reasoningSteps: [
      { action: 'Mencari di Knowledge Base (Qdrant)' },
      { action: 'Merangkum dokumen yang relevan' },
    ],
    agentDiscussions: [],
    answer: '## 📋 Prosedur Maintenance Standard\n\nBerdasarkan dokumentasi di knowledge base:\n\n### Langkah-langkah Maintenance Preventif\n1. **Persiapan** (15 menit)\n   - Matikan mesin dan tunggu hingga dingin\n   - Siapkan tools dan spare parts\n   - Gunakan APD lengkap\n\n2. **Inspeksi Visual** (30 menit)\n   - Periksa kondisi fisik mesin\n   - Cek kebocoran oli/coolant\n   - Periksa kabel dan konektor\n\n3. **Penggantian Komponen** (60-120 menit)\n   - Ganti filter sesuai jadwal\n   - Ganti oli jika diperlukan\n   - Kalibrasi sensor\n\n4. **Testing** (30 menit)\n   - Jalankan mesin di mode idle\n   - Monitor suhu dan vibrasi\n   - Validasi output produksi\n\n5. **Dokumentasi**\n   - Catat semua pekerjaan di sistem\n   - Update status tiket maintenance',
    confidence: 0.88,
  },
  {
    keywords: ['laporan', 'report', 'ringkasan', 'summary', 'analisis'],
    tools: ['report_generator', 'database_query'],
    reasoningSteps: [
      { action: 'Mengambil data maintenance terbaru' },
      { action: 'Mengompilasi laporan komprehensif' },
    ],
    agentDiscussions: [
      { from_agent: 'Report Generator', to_agent: 'Database Query', message: 'Butuh data ticket dan sensor 30 hari terakhir', response: 'Data tersedia: 156 tiket, 70 mesin aktif' },
    ],
    answer: '## 📊 Laporan Maintenance Terkini\n\n### Ringkasan Eksekutif\n| Metrik | Nilai | Tren |\n|--------|-------|------|\n| Total Tiket | 156 | 📈 +12.5% |\n| MTTR | 3.8 jam | 📉 Membaik |\n| Repeat Failure | 8.2% | ➡️ Stabil |\n| Total Biaya | Rp 125,000,000 | 📈 +8% |\n\n### Top 3 Mesin Berisiko\n1. 🔴 **L12345** — Priority Score: 95.5\n2. 🟠 **M67890** — Priority Score: 75.2\n3. 🟡 **H54321** — Priority Score: 55.0\n\n### Distribusi Kegagalan\n- Tool Wear: 37.5% (15 kasus)\n- Heat Dissipation: 30% (12 kasus)\n- Power Failure: 20% (8 kasus)\n- Overstrain: 10% (4 kasus)\n- Random: 2.5% (1 kasus)\n\n### Performa Model ML\n- Recall: 95.45%\n- ROC-AUC: 99.01%\n- Status: ✅ Tidak perlu retraining',
    confidence: 0.91,
  },
  {
    keywords: ['biaya', 'cost', 'estimasi', 'anggaran', 'budget', 'pengeluaran'],
    tools: ['cost_analyzer', 'database_query', 'report_generator'],
    reasoningSteps: [
      { action: 'Mengambil data biaya maintenance dari database' },
      { action: 'Menghitung breakdown biaya per kategori' },
      { action: 'Membandingkan dengan bulan sebelumnya' },
    ],
    agentDiscussions: [
      { from_agent: 'Cost Analyzer', to_agent: 'Database Query', message: 'Butuh data cost dari seluruh tiket bulan ini', response: 'Data ditemukan: 24 tiket aktif bulan ini dengan total Rp 22,000,000' },
    ],
    answer: '## 💰 Analisis Biaya Maintenance\n\n### Ringkasan Bulan Ini\n| Kategori | Biaya | Persentase |\n|----------|-------|------------|\n| Spare Parts | Rp 12,500,000 | 45.5% |\n| Labor/Teknisi | Rp 8,200,000 | 29.8% |\n| Downtime Cost | Rp 5,300,000 | 19.3% |\n| Overhead | Rp 1,500,000 | 5.5% |\n| **Total** | **Rp 27,500,000** | **100%** |\n\n### Perbandingan Bulanan\n| Bulan | Total Biaya | Δ |\n|-------|-------------|---|\n| Oktober | Rp 21,000,000 | — |\n| November | Rp 19,500,000 | 📉 -7.1% |\n| Desember | Rp 27,500,000 | 📈 +41% |\n\n### Biaya per Tipe Kegagalan\n1. 🔧 **Tool Wear:** Rp 10,200,000 (37%)\n2. 🌡️ **Heat Dissipation:** Rp 8,500,000 (31%)\n3. ⚡ **Power Failure:** Rp 5,300,000 (19%)\n4. 💪 **Overstrain:** Rp 2,500,000 (9%)\n5. 🎲 **Random:** Rp 1,000,000 (4%)\n\n> 💡 **Insight:** Kenaikan biaya bulan ini didominasi oleh perbaikan corrective pada mesin tipe Low Quality. Disarankan meningkatkan frekuensi preventive maintenance untuk menekan biaya jangka panjang.',
    confidence: 0.89,
  },
  {
    keywords: ['teknisi', 'technician', 'tersedia', 'available', 'siapa', 'assign'],
    tools: ['technician_scheduler', 'database_query'],
    reasoningSteps: [
      { action: 'Mengambil data ketersediaan teknisi' },
      { action: 'Mencocokkan skill dengan kebutuhan' },
      { action: 'Memeriksa jadwal shift aktif' },
    ],
    agentDiscussions: [
      { from_agent: 'Technician Scheduler', to_agent: 'Database Query', message: 'Cek ketersediaan teknisi untuk shift hari ini', response: '8 dari 11 teknisi tersedia, 3 sedang di-assign' },
    ],
    answer: '## 👷 Ketersediaan Teknisi\n\n### Teknisi Tersedia Saat Ini\n| Nama | Spesialisasi | Status | Slot Tersedia |\n|------|-------------|--------|---------------|\n| Budi Santoso | Thermal Specialist | ✅ Available | 08:00-16:00 |\n| Siti Rahayu | Thermal Specialist | ✅ Available | 08:00-16:00 |\n| Andi Pratama | Mechanical | 🔄 On Task | — |\n| Dewi Lestari | Mechanical | ✅ Available | 13:00-17:00 |\n| Eko Wijaya | Mechanical | ✅ Available | 08:00-16:00 |\n| Fajar Rahman | Electrical | ⛔ Full | — |\n| Gita Permata | Electrical | ✅ Available | 08:00-12:00 |\n| Hendra Kusuma | Sr. Mechanical | ✅ Available | 08:00-16:00 |\n| Iqbal Maulana | General | ✅ Available | 08:00-16:00 |\n| Joko Susilo | General | ✅ Available | 08:00-16:00 |\n| Kiki Amalia | General | 🔄 On Task | — |\n\n### Rekomendasi untuk Power Failure\n- **Skill dibutuhkan:** Electrical Engineer\n- **Tersedia:** Gita Permata (08:00-12:00)\n- **Alternatif:** Hendra Kusuma (Sr. Mechanical — cross-trained)\n\n> ⚠️ **Catatan:** Fajar Rahman sedang menangani 2 tiket terjadwal. Pertimbangkan Gita Permata untuk tugas kelistrikan baru.',
    confidence: 0.92,
  },
  {
    keywords: ['riwayat', 'history', 'catatan', 'log', 'histori', 'record'],
    tools: ['database_query', 'maintenance_tracker'],
    reasoningSteps: [
      { action: 'Mengambil riwayat maintenance dari database' },
      { action: 'Mengurutkan berdasarkan tanggal terbaru' },
      { action: 'Menganalisis pola kegagalan berulang' },
    ],
    agentDiscussions: [
      { from_agent: 'Maintenance Tracker', to_agent: 'Database Query', message: 'Query histori lengkap mesin H54321 dalam 6 bulan terakhir', response: 'Ditemukan 5 record maintenance, 2 corrective dan 3 preventive' },
    ],
    answer: '## 📜 Riwayat Maintenance — Mesin H54321\n\n### Ringkasan\n| Metrik | Nilai |\n|--------|-------|\n| Total Maintenance | 5 kali |\n| Corrective | 2 kali |\n| Preventive | 3 kali |\n| Total Biaya | Rp 8,200,000 |\n| Rata-rata Downtime | 2.5 jam |\n\n### Detail Riwayat\n| # | Tanggal | Tipe | Kegagalan | Teknisi | Biaya | Downtime |\n|---|---------|------|-----------|---------|-------|----------|\n| 1 | 2025-12-05 | Corrective | Power Failure | Fajar Rahman | Rp 1,200,000 | 3 jam |\n| 2 | 2025-11-20 | Preventive | — | Gita Permata | Rp 800,000 | 2 jam |\n| 3 | 2025-10-15 | Preventive | — | Fajar Rahman | Rp 750,000 | 2 jam |\n| 4 | 2025-09-28 | Corrective | Power Failure | Gita Permata | Rp 1,500,000 | 3.5 jam |\n| 5 | 2025-08-10 | Preventive | — | Fajar Rahman | Rp 700,000 | 2 jam |\n\n### Pola Terdeteksi\n- ⚠️ **Repeat Failure:** Power Failure terjadi 2x dalam 3 bulan\n- 📊 **MTBF:** ~38 hari antara kegagalan\n- 💡 **Rekomendasi:** Tingkatkan inspeksi power unit setiap 30 hari',
    confidence: 0.94,
  },
  {
    keywords: ['komponen', 'part', 'component', 'digital twin', 'detail', 'sensor', 'bermasalah'],
    tools: ['digital_twin_api', 'anomaly_detector', 'database_query'],
    reasoningSteps: [
      { action: 'Mengambil data Digital Twin mesin' },
      { action: 'Menganalisis health score per komponen' },
      { action: 'Mendeteksi anomali pada sensor data' },
    ],
    agentDiscussions: [
      { from_agent: 'Anomaly Detector', to_agent: 'Digital Twin API', message: 'Terdeteksi 2 komponen di bawah threshold', response: 'Motor (health: 40%) dan Tool Holder (health: 20%) memerlukan perhatian segera' },
    ],
    answer: '## 🔬 Analisis Komponen — Mesin L12345\n\n### Health Score per Komponen\n| Komponen | Health | Status | Anomali |\n|----------|--------|--------|---------|\n| Motor | 40% | 🔴 Critical | Overheating detected |\n| Spindle | 30% | 🔴 Critical | Vibrasi abnormal |\n| Tool Holder | 20% | 🔴 Critical | Tool wear limit |\n| Power Unit | 85% | 🟢 Normal | — |\n| Cooling System | 45% | 🟠 Warning | Flow rate menurun |\n| Control Board | 92% | 🟢 Normal | — |\n\n### Data Sensor Kritis\n| Sensor | Nilai Aktual | Batas Normal | Status |\n|--------|-------------|-------------|--------|\n| Suhu Proses | 312.5K | < 310K | ⚠️ Melebihi |\n| RPM | 1,350 | 1,400-1,600 | ⚠️ Di bawah |\n| Torque | 52.3 Nm | 20-50 Nm | ⚠️ Melebihi |\n| Tool Wear | 195 min | < 180 min | ⚠️ Melebihi |\n\n### Root Cause Analysis\n1. **Motor overheating** → Cooling system flow rate turun 35%\n2. **Tool holder critical** → Tool wear sudah 108% dari limit\n3. **Spindle vibrasi** → Efek cascading dari torque berlebih\n\n> 🚨 **Prioritas:** Ganti tool insert terlebih dahulu, lalu perbaiki cooling system. Motor akan membaik setelah cooling diperbaiki.',
    confidence: 0.96,
  },
  {
    keywords: ['prediksi', 'predict', 'forecast', 'model', 'ml', 'xgboost', 'probability'],
    tools: ['predictive_maintenance_api', 'ml_model_registry', 'database_query'],
    reasoningSteps: [
      { action: 'Memuat model ML terbaru (XGBoost V3)' },
      { action: 'Mengambil data sensor real-time' },
      { action: 'Menjalankan inferensi prediksi' },
      { action: 'Menghitung confidence interval' },
    ],
    agentDiscussions: [
      { from_agent: 'ML Model Registry', to_agent: 'Predictive Maintenance API', message: 'Model V3 aktif dengan ROC-AUC 99.01%', response: 'Inferensi selesai: 5 tipe kegagalan dievaluasi untuk mesin target' },
    ],
    answer: '## 🔮 Hasil Prediksi Kegagalan — L12345\n\n### Model Info\n| Parameter | Nilai |\n|-----------|-------|\n| Model | XGBoost V3 (Binary + Multiclass) |\n| ROC-AUC | 99.01% |\n| Recall | 95.45% |\n| Last Training | 2025-12-01 |\n\n### Probabilitas Kegagalan\n| Tipe Kegagalan | Probabilitas | Risk Score |\n|---------------|-------------|------------|\n| 🌡️ Heat Dissipation | **72.3%** | 🔴 High |\n| ⚡ Power Failure | 15.8% | 🟡 Medium |\n| 🔧 Tool Wear | **85.5%** | 🔴 Critical |\n| 💪 Overstrain | 8.2% | 🟢 Low |\n| 🎲 Random | 3.1% | 🟢 Low |\n\n### Prediksi Binary\n- **Failure Probability:** 85.5%\n- **Health Score:** 35.0 / 100\n- **Remaining Useful Life:** 2 hari\n- **Confidence Interval:** 82.1% — 88.9%\n\n### Timeline Prediksi\n| Waktu | Probabilitas | Status |\n|-------|-------------|--------|\n| Sekarang | 85.5% | 🔴 Critical |\n| +1 hari | 91.0% | 🔴 Critical |\n| +3 hari | 98.5% | ⛔ Imminent |\n| +7 hari | 99.9% | ⛔ Failure |\n\n> 🚨 **Kesimpulan:** Mesin L12345 diprediksi akan mengalami kegagalan dalam **2 hari**. Tool Wear dan Heat Dissipation adalah dua risiko utama. Segera lakukan maintenance corrective.',
    confidence: 0.97,
  },
];

const DEFAULT_SCENARIO: DemoScenario = {
  keywords: [],
  tools: ['database_query'],
  reasoningSteps: [
    { action: 'Menganalisis pertanyaan pengguna' },
    { action: 'Mencari informasi relevan' },
  ],
  agentDiscussions: [],
  answer: 'Terima kasih atas pertanyaan Anda! 👋\n\nSaya adalah **Sentinel Copilot**, asisten AI untuk Predictive Maintenance. Berikut 10 tools yang saya miliki:\n\n| # | Tool | Fungsi |\n|---|------|--------|\n| 1 | 🗄️ `database_query` | Query data mesin dan sensor |\n| 2 | 🤖 `predictive_maintenance_api` | Prediksi kegagalan dengan ML |\n| 3 | 📅 `optimization_engine` | Optimasi jadwal maintenance |\n| 4 | 🎮 `simulation_engine` | Simulasi what-if scenarios |\n| 5 | 📊 `report_generator` | Generate laporan otomatis |\n| 6 | 🔍 `qdrant_search` | Pencarian Knowledge Base (RAG) |\n| 7 | 💰 `cost_analyzer` | Analisis biaya maintenance |\n| 8 | 👷 `technician_scheduler` | Manajemen ketersediaan teknisi |\n| 9 | 🏭 `digital_twin_api` | Analisis komponen Digital Twin |\n| 10 | 🔬 `anomaly_detector` | Deteksi anomali sensor |\n\nSilakan ajukan pertanyaan spesifik, misalnya:\n- *"Berapa probabilitas kegagalan mesin L12345?"*\n- *"Optimasi jadwal maintenance minggu ini"*\n- *"Simulasi dampak delay maintenance 3 hari"*\n- *"Komponen apa yang bermasalah di mesin L12345?"*\n- *"Berapa total biaya maintenance bulan ini?"*',
  confidence: 0.85,
};

function findScenario(message: string): DemoScenario {
  const lower = message.toLowerCase();
  let bestScenario = DEFAULT_SCENARIO;
  let maxScore = 0;

  for (const scenario of DEMO_SCENARIOS) {
    let score = 0;
    for (const kw of scenario.keywords) {
      if (lower.includes(kw)) {
        score++;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      bestScenario = scenario;
    }
  }

  return bestScenario;
}

// ── Public API functions ─────────────────────────────────────────────────────

export async function getThreads(): Promise<GetThreadsResponse> {
  await new Promise(r => setTimeout(r, 200));
  return {
    threads: demoThreads.map(t => ({
      thread_id: t.thread_id,
      title: t.title,
      updated_at: t.updated_at,
      is_active: t.is_active,
    })),
  };
}

export async function createThread(title?: string): Promise<CreateThreadResponse> {
  await new Promise(r => setTimeout(r, 200));
  const newThread: DemoThread = {
    thread_id: `thread-demo-${Date.now()}`,
    title: title || 'New Conversation',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    is_active: true,
    messages: [],
  };
  demoThreads.unshift(newThread);
  return { thread_id: newThread.thread_id, title: newThread.title, created_at: newThread.created_at };
}

export async function deleteThread(threadId: string): Promise<void> {
  await new Promise(r => setTimeout(r, 200));
  const idx = demoThreads.findIndex(t => t.thread_id === threadId);
  if (idx !== -1) demoThreads.splice(idx, 1);
}

export async function getMessages(threadId: string, _limit = 50): Promise<GetMessagesResponse> {
  await new Promise(r => setTimeout(r, 200));
  const thread = demoThreads.find(t => t.thread_id === threadId);
  if (!thread) return { messages: [] };

  return {
    messages: thread.messages.map((msg, index) => ({
      id: `msg-${index}-${Date.now()}`,
      role: msg.role,
      content: msg.content,
      created_at: msg.created_at,
      metadata: msg.metadata,
    })),
  };
}

export type StreamingEventCallback = (event: StreamingEvent) => void;

export interface SendMessageOptions {
  threadId?: string;
  message: string;
  onEvent: StreamingEventCallback;
  onError?: (error: Error) => void;
  onComplete?: () => void;
}

/**
 * Simulates SSE streaming with setTimeout.
 * Produces: start → reasoning_steps → selected_tools → agent_discussions → content (chunked) → end
 */
export async function sendMessageStreaming(options: SendMessageOptions): Promise<void> {
  const { threadId, message, onEvent, onComplete } = options;

  const scenario = findScenario(message);
  const messageId = `msg-demo-${Date.now()}`;

  // Save user message to thread
  const thread = demoThreads.find(t => t.thread_id === threadId);
  if (thread) {
    thread.messages.push({ role: 'user', content: message, created_at: new Date().toISOString() });
    thread.updated_at = new Date().toISOString();
    if (thread.messages.length === 1) {
      thread.title = message.slice(0, 40) + (message.length > 40 ? '...' : '');
    }
  }

  const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

  // 1. Start event
  await wait(300);
  onEvent({ type: 'start', data: { message_id: messageId } });

  // 2. Reasoning steps (one by one)
  for (let i = 0; i < scenario.reasoningSteps.length; i++) {
    await wait(400);
    onEvent({
      type: 'reasoning_step',
      data: {
        step_number: i + 1,
        action: scenario.reasoningSteps[i].action,
        status: 'in_progress',
      },
    });
    await wait(500);
    onEvent({
      type: 'reasoning_step',
      data: {
        step_number: i + 1,
        action: scenario.reasoningSteps[i].action,
        status: 'completed',
      },
    });
  }

  // 3. Selected tools
  await wait(200);
  onEvent({ type: 'selected_tools', data: { tools: scenario.tools } });

  // 4. Agent discussions
  for (let i = 0; i < scenario.agentDiscussions.length; i++) {
    await wait(400);
    const disc = scenario.agentDiscussions[i];
    onEvent({
      type: 'agent_discussion',
      data: {
        id: i + 1,
        from_agent: disc.from_agent,
        to_agent: disc.to_agent,
        message: disc.message,
        response: disc.response,
        confidence: scenario.confidence,
      },
    });
  }

  // 5. Confidence update
  await wait(200);
  onEvent({ type: 'confidence_update', data: { confidence_score: scenario.confidence } });

  // 6. Stream content word by word (simulating typing)
  const words = scenario.answer.split(' ');
  let accumulated = '';
  const chunkSize = 3; // Send 3 words at a time for speed

  for (let i = 0; i < words.length; i += chunkSize) {
    const chunk = words.slice(i, i + chunkSize).join(' ');
    accumulated += (accumulated ? ' ' : '') + chunk;
    await wait(30);
    onEvent({ type: 'content', data: { content: accumulated } });
  }

  // 7. End event
  await wait(200);
  onEvent({ type: 'end', data: { message_id: messageId, total_tokens: words.length * 2 } });

  // Save assistant message to thread
  if (thread) {
    thread.messages.push({
      role: 'assistant',
      content: scenario.answer,
      metadata: { 
        confidence_score: scenario.confidence, 
        selected_tools: scenario.tools,
        reasoning_steps: scenario.reasoningSteps.map((step, idx) => ({
          step_number: idx + 1,
          action: step.action,
          status: 'completed'
        })),
        agent_discussions: scenario.agentDiscussions.map((disc, idx) => ({
          id: idx + 1,
          from_agent: disc.from_agent,
          to_agent: disc.to_agent,
          message: disc.message,
          response: disc.response
        }))
      },
      created_at: new Date().toISOString(),
    });
  }

  onComplete?.();
}

export async function sendMessage(
  request: SendMessageRequest
): Promise<{ message_id: string; content: string; metadata?: Record<string, unknown> }> {
  await new Promise(r => setTimeout(r, 500));
  const scenario = findScenario(request.message);
  return { message_id: `msg-${Date.now()}`, content: scenario.answer, metadata: { confidence_score: scenario.confidence } };
}

export function isAuthenticated(): boolean {
  return true; // Always authenticated in demo
}

export function isOnline(): boolean {
  return true; // Always online in demo
}

export function generateTempMessageId(): string {
  return `temp-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}
