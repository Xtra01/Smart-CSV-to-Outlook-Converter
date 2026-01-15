import React, { useState } from 'react';
import ArticleSection from './components/ArticleSection';
import ConverterSection from './components/ConverterSection';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'article' | 'app'>('home');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center cursor-pointer" onClick={() => setView('home')}>
              <div className="w-8 h-8 bg-outlook-600 rounded flex items-center justify-center text-white font-bold mr-3">
                C
              </div>
              <span className="font-bold text-xl text-slate-800 tracking-tight">CSV2Outlook <span className="font-light text-slate-500">Smart</span></span>
              <span className="ml-2 px-2 py-0.5 rounded text-xs font-semibold bg-indigo-100 text-indigo-700">AI Powered</span>
            </div>
            <nav className="flex space-x-4">
              <button 
                onClick={() => setView('app')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${view === 'app' ? 'bg-outlook-50 text-outlook-600' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Uygulama
              </button>
              <button 
                onClick={() => setView('article')}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${view === 'article' ? 'bg-outlook-50 text-outlook-600' : 'text-slate-600 hover:text-slate-900'}`}
              >
                Teknoloji & Rehber
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          {/* Home View */}
          {view === 'home' && (
            <div className="text-center py-20 animate-fade-in">
              <h1 className="text-5xl font-extrabold text-slate-900 mb-6">
                Herhangi bir CSV'yi <span className="text-outlook-600">Akıllıca</span> Outlook'a Uyarlayın
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10">
                Sütun eşleştirme derdine son. Dağınık Excel/CSV dosyalarını yükleyin, yapay zeka sizin için sütunları eşleştirsin, verileri temizlesin ve Outlook formatına çevirsin.
              </p>
              
              <div className="flex justify-center space-x-6">
                <button 
                  onClick={() => setView('app')}
                  className="px-8 py-4 bg-outlook-600 text-white rounded-lg font-bold text-lg hover:bg-outlook-700 transition-all shadow-xl hover:shadow-outlook-500/40 hover:-translate-y-1"
                >
                  Dosya Dönüştür
                </button>
                <button 
                  onClick={() => setView('article')}
                  className="px-8 py-4 bg-white text-slate-700 border border-slate-300 rounded-lg font-bold text-lg hover:bg-slate-50 transition-all shadow-sm"
                >
                  Neden CSV?
                </button>
              </div>

              <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
                <FeatureCard 
                  title="Akıllı Sütun Eşleme" 
                  desc="Dosyanızda 'Cep', 'Tel', 'GSM' yazması fark etmez. AI bunu 'Mobile Phone' olarak Outlook'a tanımlar."
                />
                <FeatureCard 
                  title="Veri Standardizasyonu" 
                  desc="Telefon numaralarını uluslararası formata (+90) çevirir, birleşik isimleri (Ad Soyad) otomatik ayırır."
                />
                <FeatureCard 
                  title="Encoding Sorunlarına Son" 
                  desc="Türkçe karakter sorunlarını (Ã¼ -> ü) ve noktalı virgül (;) ayrım sorunlarını çözer."
                />
              </div>
            </div>
          )}

          {/* Article View */}
          {view === 'article' && (
            <ArticleSection onBack={() => setView('home')} />
          )}

          {/* App View */}
          {view === 'app' && (
            <ConverterSection />
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-slate-500 text-sm">
            © {new Date().getFullYear()} Smart CSV2Outlook. Powered by Google Gemini.
          </p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ title: string, desc: string }> = ({ title, desc }) => (
  <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow text-left">
    <div className="h-2 w-10 bg-outlook-500 rounded mb-4"></div>
    <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-600">{desc}</p>
  </div>
);

export default App;