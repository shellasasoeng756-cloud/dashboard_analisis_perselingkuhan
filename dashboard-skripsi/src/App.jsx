import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';
import { 
  CheckCircle, AlertCircle, 
  BarChart3, PieChart as PieIcon, Activity, BookOpen, Search, Loader2
} from 'lucide-react';

const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('Semua');
  const [tweetData, setTweetData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sampleIndex, setSampleIndex] = useState(0);

  // --- DATA STATIS (HASIL PENELITIAN) ---
  const sentimentStats = [
    { name: 'Netral', value: 2116, color: '#94a3b8' },
    { name: 'Negatif', value: 1255, color: '#ef4444' },
    { name: 'Positif', value: 79, color: '#22c55e' },
  ];

  const accuracyData = [
    { name: 'Naïve Bayes', Akurasi: 73.59 },
    { name: 'Decision Tree', Akurasi: 96.95 },
  ];

  const topWords = [
    { word: 'selingkuh', weight: 0.0515 },
    { word: 'cerai', weight: 0.0388 },
    { word: 'manfaat', weight: 0.0189 },
    { word: 'zina', weight: 0.0008 },
    { word: 'kecewa', weight: 0.0004 },
  ];

  // Matriks sentimen 3x3 asli tidak lagi digunakan, namun label asli dipertahankan untuk referensi
  // const labelsOriginal = ["Negatif", "Netral", "Positif"];
  // const matrixNBOriginal = [[196, 28, 6], [103, 281, 24], [7, 5, 5]];
  // const matrixDTOriginal = [[222, 7, 1], [8, 399, 1], [0, 3, 14]];

  // --- DATA BARU BERDASARKAN GAMBAR (BINARY GLOBAL SUMMARY) ---
  const labelsBinary = ["Bukan Kelas Tersebut", "Kelas Tersebut"];

  // Data dari image_1.png: "Global Multi-label Confusion Matrix (Semua Kelas)"
  const matrixOverallGlobal = [
    [1137, 173],
    [173, 482]
  ];

  // Data dari image_0.png: "Global Multi-label Confusion Matrix - Decision Tree"
  const matrixDTGlobal = [
    [1290, 20],
    [20, 635]
  ];

  // --- LOGIKA MEMBACA DATA CSV ---
  useEffect(() => {
    Papa.parse('/data_selebriti_final_cleaned.csv', {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const formattedData = results.data
          .filter(row => row.full_text) // Memastikan baris memiliki teks
          .map((row, index) => {
            // Logika pelabelan otomatis sederhana untuk simulasi dashboard
            let rowSentiment = 'Netral'; 
            const text = (row.full_text || '').toLowerCase();
            if (text.includes('kecewa') || text.includes('selingkuh') || text.includes('cerai')) rowSentiment = 'Negatif';
            else if (text.includes('akur') || text.includes('baik') || text.includes('semangat') || text.includes('manfaat')) rowSentiment = 'Positif';

            return {
              id: index,
              username: row.username || 'Anonim',
              full_text: row.full_text || '',
              text_clean: row.text_clean || '',
              text_casefold: row.text_casefold || '',
              text_final: row.text_final || '',
              sentiment: rowSentiment,
            };
          });
        setTweetData(formattedData);
        setIsLoading(false);
      }
    });
  }, []);

  // --- LOGIKA PENCARIAN AKTIF ---
  const filteredTweets = tweetData.filter(tweet => {
    const query = searchQuery.toLowerCase();
    const matchesSearch = 
      tweet.full_text.toLowerCase().includes(query) || 
      tweet.username.toLowerCase().includes(query) ||
      tweet.text_final.toLowerCase().includes(query);
      
    const matchesFilter = sentimentFilter === 'Semua' || tweet.sentiment === sentimentFilter;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900 pb-20">
      <header className="max-w-7xl mx-auto mb-8 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-indigo-900 uppercase tracking-tight">Dashboard Hasil Analisis Sentimen</h1>
            <p className="text-slate-500 text-sm">Studi Kasus: Perceraian Akibat Perselingkuhan pada Media Sosial X</p>
          </div>
          <div className="bg-indigo-600 px-6 py-2 rounded-xl text-white font-bold shadow-lg shadow-indigo-100 italic">
            Shella Sasoeng | 22210179
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto space-y-8">
        {/* ROW 1: DIAGRAM */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><PieIcon size={18}/> Distribusi Data Sentimen</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sentimentStats} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={5} dataKey="value">
                    {sentimentStats.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 text-center">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 justify-center"><BarChart3 size={18}/> Akurasi: Naïve Bayes vs Decision Tree</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={accuracyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="Akurasi" radius={[10, 10, 0, 0]}>
                    <Cell fill="#94a3b8" />
                    <Cell fill="#4f46e5" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* ROW 2: HEATMAPS - DIPERBARUI BERDASARKAN GAMBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Heatmap Semua Kelas (Global Summary) - Judul dan matriks diperbarui */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-6 bg-blue-400 rounded-full"></div>
                <h2 className="text-xl font-bold">Heatmap Naive Bayes</h2>
              </div>
              {/* Warna diubah menjadi hijau untuk mencocokkan image_1.png */}
              <HeatmapGrid matrix={matrixOverallGlobal} labels={labelsBinary} max={Math.max(...matrixOverallGlobal.flat())} color="rgba(34, 197, 94," />
            </div>
            
            <div className="mt-8 p-5 bg-blue-50 rounded-2xl border border-blue-100">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3 text-blue-700">
                <CheckCircle size={16}/>  Analisis Matriks Multi-Label Confusion Matrix Naive Bayes :
              </h3>
              {/* Teks analisis ditulis ulang untuk summary biner lintas-kelas */}
              <ul className="text-xs text-blue-900 leading-relaxed font-medium space-y-2 list-disc list-outside ml-4 text-left">
                <li><span className="font-bold">Performa yang Seimbang:</span> Model secara keseluruhan menunjukkan performa yang seimbang dalam membedakan data relevan ('Kelas Tersebut') dari data yang tidak relevan ('Bukan Kelas Tersebut') lintas semua kelas sentimen.</li>
                <li><span className="font-bold">Prediksi Dominan Benar:</span> Blok diagonal utama (1137 dan 482) menunjukkan jumlah tebakan yang benar yang sangat tinggi, memberikan gambaran agregat yang solid mengenai performa model secara keseluruhan.</li>
              </ul>
            </div>
          </div>

          {/* Heatmap Decision Tree (Global Summary) - Judul dan matriks diperbarui */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-6 bg-indigo-600 rounded-full"></div>
                <h2 className="text-xl font-bold text-indigo-900">Heatmap: Decision Tree</h2>
              </div>
              {/* Warna tetap indigo/biru tua seperti sebelumnya karena mencocokkan image_0.png */}
              <HeatmapGrid matrix={matrixDTGlobal} labels={labelsBinary} max={Math.max(...matrixDTGlobal.flat())} color="rgba(79, 70, 229," />
            </div>

            <div className="mt-8 p-5 bg-indigo-50 rounded-2xl border border-indigo-100">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3 text-indigo-700">
                <CheckCircle size={16}/> Analisis Matriks Multi-Label Confusion Matrix Decision Tree:
              </h3>
              {/* Teks analisis ditulis ulang untuk summary biner global */}
              <ul className="text-xs text-indigo-900 leading-relaxed font-medium space-y-2 list-disc list-outside ml-4 text-left">
                <li><span className="font-bold">Akurasi Superior dan Tajam:</span> Sel-sel diagonal utama berwarna pekat (1290 dan 635) mendominasi, membuktikan dominasi luar biasa dari tebakan yang tepat.</li>
                <li><span className="font-bold">Presisi dan Sensitivitas Tinggi:</span> Jumlah kesalahan klasifikasi sangat minimal (hanya 20 kesalahan per jenis) dibandingkan dengan ribuan tebakan benar, menunjukkan ketelitian struktur aturan pohon keputusan yang tajam dalam membedakan data relevan.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* ROW 3: KDD & TF-IDF */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-indigo-900 text-white p-6 rounded-3xl shadow-xl flex flex-col">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><Activity size={20}/> Simulasi Preprocessing</h2>
            {!isLoading && tweetData.length > 0 && (
              <div className="space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <KddItem title="Full Text" content={tweetData[sampleIndex].full_text} />
                  <KddItem title="Cleaning" content={tweetData[sampleIndex].text_clean} />
                  <KddItem title="Casefolding" content={tweetData[sampleIndex].text_casefold} />
                  <KddItem title="Stemming" content={tweetData[sampleIndex].text_final} />
                </div>
                <button onClick={() => setSampleIndex((prev) => (prev + 1) % tweetData.length)} className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-sm font-bold shadow-md transition-colors">
                  🔄 Ganti Contoh Data
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><BookOpen size={18}/> Top Keywords (Bobot TF-IDF)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-3 font-semibold text-slate-500 text-xs uppercase">Peringkat</th>
                    <th className="pb-3 font-semibold text-slate-500 text-xs uppercase">Kata Kunci</th>
                    <th className="pb-3 font-semibold text-slate-500 text-xs uppercase">Bobot</th>
                    <th className="pb-3 font-semibold text-slate-500 text-xs uppercase">Visual</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {topWords.map((item, idx) => (
                    <tr key={item.word}>
                      <td className="py-3 text-sm text-slate-500">#{idx + 1}</td>
                      <td className="py-3 font-bold text-indigo-700 capitalize">{item.word}</td>
                      <td className="py-3 text-sm font-mono text-slate-600">{item.weight.toFixed(4)}</td>
                      <td className="py-3 w-40">
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-500 h-full" style={{ width: `${(item.weight / topWords[0].weight) * 100}%` }}></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ROW 4: PENCARIAN AKTIF */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <h2 className="text-lg font-bold flex items-center gap-2"><Search size={18}/> Eksplorasi Data Cuitan ({tweetData.length} Baris)</h2>
            <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16}/>
                <input 
                  type="text" 
                  placeholder="Ketik kata kunci di sini..." 
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all" 
                  value={searchQuery} 
                  onChange={e => setSearchQuery(e.target.value)} 
                />
              </div>
              <select className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-bold outline-none cursor-pointer" value={sentimentFilter} onChange={e => setSentimentFilter(e.target.value)}>
                {["Semua", "Positif", "Negatif", "Netral"].map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {isLoading ? <div className="text-center py-10"><Loader2 className="animate-spin inline-block text-indigo-500"/></div> : 
              filteredTweets.length > 0 ? (
                filteredTweets.slice(0, 50).map(t => (
                  <div key={t.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row justify-between gap-4 hover:bg-white hover:shadow-md transition-all">
                    <div className="flex-1">
                      <p className="text-[10px] font-bold text-indigo-500 mb-1 uppercase">@{t.username}</p>
                      <p className="text-sm text-slate-700 leading-relaxed italic">"{t.full_text}"</p>
                    </div>
                    <div className="shrink-0 flex items-center">
                      <span className={`px-4 py-1 rounded-full text-[10px] font-bold shadow-sm ${t.sentiment === 'Negatif' ? 'bg-red-500 text-white' : t.sentiment === 'Positif' ? 'bg-green-500 text-white' : 'bg-slate-400 text-white'}`}>{t.sentiment}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                  <AlertCircle size={32} className="mx-auto mb-2 opacity-20"/>
                  Hasil tidak ditemukan untuk "{searchQuery}"
                </div>
              )
            }
          </div>
        </div>
      </main>
    </div>
  );
};

// --- KOMPONEN PEMBANTU - DIUBAH UNTUK MATRIKS BINER 2X2 ---
const HeatmapGrid = ({ matrix, labels, max, color }) => (
  <div className="flex">
    <div className="flex flex-col justify-around mr-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest pt-8 pb-4">
      <div className="-rotate-90">Aktual</div>
    </div>
    <div className="flex-1">
      {/* grid-cols-4 diubah menjadi grid-cols-3 untuk menampung label biner dan 2 kolom data */}
      <div className="grid grid-cols-3 gap-1 text-[10px] text-center font-bold mb-2">
        <div></div>{labels.map(l => <div key={l} className="text-slate-400 uppercase">{l}</div>)}
        {labels.map((l, i) => (
          <React.Fragment key={l}>
            <div className="flex items-center justify-end pr-3 text-slate-400">{l}</div>
            {matrix[i].map((val, j) => {
              const intensity = Math.max(0.05, val / max);
              return (
                <div key={j} className={`py-6 rounded-lg border text-lg flex justify-center items-center font-bold ${intensity > 0.5 ? 'text-white' : 'text-slate-800'}`}
                  style={{ backgroundColor: `${color} ${intensity})`, borderColor: `${color} ${intensity + 0.1})` }}>
                  {val}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="text-center mt-4 text-[10px] font-bold text-slate-400 uppercase">Prediksi Model</div>
    </div>
  </div>
);

const KddItem = ({ title, content }) => (
  <div className="bg-indigo-800/50 p-4 rounded-2xl border border-indigo-700/50 mb-3 last:mb-0 shadow-inner">
    <p className="text-[9px] text-indigo-300 font-bold uppercase mb-1 tracking-widest">{title}</p>
    <p className="text-[11px] line-clamp-2 leading-relaxed h-8 font-mono">{content}</p>
  </div>
);

export default App;