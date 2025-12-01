
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CodeAnalysis, VerificationResult } from "../types";

const apiKey = process.env.API_KEY;

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey: apiKey });

// Define the response schema strictly to ensure easy parsing
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    simulatedOutput: {
      type: Type.STRING,
      description: "The expected console output of the code. If there is an error, show the error message.",
    },
    generalExplanation: {
      type: Type.STRING,
      description: "A brief summary of what the code does overall, in Polish.",
    },
    lineByLine: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          lineNumber: { type: Type.INTEGER },
          explanation: { type: Type.STRING, description: "Explanation of this specific line in Polish." }
        }
      },
      description: "Detailed explanation for each non-empty line of code.",
    },
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-4 helpful tips, best practices, or 'did you know' facts related to the code, in Polish.",
    },
    dictionary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING, description: "The Python keyword or function name (e.g., print, len, str)." },
          definition: { type: Type.STRING, description: "A beginner-friendly definition in Polish." }
        }
      },
      description: "A dictionary of Python terms found in the code.",
    },
    visualization: {
      type: Type.OBJECT,
      description: "Optional. Only fill this if the code processes lists of numbers or dictionaries that can be visualized as a chart.",
      nullable: true,
      properties: {
        title: { type: Type.STRING, description: "A short title for the chart." },
        labels: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Labels for the X-axis (e.g., categories, names)." },
        data: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "Numerical values for the Y-axis." },
        dataLabel: { type: Type.STRING, description: "Label for the dataset (e.g. 'Sprzedaż', 'Wiek')." }
      }
    },
    error: {
      type: Type.STRING,
      description: "If the code is invalid Python, explain the syntax error here. Otherwise null.",
      nullable: true
    }
  },
  required: ["simulatedOutput", "generalExplanation", "lineByLine", "tips", "dictionary"]
};

const verificationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    correct: { type: Type.BOOLEAN, description: "True if the user code correctly fulfills the task description." },
    feedback: { type: Type.STRING, description: "Feedback in Polish. If correct, congratulate. If wrong, explain what is missing without giving the exact code." }
  },
  required: ["correct", "feedback"]
};

export const analyzeCodeWithGemini = async (code: string): Promise<CodeAnalysis> => {
  if (!code.trim()) {
    throw new Error("Wpisz kod, aby otrzymać pomoc.");
  }

  const model = "gemini-2.5-flash";
  const prompt = `
    Jesteś cierpliwym i pomocnym nauczycielem programowania w języku Python dla początkujących.
    Twoim zadaniem jest przeanalizowanie poniższego fragmentu kodu Pythona.
    
    Zwróć odpowiedź w formacie JSON zawierającą:
    1. Symulowany wynik działania programu (output).
    2. Ogólne wyjaśnienie co robi program.
    3. Wyjaśnienie linijka po linijce.
    4. Kilka wskazówek (tips) dla początkującego.
    5. Słownik pojęć (dictionary) użytych w kodzie (np. wyjaśnij co to jest 'print', 'if', zmienna).
    6. Jeśli kod zawiera dane liczbowe (listy, statystyki, zliczanie wystąpień), które można przedstawić na wykresie, wypełnij pole 'visualization' danymi wyciągniętymi z kodu.
    
    Wszystkie wyjaśnienia muszą być w języku POLSKIM.
    Mów do użytkownika w prosty, zachęcający sposób.

    Kod do analizy:
    \`\`\`python
    ${code}
    \`\`\`
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.3,
      }
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("Brak odpowiedzi od AI.");
    }

    return JSON.parse(textResponse) as CodeAnalysis;

  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("Nie udało się przeanalizować kodu. Sprawdź klucz API lub spróbuj ponownie.");
  }
};

export const verifyTaskWithGemini = async (code: string, task: string): Promise<VerificationResult> => {
  if (!code.trim()) throw new Error("Wpisz kod.");

  const model = "gemini-2.5-flash";
  const prompt = `
    Jesteś egzaminatorem Pythona.
    Zadanie dla studenta: "${task}"
    Kod studenta:
    \`\`\`python
    ${code}
    \`\`\`
    
    Czy ten kod poprawnie realizuje zadanie? 
    Kod musi działać (być poprawny składniowo) i spełniać logiczne wymagania zadania.
    Zwróć JSON z polami 'correct' (boolean) i 'feedback' (string po polsku).
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: verificationSchema,
        temperature: 0.1,
      }
    });
    return JSON.parse(response.text!) as VerificationResult;
  } catch (error) {
    throw new Error("Błąd weryfikacji.");
  }
};

export const troubleshootWithGemini = async (code: string, errorMsg: string): Promise<CodeAnalysis> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Użytkownik ma problem z kodem Pythona.
    Kod:
    \`\`\`python
    ${code}
    \`\`\`
    Komunikat błędu (lub opis problemu) od użytkownika: "${errorMsg}"
    
    Zachowaj się jak ekspert od debugowania (troubleshooter).
    Wygeneruj pełną analizę CodeAnalysis w JSON.
    W polu 'generalExplanation' wyjaśnij dokładnie DLACZEGO wystąpił ten konkretny błąd i jak go naprawić.
    W polu 'tips' daj wskazówki jak unikać tego typu błędów w przyszłości.
    Użyj języka polskiego.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.3,
      }
    });
    return JSON.parse(response.text!) as CodeAnalysis;
  } catch (error) {
    throw new Error("Błąd debugowania.");
  }
};

export const askAiAboutCode = async (code: string, question: string): Promise<CodeAnalysis> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Jesteś mentorem Pythona. Użytkownik napisał kod i zadaje do niego pytanie.
    
    Kod użytkownika:
    \`\`\`python
    ${code}
    \`\`\`
    
    Pytanie użytkownika: "${question}"
    
    Twoim zadaniem jest odpowiedzieć na pytanie w kontekście tego kodu.
    Wygeneruj odpowiedź w formacie JSON zgodnym ze schematem CodeAnalysis.
    
    WAŻNE INSTRUKCJE:
    1. W polu 'generalExplanation' wpisz BEZPOŚREDNIĄ odpowiedź na pytanie użytkownika. To jest najważniejsze pole.
    2. W polu 'simulatedOutput' wpisz przewidywany wynik kodu (lub błąd, jeśli kod jest błędny).
    3. Wypełnij 'lineByLine', 'tips' i 'dictionary' normalnie, aby pomóc użytkownikowi zrozumieć kontekst.
    4. Jeśli użytkownik prosi o zmianę kodu, w 'generalExplanation' opisz co należy zmienić, ale nie generuj samego kodu w JSON (tylko wyjaśnienie).
    
    Użyj języka polskiego.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.4,
      }
    });
    return JSON.parse(response.text!) as CodeAnalysis;
  } catch (error) {
    throw new Error("Błąd podczas odpytywania AI.");
  }
};
