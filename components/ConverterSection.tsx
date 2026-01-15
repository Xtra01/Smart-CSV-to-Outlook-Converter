import React, { useState, useRef } from 'react';
import { Contact, OUTLOOK_CSV_HEADERS } from '../types';
import { cleanAndFormatContacts } from '../services/geminiService';
import { ArrowDownTrayIcon, SparklesIcon, DocumentArrowUpIcon } from '@heroicons/react/24/outline';

const ConverterSection: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'upload' | 'processing' | 'preview'>('upload');
  const [fileName, setFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setStep('processing');
    setIsProcessing(true);

    const reader = new FileReader();

    reader.onload = async (event) => {
      const text = event.target?.result;
      if (typeof text !== 'string') {
        alert("Dosya okunamadı.");
        setStep('upload');
        setIsProcessing(false);
        return;
      }

      try {
        // Send the real CSV content to Gemini
        const cleanedData = await cleanAndFormatContacts(text);
        setContacts(cleanedData);
        setStep('preview');
      } catch (error) {
        console.error(error);
        alert("Hata: CSV verisi işlenemedi. Lütfen dosya formatını kontrol edin.");
        setStep('upload');
      } finally {
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      alert("Dosya okuma hatası.");
      setStep('upload');
      setIsProcessing(false);
    };

    // Read the file as text (supports CSV, TXT)
    reader.readAsText(file); 
  };

  const downloadCsv = () => {
    // Generate CSV content with BOM for Excel/Outlook UTF-8 compatibility
    const BOM = "\uFEFF"; 
    const headerRow = OUTLOOK_CSV_HEADERS.join(',');
    const rows = contacts.map(c => [
      `"${c.firstName}"`,
      `"${c.lastName}"`,
      `"${c.email}"`,
      `"${c.phoneMobile}"`,
      `"${c.phoneBusiness}"`,
      `"${c.company}"`,
      `"${c.jobTitle}"`
    ].join(','));

    const csvContent = BOM + [headerRow, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Outlook_Import_${fileName.split('.')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-5xl mx-auto">
      
      {/* Upload Stage */}
      {step === 'upload' && (
        <div className="bg-white p-12 rounded-2xl shadow-xl border border-dashed border-outlook-500 text-center animate-fade-in group hover:bg-slate-50 transition-colors">
          <div className="mb-6 flex justify-center">
            <div className="p-5 bg-outlook-50 rounded-full group-hover:scale-110 transition-transform duration-300">
               <DocumentArrowUpIcon className="w-16 h-16 text-outlook-600" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-3">CSV Dosyanızı Yükleyin</h2>
          <p className="text-slate-500 mb-8 max-w-xl mx-auto text-lg">
            Google Contacts, Excel veya başka bir kaynaktan aldığınız dağınık CSV dosyasını seçin. Format ne olursa olsun, Outlook'a uygun hale getireceğiz.
          </p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden" 
            accept=".csv,.txt" 
          />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center px-10 py-4 bg-outlook-600 text-white rounded-xl font-bold text-lg hover:bg-outlook-700 transition-all shadow-lg hover:shadow-outlook-500/30"
          >
            Dosya Seç (.csv)
          </button>
          <div className="mt-6 flex justify-center space-x-4 text-xs text-slate-400">
             <span className="flex items-center"><span className="w-2 h-2 bg-green-400 rounded-full mr-1"></span>UTF-8 Destekli</span>
             <span className="flex items-center"><span className="w-2 h-2 bg-blue-400 rounded-full mr-1"></span>Otomatik Eşleşme</span>
          </div>
        </div>
      )}

      {/* Processing Stage */}
      {step === 'processing' && (
        <div className="bg-white p-16 rounded-2xl shadow-lg text-center animate-pulse flex flex-col items-center">
          <div className="relative">
             <div className="animate-spin rounded-full h-20 w-20 border-t-4 border-b-4 border-outlook-600"></div>
             <SparklesIcon className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-outlook-600" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mt-8">Yapay Zeka Analiz Ediyor</h3>
          <p className="text-slate-500 mt-3 text-lg">
            "{fileName}" içeriğindeki sütunlar eşleştiriliyor ve veriler temizleniyor...
          </p>
          <div className="mt-8 px-6 py-3 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium border border-indigo-100">
             Veri Standardizasyonu Devrede
          </div>
        </div>
      )}

      {/* Preview Stage */}
      {step === 'preview' && (
        <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden animate-fade-in">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center bg-slate-50 gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                <span className="text-green-500 mr-2">✓</span> Hazır!
              </h2>
              <p className="text-slate-600 mt-1">
                Toplam <span className="font-bold text-slate-900">{contacts.length}</span> kişi başarıyla Outlook formatına dönüştürüldü.
              </p>
            </div>
            <div className="flex space-x-3 w-full md:w-auto">
              <button 
                onClick={() => setStep('upload')}
                className="flex-1 md:flex-none px-4 py-2 text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 font-medium transition-colors"
              >
                Yeni Yükleme
              </button>
              <button 
                onClick={downloadCsv}
                className="flex-1 md:flex-none flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all shadow-md hover:shadow-lg"
              >
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" /> Outlook CSV İndir
              </button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[600px]">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 sticky top-0 z-10 shadow-sm">
                <tr>
                  {OUTLOOK_CSV_HEADERS.map((h, i) => (
                    <th key={i} className="px-6 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-50">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {contacts.map((contact, idx) => (
                  <tr key={idx} className="hover:bg-blue-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{contact.firstName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{contact.lastName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 group-hover:text-blue-600">{contact.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{contact.phoneMobile}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{contact.phoneBusiness}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{contact.company}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{contact.jobTitle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-yellow-50 p-4 border-t border-yellow-100">
             <p className="text-yellow-800 text-xs text-center">
               * Önizleme tablosu sadece kontrol amaçlıdır. İndireceğiniz dosya Outlook'un gerektirdiği tüm teknik detayları içerir.
             </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConverterSection;