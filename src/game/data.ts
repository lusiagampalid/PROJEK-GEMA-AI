import { KamusTerm, MissionMeta } from './types';
import { AssetLiabilityBucket, DocType, ShopTerm } from './rules';

export const MISSIONS: MissionMeta[] = [
  {
    id: 1,
    locationName: 'Tamu Mingguan Kampung',
    title: 'Gerai di Tamu',
    subtitle: 'Urus jualan pisang goreng & sayur kampung ketika hari cerah dan hari hujan.',
    topicTag: 'Harga Kos, Harga Jual, Untung & Rugi',
    emoji: '🍌',
    rewardRM: 27,
    badgeName: 'Penjaga Gerai Cekap',
    badgeEmoji: '🧺',
  },
  {
    id: 2,
    locationName: 'Kedai Pekan',
    title: 'Belanja Bijak di Pekan',
    subtitle: 'Beli beg sekolah, alat kebun dan barang dapur dengan tawaran terbaik.',
    topicTag: 'Diskaun, Rebat & Baucar',
    emoji: '🛍️',
    rewardRM: 30,
    badgeName: 'Pembeli Pintar Pekan',
    badgeEmoji: '🏷️',
  },
  {
    id: 3,
    locationName: 'Pejabat & Restoran Pekan',
    title: 'Detektif Dokumen',
    subtitle: 'Periksa kertas tempahan pembekal, bil rumah, resit kedai dan caj restoran.',
    topicTag: 'Invois, Bil, Resit & Cukai Perkhidmatan',
    emoji: '🔎',
    rewardRM: 32,
    badgeName: 'Detektif Dokumen Teliti',
    badgeEmoji: '🧾',
  },
  {
    id: 4,
    locationName: 'Bank & Koperasi',
    title: 'Gandakan Simpanan',
    subtitle: 'Simpan untung di bank dan labur di koperasi, lalu lajukan masa 1 tahun!',
    topicTag: 'Faedah & Dividen',
    emoji: '🏦',
    rewardRM: 25,
    badgeName: 'Pelabur Muda Harapan',
    badgeEmoji: '🌱',
  },
  {
    id: 5,
    locationName: 'Rumah Kampung',
    title: 'Kemas Harta Keluarga',
    subtitle: 'Asingkan harta milik sendiri dan hutang yang perlu dibayar dengan pantas.',
    topicTag: 'Aset & Liabiliti',
    emoji: '🏡',
    rewardRM: 30,
    badgeName: 'Pengurus Harta Keluarga',
    badgeEmoji: '🗝️',
  },
  {
    id: 6,
    locationName: 'Pusat Perlindungan',
    title: 'Lindungi Keluarga',
    subtitle: 'Bersedia menghadapi banjir musim tengkujuh dan kemalangan motosikal.',
    topicTag: 'Insurans & Takaful',
    emoji: '🛡️',
    rewardRM: 40,
    badgeName: 'Perisai Keluarga Kampung',
    badgeEmoji: '☂️',
  },
];

export const KAMUS_POKET: KamusTerm[] = [
  {
    id: 'harga-kos',
    term: 'Harga Kos',
    emoji: '🛒',
    category: 'Perniagaan',
    simpleMeaning: 'Harga asal yang dibayar oleh peniaga untuk membeli barang atau bahan mentah.',
    kampungExample: 'Beli pisang, tepung dan minyak masak RM 25 untuk buat pisang goreng.',
  },
  {
    id: 'harga-jual',
    term: 'Harga Jual',
    emoji: '💵',
    category: 'Perniagaan',
    simpleMeaning: 'Harga barang yang dijual oleh peniaga kepada pelanggan.',
    kampungExample: 'Hasil jualan semua pisang goreng di Tamu berjumlah RM 40.',
  },
  {
    id: 'untung',
    term: 'Untung',
    emoji: '📈',
    category: 'Perniagaan',
    simpleMeaning: 'Lebihan wang apabila Harga Jual lebih tinggi daripada Harga Kos.',
    kampungExample: 'Jual RM 40 - Kos RM 25 = Untung RM 15.',
  },
  {
    id: 'rugi',
    term: 'Rugi',
    emoji: '📉',
    category: 'Perniagaan',
    simpleMeaning: 'Kekurangan wang apabila Harga Jual lebih rendah daripada Harga Kos.',
    kampungExample: 'Hari hujan terpaksa jual sayur RM 22 walaupun kos beli RM 30 (Rugi RM 8).',
  },
  {
    id: 'diskaun',
    term: 'Diskaun',
    emoji: '🏷️',
    category: 'Perniagaan',
    simpleMeaning: 'Potongan harga daripada harga asal sesuatu barang pada tanda harga.',
    kampungExample: 'Beg sekolah RM 50 ada potongan 20%, jadi bayar RM 40 sahaja.',
  },
  {
    id: 'rebat',
    term: 'Rebat',
    emoji: '💸',
    category: 'Perniagaan',
    simpleMeaning: 'Pulangan wang tunai atau tolakan sebahagian bayaran selepas pembelian dibuat.',
    kampungExample: 'Beli alat kebun RM 80 dan dapat pulangan tunai RM 10 selepas bayar.',
  },
  {
    id: 'baucar',
    term: 'Baucar',
    emoji: '🎟️',
    category: 'Perniagaan',
    simpleMeaning: 'Dokumen atau kupon bernilai wang yang boleh ditukar dengan barang atau perkhidmatan.',
    kampungExample: 'Guna kupon hadiah RM 15 untuk potong harga barang dapur di kedai pekan.',
  },
  {
    id: 'invois',
    term: 'Invois',
    emoji: '📋',
    category: 'Dokumen & Cukai',
    simpleMeaning: 'Senarai barang atau perkhidmatan berserta harga yang dihantar kepada pembeli untuk dituntut bayaran (belum dibayar).',
    kampungExample: 'Senarai tempahan stok tepung & minyak dari pembekal yang perlu dibayar dalam 14 hari.',
  },
  {
    id: 'bil',
    term: 'Bil',
    emoji: '💡',
    category: 'Dokumen & Cukai',
    simpleMeaning: 'Penyata terperinci bagi bayaran perkhidmatan atau pembelian yang telah digunakan.',
    kampungExample: 'Penyata bayaran elektrik dan air bulanan rumah kampung.',
  },
  {
    id: 'resit',
    term: 'Resit',
    emoji: '🧾',
    category: 'Dokumen & Cukai',
    simpleMeaning: 'Dokumen rasmi sebagai bukti bahawa pembayaran telah selesai dibuat.',
    kampungExample: 'Slip bercetak yang diberi selepas membayar di kaunter kedai runcit.',
  },
  {
    id: 'cukai-perkhidmatan',
    term: 'Cukai Perkhidmatan',
    emoji: '🍽️',
    category: 'Dokumen & Cukai',
    simpleMeaning: 'Cukai kerajaan yang dikenakan atas perkhidmatan tertentu seperti makan di restoran atau penginapan.',
    kampungExample: 'Caj tambahan 6% pada bil makan keluarga di restoran pekan.',
  },
  {
    id: 'faedah',
    term: 'Faedah',
    emoji: '🏦',
    category: 'Simpanan & Harta',
    simpleMeaning: 'Wang ganjaran yang diberikan oleh bank kepada penyimpan yang menyimpan wang dalam akaun simpanan.',
    kampungExample: 'Simpan RM 100 di bank dengan kadar 3% setahun, dapat tambahan RM 3.',
  },
  {
    id: 'dividen',
    term: 'Dividen',
    emoji: '🌾',
    category: 'Simpanan & Harta',
    simpleMeaning: 'Perkongsian keuntungan yang diagihkan kepada pelabur saham atau ahli koperasi.',
    kampungExample: 'Labur RM 100 dalam Amanah Saham / Koperasi dengan kadar 6%, dapat RM 6.',
  },
  {
    id: 'aset',
    term: 'Aset',
    emoji: '🏡',
    category: 'Simpanan & Harta',
    simpleMeaning: 'Harta benda bernilai yang dimiliki sepenuhnya oleh seseorang atau keluarga.',
    kampungExample: 'Tanah kebun keluarga, wang simpanan tabung, dan motosikal yang sudah habis bayar.',
  },
  {
    id: 'liabiliti',
    term: 'Liabiliti',
    emoji: '💳',
    category: 'Simpanan & Harta',
    simpleMeaning: 'Hutang atau tanggungan kewangan yang wajib dibayar kepada pihak lain.',
    kampungExample: 'Ansuran bulanan pikap 4x4, hutang kedai pembekal, dan pinjaman bank.',
  },
  {
    id: 'insurans',
    term: 'Insurans',
    emoji: '📄',
    category: 'Perlindungan',
    simpleMeaning: 'Perlindungan kewangan konvensional di mana syarikat membayar ganti rugi apabila berlaku musibah.',
    kampungExample: 'Bayar premium tahunan supaya kos baiki kereta atau gerai akibat banjir ditanggung.',
  },
  {
    id: 'takaful',
    term: 'Takaful',
    emoji: '🤝',
    category: 'Perlindungan',
    simpleMeaning: 'Skim perlindungan kewangan patuh syariah berasaskan konsep saling membantu melalui sumbangan bersama.',
    kampungExample: 'Penduduk menyumbang dalam tabung bersama untuk membantu ahli yang ditimpa musibah.',
  },
];

export interface ShopSituationCard {
  id: 'beg' | 'kebun' | 'dapur';
  emoji: string;
  itemTitle: string;
  originalPrice: number;
  scenarioText: string;
  highlightBadge: string;
  finalPriceText: string;
  options: ShopTerm[];
}

export const SHOP_CARDS: ShopSituationCard[] = [
  {
    id: 'beg',
    emoji: '🎒',
    itemTitle: 'Beg Sekolah Baharu',
    originalPrice: 50,
    scenarioText: 'Di rak Kedai Pekan, beg sekolah berharga RM 50 ada tanda promosi "Potongan 20% Terus di Tanda Harga"!',
    highlightBadge: 'Potongan 20% pada tanda harga',
    finalPriceText: 'Harga bayar terus turun menjadi RM 40.',
    options: ['Diskaun', 'Rebat', 'Baucar'],
  },
  {
    id: 'kebun',
    emoji: '🧰',
    itemTitle: 'Set Peralatan Kebun (Cangkul & Sabit)',
    originalPrice: 80,
    scenarioText: 'Kamu membayar penuh RM 80 di kaunter, lalu kedai memberi pulangan tunai RM 10 sebagai tolakan selepas pembelian.',
    highlightBadge: 'Pulangan wang RM 10 selepas pembelian',
    finalPriceText: 'Kos bersih selepas pulangan ialah RM 70.',
    options: ['Diskaun', 'Rebat', 'Baucar'],
  },
  {
    id: 'dapur',
    emoji: '🎁',
    itemTitle: 'Barang Dapur (Beras & Gula)',
    originalPrice: 45,
    scenarioText: 'Mak memberi sekeping kupon hadiah bernilai RM 15 daripada Koperasi Kampung untuk ditukar dengan barang dapur.',
    highlightBadge: 'Kupon hadiah bernilai RM 15',
    finalPriceText: 'Guna kupon RM 15, baki dibayar cuma RM 30.',
    options: ['Diskaun', 'Rebat', 'Baucar'],
  },
];

export interface DocumentCardData {
  id: 'stok' | 'elektrik' | 'runcit' | 'restoran';
  title: string;
  issuer: string;
  statusStamp: string;
  stampTone: 'amber' | 'blue' | 'emerald' | 'rose';
  cluePrompt: string;
  lines: { label: string; value: string; highlight?: boolean }[];
  totalLabel: string;
  totalValue: string;
  options: DocType[];
}

export const DOCUMENT_CARDS: DocumentCardData[] = [
  {
    id: 'stok',
    title: 'SENARAI TEMPAHAN STOK',
    issuer: 'Pembekal Bahan Mentah Jaya, Pekan',
    statusStamp: 'BELUM DIBAYAR (Tempoh 14 Hari)',
    stampTone: 'amber',
    cluePrompt: 'Kamu baru menerima stok tepung & minyak untuk gerai Tamu, dan belum membuat bayaran lagi. Apakah dokumen ini?',
    lines: [
      { label: 'Tepung Goreng Pisang (10 kg)', value: 'RM 32.00' },
      { label: 'Minyak Masak Paket (5 kg)', value: 'RM 28.00' },
    ],
    totalLabel: 'Jumlah Perlu Dibayar',
    totalValue: 'RM 60.00',
    options: ['Invois', 'Bil', 'Resit', 'Cukai Perkhidmatan'],
  },
  {
    id: 'elektrik',
    title: 'PENYATA BULANAN UTILITI',
    issuer: 'Syarikat Bekalan Elektrik & Air Kampung',
    statusStamp: 'PENYATA BULANAN',
    stampTone: 'blue',
    cluePrompt: 'Kertas ini tiba di peti surat rumah kampung setiap hujung bulan untuk menyemak caj elektrik dan air rumah. Apakah nama dokumen ini?',
    lines: [
      { label: 'Penggunaan Elektrik Rumah (145 kWj)', value: 'RM 31.80' },
      { label: 'Bekalan Air Bersih Kampung', value: 'RM 12.20' },
    ],
    totalLabel: 'Caj Semasa Bulan Ini',
    totalValue: 'RM 44.00',
    options: ['Invois', 'Bil', 'Resit', 'Cukai Perkhidmatan'],
  },
  {
    id: 'runcit',
    title: 'SLIP BUKTI BAYARAN',
    issuer: 'Kedai Runcit Pak Ali, Simpang Kampung',
    statusStamp: 'TELAH DIBAYAR TUNAI',
    stampTone: 'emerald',
    cluePrompt: 'Selepas kamu menyerahkan wang RM 20 di kaunter kedai runcit, Pak Ali mencetak slip kecil ini sebagai bukti bayaran selesai. Apakah ini?',
    lines: [
      { label: 'Gula Pasir 2 kg + Garam', value: 'RM 7.50' },
      { label: 'Tunai Diterima: RM 20.00', value: 'Baki: RM 12.50' },
    ],
    totalLabel: 'Jumlah Telah Dibayar',
    totalValue: 'RM 7.50',
    options: ['Invois', 'Bil', 'Resit', 'Cukai Perkhidmatan'],
  },
  {
    id: 'restoran',
    title: 'PENYATA MAKAN KELUARGA',
    issuer: 'Restoran Bayu Laut, Pekan',
    statusStamp: 'CAJ KERAJAAN 6%',
    stampTone: 'rose',
    cluePrompt: 'Keluarga kamu makan malam di restoran besar di pekan. Lihat baris yang berwarna merah (+ RM 4.80). Apakah caj tambahan 6% tersebut?',
    lines: [
      { label: 'Ikan Bakar & Nasi Putih (4 orang)', value: 'RM 80.00' },
      { label: 'Caj Tambahan Perkhidmatan (6%)', value: '+ RM 4.80', highlight: true },
    ],
    totalLabel: 'Jumlah Keseluruhan',
    totalValue: 'RM 84.80',
    options: ['Invois', 'Bil', 'Resit', 'Cukai Perkhidmatan'],
  },
];

export interface AssetLiabilityItem {
  id: string;
  name: string;
  emoji: string;
  detail: string;
  bucket: AssetLiabilityBucket;
}

export const ASSET_LIABILITY_ITEMS: AssetLiabilityItem[] = [
  {
    id: 'tanah',
    name: 'Tanah Kebun Keluarga',
    emoji: '🌴',
    detail: 'Geran milik penuh keluarga di kampung tanpa hutang.',
    bucket: 'Aset',
  },
  {
    id: 'van',
    name: 'Ansuran Bulanan Pikap 4x4',
    emoji: '🛻',
    detail: 'Bayaran bulanan yang masih perlu dijelaskan kepada bank.',
    bucket: 'Liabiliti',
  },
  {
    id: 'moto',
    name: 'Motosikal Sudah Habis Bayar',
    emoji: '🛵',
    detail: 'Kenderaan milik sendiri yang telah selesai dibayar penuh.',
    bucket: 'Aset',
  },
  {
    id: 'pembekal',
    name: 'Hutang Barang Kedai Pembekal',
    emoji: '📦',
    detail: 'Stok barang niaga yang diambil dahulu dan perlu dibayar nanti.',
    bucket: 'Liabiliti',
  },
  {
    id: 'tabung',
    name: 'Wang Simpanan Tabung & ASB',
    emoji: '🪙',
    detail: 'Duit simpanan tunai milik sendiri untuk masa depan.',
    bucket: 'Aset',
  },
  {
    id: 'pinjaman',
    name: 'Pinjaman Bank Modal Niaga',
    emoji: '🏦',
    detail: 'Wang pinjaman daripada bank yang wajib dibayar balik.',
    bucket: 'Liabiliti',
  },
];
