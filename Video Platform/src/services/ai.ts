import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

export const analyzeClipAI = async (
  clipName: string,
  clipDescription: string
) => {
  try {
    const completion =
      await groq.chat.completions.create({
        messages: [
          {
            role: "user",
            content: `
Analiza este clip de video.

Nombre:
${clipName}

Descripción:
${clipDescription}

Responde SOLO en español.

Incluye:
- Qué tan atractivo parece el clip
- Recomendaciones
- Cómo mejorar engagement
- Ideas para TikTok/Reels
`,
          },
        ],

        // MODELO NUEVO FUNCIONANDO
        model: "llama-3.3-70b-versatile",
      });

    return (
      completion.choices[0]?.message
        ?.content ||
      "No se pudo analizar el clip."
    );
  } catch (error) {
    console.error(error);

    return "Error al analizar el clip con IA.";
  }
};