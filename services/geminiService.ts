import { GoogleGenAI, Type } from "@google/genai";
import { Contact } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateTechnicalArticle = async (): Promise<string> => {
  const ai = getAiClient();
  
  const prompt = `
    "Outlook Import İşlemleri için CSV Hazırlama ve En İyi Pratikler" konulu teknik ve eğitici bir makale yaz.
    
    Makale şu başlıkları içermelidir:
    1. Neden PST Yerine CSV? (Bulut tabanlı sistemler, kolay taşınabilirlik, platform bağımsızlığı).
    2. CSV Dosyalarındaki Yaygın Sorunlar (Encoding/Karakter hataları, Delimiter - Virgül vs Noktalı Virgül farkı).
    3. Outlook'un Beklediği "Mapping" (Eşleştirme) Mantığı Nedir? (Outlook hangi başlıkları zorunlu kılar?).
    4. Yapay Zeka Destekli Dönüştürmenin Avantajı (Manuel sütun eşleştirme zahmetinden kurtulma).
    
    Makaleyi Markdown formatında yaz. Başlıkları h2 (##) ile belirt. Profesyonel ve teknik bir dil kullan.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "Makale oluşturulamadı.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Makale oluşturulurken bir hata meydana geldi.";
  }
};

export const cleanAndFormatContacts = async (csvContent: string): Promise<Contact[]> => {
  const ai = getAiClient();

  // We use gemini-3-flash-preview because it has a large context window, capable of handling CSV dumps.
  // We explicitly instruct it to act as a data engineer mapping arbitrary columns to a strict schema.
  const prompt = `
    Sen uzman bir Veri Mühendisisin (Data Engineer). Görevin, sana verilen ham CSV/Excel verisini analiz etmek, sütun başlıklarının ne anlama geldiğini anlamak ve bunları Outlook Import formatına dönüştürmektir.

    Girdi Formatı: Karışık, düzensiz, farklı başlıklar içeren bir CSV metni.
    Çıktı Formatı: Aşağıdaki şemaya tam uyan bir JSON array.

    Kurallar:
    1. CSV içindeki başlıkları analiz et. Örn: "GSM", "Cep", "Mobile" -> "phoneMobile". "Ad Soyad", "Name" -> Ayrıştırarak "firstName" ve "lastName".
    2. Eğer isim tek sütundaysa (örn: "Ali Veli"), bunu akıllıca "firstName": "Ali", "lastName": "Veli" olarak ayır.
    3. Telefon numaralarını temizle ve mümkünse uluslararası formatta (+90...) yaz.
    4. Türkçe karakter sorunları varsa (örn: Ã¼ -> ü) düzelt.
    5. Boş veya eksik alanlar için boş string ("") kullan.
    6. Header (başlık) satırını veri olarak ekleme.
    
    Hedef Şema (Outlook):
    - firstName
    - lastName
    - email
    - phoneMobile
    - phoneBusiness
    - company
    - jobTitle

    İşte Analiz Etmen Gereken CSV İçeriği:
    ---
    ${csvContent.substring(0, 30000)} 
    ---
    (Not: Veri çok uzunsa ilk 30.000 karakter kesildi).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              firstName: { type: Type.STRING },
              lastName: { type: Type.STRING },
              email: { type: Type.STRING },
              phoneMobile: { type: Type.STRING },
              phoneBusiness: { type: Type.STRING },
              company: { type: Type.STRING },
              jobTitle: { type: Type.STRING }
            }
          }
        }
      }
    });

    const jsonText = response.text || "[]";
    return JSON.parse(jsonText) as Contact[];

  } catch (error) {
    console.error("CSV Cleaning Error:", error);
    throw new Error("CSV dosyası işlenirken hata oluştu.");
  }
};