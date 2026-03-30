const axios = require('axios');
const { Translate } = require('@google-cloud/translate').v2;

// Initialize Translate client
const translate = new Translate({
  key: process.env.GOOGLE_TRANSLATE_API_KEY
});

// @desc    Translate text
// @route   POST /api/translate
// @access  Public
exports.translateText = async (req, res) => {
  try {
    const { text, targetLang, sourceLang = 'auto' } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({ message: 'Text and target language are required' });
    }

    // If API key is not set, use free MyMemory API as fallback
    if (!process.env.GOOGLE_TRANSLATE_API_KEY || process.env.GOOGLE_TRANSLATE_API_KEY === 'your_google_translate_api_key_here') {
      try {
        const langpair = `${sourceLang}|${targetLang}`;
        const response = await axios.get(`https://api.mymemory.translated.net/get`, {
          params: {
            q: text,
            langpair: langpair
          }
        });

        const translatedText = response.data.responseData.translatedText;

        return res.json({
          originalText: text,
          translatedText: translatedText,
          targetLanguage: targetLang,
          detectedSourceLanguage: sourceLang === 'auto' ? 'detected' : sourceLang
        });
      } catch (fallbackError) {
        console.error('Fallback translation error:', fallbackError);
        return res.status(500).json({ message: 'Translation failed', error: fallbackError.message });
      }
    }

    // Perform translation using Google Cloud
    const [translation] = await translate.translate(text, targetLang);
    const [detection] = await translate.detect(text);

    res.json({
      originalText: text,
      translatedText: translation,
      targetLanguage: targetLang,
      detectedSourceLanguage: detection.language
    });
  } catch (error) {
    console.error('Translation error:', error);
    res.status(500).json({ 
      message: 'Translation failed', 
      error: error.message 
    });
  }
};

// @desc    Get supported languages
// @route   GET /api/translate/languages
// @access  Public
exports.getLanguages = async (req, res) => {
  try {
    const languages = [
      { code: 'en', name: 'English' },
      { code: 'hi', name: 'Hindi' },
      { code: 'fr', name: 'French' },
      { code: 'es', name: 'Spanish' },
      { code: 'de', name: 'German' },
      { code: 'ja', name: 'Japanese' },
      { code: 'ko', name: 'Korean' },
      { code: 'zh', name: 'Chinese' },
      { code: 'ar', name: 'Arabic' },
      { code: 'ru', name: 'Russian' },
      { code: 'pt', name: 'Portuguese' },
      { code: 'it', name: 'Italian' }
    ];

    res.json(languages);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch languages', error: error.message });
  }
};
