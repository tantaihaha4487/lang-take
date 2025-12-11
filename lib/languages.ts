export const languageMap: Record<string, string> = {
    'English': 'en-US',
    'Japanese': 'ja-JP',
    'Spanish': 'es-ES',
    'French': 'fr-FR',
    'German': 'de-DE',
    'Chinese': 'zh-CN',
    'Thai': 'th-TH'
};

export const getLanguageCode = (language: string): string => {
    return languageMap[language] || 'en-US';
};
