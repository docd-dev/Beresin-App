import type { Language } from "../types";

export const SAMPLE_ASSETS = {
  receipt: "/src/assets/images/sample_receipt_grocery_1797055061491.jpg",
  pantry: "/src/assets/images/sample_fridge_ingredients_1797055062772.jpg",
  notes: "/src/assets/images/sample_handwritten_notes_1797055062401.jpg",
} as const;

export const COPY: Record<
  Language,
  {
    brand: string;
    nav: {
      expense: string;
      pantry: string;
      tasks: string;
      ledger: string;
      brief: string;
    };
    header: {
      exportCsv: string;
      clearInput: string;
    };
    expense: {
      title: string;
      subtitle: string;
      uploadLabel: string;
      uploadHint: string;
      sampleBtn: string;
      noteLabel: string;
      notePlaceholder: string;
      splitLabel: string;
      analyzeBtn: string;
      analyzingBtn: string;
      saveBtn: string;
      savedNotice: string;
      emptyTitle: string;
      emptyDesc: string;
      colItem: string;
      colCategory: string;
      colQty: string;
      colTotal: string;
      subtotal: string;
      tax: string;
      total: string;
      perPerson: string;
      tipHeading: string;
    };
    pantry: {
      title: string;
      subtitle: string;
      uploadLabel: string;
      uploadHint: string;
      sampleBtn: string;
      noteLabel: string;
      notePlaceholder: string;
      servingsLabel: string;
      prefLabel: string;
      prefOptions: string[];
      analyzeBtn: string;
      analyzingBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      detectedHeading: string;
      recipesHeading: string;
      missingHeading: string;
      stepsHeading: string;
      wasteHeading: string;
      addShoppingBtn: string;
      addedShoppingNotice: string;
    };
    tasks: {
      title: string;
      subtitle: string;
      uploadLabel: string;
      uploadHint: string;
      sampleBtn: string;
      noteLabel: string;
      notePlaceholder: string;
      hoursLabel: string;
      analyzeBtn: string;
      analyzingBtn: string;
      emptyTitle: string;
      emptyDesc: string;
      activeListHeading: string;
      clearDoneBtn: string;
      allFilter: string;
      firstStepLabel: string;
      focusHeading: string;
    };
    ledger: {
      title: string;
      subtitle: string;
      totalSpent: string;
      yourShare: string;
      entriesCount: string;
      searchPlaceholder: string;
      allCategories: string;
      emptyTitle: string;
      emptyDesc: string;
      goScanBtn: string;
      colDate: string;
      colMerchant: string;
      colCategory: string;
      colSplit: string;
      colTotal: string;
      colYourShare: string;
      deleteBtn: string;
    };
    brief: {
      title: string;
      close: string;
      problemHeading: string;
      problemText: string;
      solutionHeading: string;
      solutionItems: string[];
      techHeading: string;
      techText: string;
      demoHeading: string;
      demoSteps: string[];
    };
  }
> = {
  id: {
    brand: "Beresin",
    nav: {
      expense: "Catat Struk & Patungan",
      pantry: "Resep Isi Kulkas",
      tasks: "Prioritas Tugas Harian",
      ledger: "Buku Kas & Riwayat",
      brief: "Info Proyek & Demo",
    },
    header: {
      exportCsv: "Unduh CSV",
      clearInput: "Bersihkan Form",
    },
    expense: {
      title: "Catat Struk & Hitung Patungan",
      subtitle:
        "Unggah foto struk belanja atau tulis catatan pengeluaran cepat untuk ekstraksi item otomatis, kategori kebutuhan, dan pembagian tagihan.",
      uploadLabel: "Pilih atau seret foto struk belanja",
      uploadHint: "Mendukung JPG, PNG, atau WebP hingga 10 MB",
      sampleBtn: "Gunakan Contoh Struk",
      noteLabel: "Catatan Pengeluaran (opsional jika sudah ada foto)",
      notePlaceholder:
        "Contoh: Tadi beli kopi susu 28rb, makan siang bertiga 135rb, isi bensin motor 35rb",
      splitLabel: "Bagi Patungan (Orang)",
      analyzeBtn: "Analisis Struk & Pengeluaran",
      analyzingBtn: "Menganalisis struk...",
      saveBtn: "Simpan ke Buku Kas",
      savedNotice: "Tersimpan ke Buku Kas & Riwayat",
      emptyTitle: "Hasil ekstraksi struk akan tampil di sini",
      emptyDesc:
        "Klik 'Gunakan Contoh Struk' atau unggah foto struk Anda sendiri untuk langsung melihat rincian item dan hitungan patungan.",
      colItem: "Item",
      colCategory: "Kategori",
      colQty: "Jml",
      colTotal: "Subtotal",
      subtotal: "Subtotal",
      tax: "Pajak / Layanan",
      total: "Total Tagihan",
      perPerson: "Porsi per Orang",
      tipHeading: "Saran Penghematan Praktis",
    },
    pantry: {
      title: "Ubah Isi Kulkas Jadi Rencana Masak",
      subtitle:
        "Foto bahan yang tersisa di dapur atau kulkas untuk mendapatkan rekomendasi menu rumahan cepat beserta daftar belanja tambahannya.",
      uploadLabel: "Pilih atau seret foto bahan dapur",
      uploadHint: "Foto meja dapur, isi kulkas, atau bahan mentah",
      sampleBtn: "Gunakan Contoh Bahan Dapur",
      noteLabel: "Daftar Bahan Tambahan (opsional)",
      notePlaceholder:
        "Contoh: Ada sisa telur 3 butir, tahu putih, sawi, bawang merah, dan kecap manis",
      servingsLabel: "Jumlah Porsi",
      prefLabel: "Gaya Masakan",
      prefOptions: ["Rumahan Cepat", "Hemat Anak Kos", "Tinggi Protein", "Menu Keluarga"],
      analyzeBtn: "Susun Menu & Daftar Belanja",
      analyzingBtn: "Mengenali bahan dapur...",
      emptyTitle: "Rekomendasi resep harian akan tampil di sini",
      emptyDesc:
        "Unggah foto bahan atau klik 'Gunakan Contoh Bahan Dapur' untuk melihat bahan yang terdeteksi dan 3 opsi masakan praktis.",
      detectedHeading: "Bahan Terdeteksi",
      recipesHeading: "Rekomendasi Masakan",
      missingHeading: "Tambahan yang Perlu Dibeli",
      stepsHeading: "Langkah Singkat",
      wasteHeading: "Tips Penyimpanan & Anti Mubazir",
      addShoppingBtn: "Masukkan Bahan Kurang ke Tugas",
      addedShoppingNotice: "Ditambahkan ke Prioritas Tugas",
    },
    tasks: {
      title: "Susun Prioritas Tugas & Catatan Harian",
      subtitle:
        "Foto catatan tulisan tangan atau tempel daftar kerjaan yang berantakan agar tersusun menjadi jadwal realistis sesuai waktu luang Anda.",
      uploadLabel: "Pilih atau seret foto catatan tulisan tangan",
      uploadHint: "Sticky note, buku catatan, atau daftar belanja",
      sampleBtn: "Gunakan Contoh Catatan",
      noteLabel: "Curhatan / Daftar Tugas Acak",
      notePlaceholder:
        "Contoh: Bayar listrik PLN sebelum jam 5 sore, beli galon air, cuci dan jemur baju, kirim paket ke ekspedisi, rapikan meja kerja",
      hoursLabel: "Waktu Tersedia Hari Ini (Jam)",
      analyzeBtn: "Rapikan Jadi Rencana Aksi",
      analyzingBtn: "Menyusun prioritas tugas...",
      emptyTitle: "Rencana aksi terstruktur akan tampil di sini",
      emptyDesc:
        "Klik 'Gunakan Contoh Catatan' atau ketik daftar kegiatan Anda untuk mengelompokkan tugas berdasarkan urgensi dan durasi.",
      activeListHeading: "Daftar Aksi Aktif Hari Ini",
      clearDoneBtn: "Hapus yang Selesai",
      allFilter: "Semua",
      firstStepLabel: "Langkah pertama:",
      focusHeading: "Saran Fokus Hari Ini",
    },
    ledger: {
      title: "Buku Kas & Riwayat Pengeluaran",
      subtitle:
        "Seluruh catatan struk dan pembagian tagihan tersimpan otomatis di peramban Anda untuk memudahkan evaluasi mingguan.",
      totalSpent: "Total Pengeluaran Tercatat",
      yourShare: "Total Porsi Anda",
      entriesCount: "Jumlah Transaksi",
      searchPlaceholder: "Cari toko, item, atau tanggal...",
      allCategories: "Semua Kategori",
      emptyTitle: "Belum ada transaksi tersimpan",
      emptyDesc:
        "Analisis struk di tab Catat Struk & Patungan lalu klik 'Simpan ke Buku Kas' untuk mulai merekam pengeluaran harian.",
      goScanBtn: "Catat Struk Pertama",
      colDate: "Tanggal",
      colMerchant: "Toko / Sumber",
      colCategory: "Kategori Utama",
      colSplit: "Patungan",
      colTotal: "Total Struk",
      colYourShare: "Porsi Anda",
      deleteBtn: "Hapus",
    },
    brief: {
      title: "Ringkasan Proyek & Panduan Demo",
      close: "Tutup",
      problemHeading: "Problem Statement",
      problemText:
        "Dalam keseharian, mahasiswa dan rumah tangga muda sering kehilangan kendali atas tiga hal rutin: struk belanja yang menumpuk tanpa dicatat (dan sulit dibagi saat patungan), bahan dapur yang terbuang karena bingung mau dimasak apa, serta daftar tugas harian yang berantakan sehingga menunda pekerjaan penting.",
      solutionHeading: "Solution & Features",
      solutionItems: [
        "Catat Struk & Patungan: Ekstraksi otomatis item, harga, pajak, kategori, dan hitung patungan dari foto struk atau teks.",
        "Resep Isi Kulkas: Mengenali bahan makanan dari foto kulkas/dapur dan menyusun resep praktis plus estimasi belanja tambahan.",
        "Prioritas Tugas Harian: Mengubah catatan tulisan tangan atau daftar acak menjadi rencana aksi berbasis urgensi dan durasi.",
        "Buku Kas Lokal: Penyimpanan otomatis di peramban dengan filter kategori dan ekspor CSV tanpa perlu login rumit.",
      ],
      techHeading: "Arsitektur Teknis",
      techText:
        "Dibangun dengan Google AI Studio menggunakan model Gemini 4 Hydrogen (@google/genai SDK), kemampuan multimodal (gambar + teks), system instructions khusus per domain, serta structured outputs (responseSchema) melalui backend Express yang siap di-deploy ke Google Cloud Run.",
      demoHeading: "Alur Demo Langsung (Maks. 2 Menit)",
      demoSteps: [
        "00:00 – 00:25 | Perkenalan masalah struk menumpuk, bingung masak, dan tugas harian berantakan.",
        "00:25 – 00:55 | Buka tab Catat Struk & Patungan, klik 'Gunakan Contoh Struk', atur patungan 2 orang, jalankan analisis, dan simpan ke Buku Kas.",
        "00:55 – 01:25 | Buka tab Resep Isi Kulkas, klik 'Gunakan Contoh Bahan Dapur', jalankan analisis untuk melihat resep & daftar belanja kurang.",
        "01:25 – 01:55 | Buka tab Prioritas Tugas Harian, analisis foto catatan tulisan tangan, centang tugas, dan tunjukkan Buku Kas + ekspor CSV.",
      ],
    },
  },
  en: {
    brand: "Beresin",
    nav: {
      expense: "Receipt & Split Bill",
      pantry: "Fridge to Meal Plan",
      tasks: "Daily Task Priority",
      ledger: "Expense Ledger",
      brief: "Project Brief & Demo",
    },
    header: {
      exportCsv: "Download CSV",
      clearInput: "Clear Form",
    },
    expense: {
      title: "Scan Receipts & Split Bills",
      subtitle:
        "Upload a receipt photo or type quick spending notes for automatic item extraction, categorization, and fair bill splitting.",
      uploadLabel: "Choose or drop a receipt photo",
      uploadHint: "Supports JPG, PNG, or WebP up to 10 MB",
      sampleBtn: "Use Sample Receipt",
      noteLabel: "Spending Note (optional when photo is attached)",
      notePlaceholder:
        "Example: Iced coffee 28k, lunch for 3 people 135k, motorbike fuel 35k",
      splitLabel: "Split Between (People)",
      analyzeBtn: "Analyze Receipt & Expense",
      analyzingBtn: "Analyzing receipt...",
      saveBtn: "Save to Ledger",
      savedNotice: "Saved to Expense Ledger",
      emptyTitle: "Extracted receipt details will appear here",
      emptyDesc:
        "Click 'Use Sample Receipt' or upload your own receipt photo to inspect itemized totals and split-bill shares.",
      colItem: "Item",
      colCategory: "Category",
      colQty: "Qty",
      colTotal: "Amount",
      subtotal: "Subtotal",
      tax: "Tax / Service",
      total: "Grand Total",
      perPerson: "Per Person Share",
      tipHeading: "Practical Savings Tip",
    },
    pantry: {
      title: "Turn Kitchen Ingredients into Meals",
      subtitle:
        "Snap a photo of what is left in your fridge or counter to get practical home recipes and a minimal missing-item shopping list.",
      uploadLabel: "Choose or drop a kitchen photo",
      uploadHint: "Fridge shelf, countertop ingredients, or pantry items",
      sampleBtn: "Use Sample Kitchen Photo",
      noteLabel: "Additional Ingredients Note (optional)",
      notePlaceholder:
        "Example: 3 eggs, firm tofu, bok choy, shallots, garlic, sweet soy sauce",
      servingsLabel: "Servings",
      prefLabel: "Meal Style",
      prefOptions: ["Quick Home Meal", "Budget Friendly", "High Protein", "Family Style"],
      analyzeBtn: "Generate Meals & Shopping List",
      analyzingBtn: "Identifying ingredients...",
      emptyTitle: "Meal recommendations will appear here",
      emptyDesc:
        "Upload an ingredients photo or click 'Use Sample Kitchen Photo' to detect ingredients and generate 3 practical recipes.",
      detectedHeading: "Detected Ingredients",
      recipesHeading: "Recommended Meals",
      missingHeading: "Missing Items to Buy",
      stepsHeading: "Quick Steps",
      wasteHeading: "Storage & Zero-Waste Tip",
      addShoppingBtn: "Add Missing Items to Tasks",
      addedShoppingNotice: "Added to Daily Task Priority",
    },
    tasks: {
      title: "Organize Daily Tasks & Handwritten Notes",
      subtitle:
        "Photograph a handwritten sticky note or paste messy to-dos to organize them into a realistic schedule based on your available hours.",
      uploadLabel: "Choose or drop a handwritten note photo",
      uploadHint: "Sticky notes, notebook pages, or errand lists",
      sampleBtn: "Use Sample Note",
      noteLabel: "Messy Task List / Notes",
      notePlaceholder:
        "Example: Pay electricity bill before 5 PM, buy drinking water gallon, do laundry, drop off package, prep afternoon slides",
      hoursLabel: "Available Hours Today",
      analyzeBtn: "Build Action Plan",
      analyzingBtn: "Organizing tasks...",
      emptyTitle: "Structured action plan will appear here",
      emptyDesc:
        "Click 'Use Sample Note' or type your tasks to sort them by urgency, duration, and first concrete action step.",
      activeListHeading: "Active Daily Action List",
      clearDoneBtn: "Clear Completed",
      allFilter: "All",
      firstStepLabel: "First step:",
      focusHeading: "Today's Focus Advice",
    },
    ledger: {
      title: "Expense Ledger & History",
      subtitle:
        "All saved receipts and split-bill records stay stored locally in your browser for instant weekly tracking without login friction.",
      totalSpent: "Total Recorded Spending",
      yourShare: "Your Total Share",
      entriesCount: "Saved Transactions",
      searchPlaceholder: "Search merchant, item, or date...",
      allCategories: "All Categories",
      emptyTitle: "No saved transactions yet",
      emptyDesc:
        "Analyze a receipt in Receipt & Split Bill and click 'Save to Ledger' to begin recording daily expenses.",
      goScanBtn: "Log First Receipt",
      colDate: "Date",
      colMerchant: "Merchant",
      colCategory: "Primary Category",
      colSplit: "Split",
      colTotal: "Receipt Total",
      colYourShare: "Your Share",
      deleteBtn: "Remove",
    },
    brief: {
      title: "Project Brief & Demo Guide",
      close: "Close",
      problemHeading: "Problem Statement",
      problemText:
        "Everyday students and young households struggle with three recurring bottlenecks: unlogged paper receipts and awkward split bills, wasted groceries from not knowing what to cook with leftover ingredients, and scattered daily errands that cause missed deadlines.",
      solutionHeading: "Solution & Features",
      solutionItems: [
        "Receipt & Split Bill: Extracts itemized prices, taxes, categories, and per-person split amounts from receipt photos or quick notes.",
        "Fridge to Meal Plan: Detects ingredients from photos and builds 3 practical recipes with minimal missing-item cost estimates.",
        "Daily Task Priority: Converts handwritten notes or messy text into urgency-sorted action plans with time slots and first steps.",
        "Local Expense Ledger: Instant browser persistence, search/filtering, and CSV export with zero login barrier for judges.",
      ],
      techHeading: "Technical Architecture",
      techText:
        "Built in Google AI Studio using Gemini 4 Hydrogen (@google/genai SDK), multimodal vision + text inputs, domain-tuned system instructions, and strict JSON structured outputs via an Express server ready for Google Cloud Run.",
      demoHeading: "2-Minute Live Demo Flow",
      demoSteps: [
        "00:00 – 00:25 | Introduce the three daily household bottlenecks.",
        "00:25 – 00:55 | Open Receipt & Split Bill, load sample receipt, split by 2 people, run Gemini analysis, and save to Ledger.",
        "00:55 – 01:25 | Switch to Fridge to Meal Plan, load sample kitchen photo, run analysis, and send missing items to Tasks.",
        "01:25 – 01:55 | Open Daily Task Priority, analyze handwritten note photo, check off tasks, and export CSV from Ledger.",
      ],
    },
  },
};
