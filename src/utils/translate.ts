export const translateText = async (text: string, lang: string) => {
  try {
    const url =
      "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=" +
      lang +
      "&dt=t&q=" +
      encodeURIComponent(text);

    const response = await fetch(url);
    const data = await response.json();

    return data[0][0][0];
  } catch (error) {
    console.log("Translation error:", error);
    return text;
  }
};