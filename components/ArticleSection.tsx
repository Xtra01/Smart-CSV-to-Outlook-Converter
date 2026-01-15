import React, { useEffect, useState } from 'react';
import { generateTechnicalArticle } from '../services/geminiService';
import ReactMarkdown from 'react-markdown'; // Assuming standard markdown rendering or simple replacement
// Since we can't use external libraries not specified, we will do a simple render or just display text with whitespace
// Actually, let's write a simple parser for basic markdown headers to keep it dependency-free as per instructions
// "Use popular and existing libraries" -> I don't have react-markdown in the prompt's implied allowed list, so I'll do basic rendering.

interface ArticleSectionProps {
  onBack: () => void;
}

const ArticleSection: React.FC<ArticleSectionProps> = ({ onBack }) => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const text = await generateTechnicalArticle();
        setContent(text);
      } catch (e) {
        setContent("Makale yüklenemedi.");
      } finally {
        setLoading(false);
      }
    };
    fetchArticle();
  }, []);

  // Simple formatter for the markdown text returned by Gemini
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, index) => {
      if (line.startsWith('## ')) {
        return <h2 key={index} className="text-2xl font-bold text-slate-800 mt-6 mb-3">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={index} className="text-xl font-semibold text-slate-700 mt-4 mb-2">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('- ')) {
        return <li key={index} className="ml-5 list-disc text-slate-600 mb-1">{line.replace('- ', '')}</li>;
      }
      if (line.trim() === '') {
        return <br key={index} />;
      }
      return <p key={index} className="text-slate-600 leading-relaxed mb-2">{line}</p>;
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-lg border border-slate-200 mt-8 animate-fade-in">
      <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
        <h1 className="text-3xl font-bold text-outlook-600">Teknik Araştırma Raporu</h1>
        <button 
          onClick={onBack}
          className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          Ana Ekrana Dön
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-outlook-600 mb-4"></div>
           <p className="text-slate-500 animate-pulse">Gemini, PST dosya yapısı hakkında makale yazıyor...</p>
        </div>
      ) : (
        <div className="prose prose-slate max-w-none">
          {renderMarkdown(content)}
        </div>
      )}
    </div>
  );
};

export default ArticleSection;