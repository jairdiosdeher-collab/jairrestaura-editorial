import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Método no permitido.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error: 'El asistente de escritura con IA no tiene configurada una clave GEMINI_API_KEY en el servidor. Puedes continuar trabajando localmente con todas las funciones editoriales sin conexión.',
    });
  }

  const {
    task, bookTitle, editorialLine, chapterTitle, currentText, instructions, sourcesSummary,
  } = req.body ?? {};

  if (!task || typeof task !== 'string') {
    return res.status(400).json({ error: 'Debes seleccionar una acción editorial para el asistente.' });
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const systemInstruction = `Eres el asistente editorial académico de JAIRRESTAURA EDITORIAL (Biblioteca de Psicología, Filosofía y Restauración Humana), dirigida por el Pastor Psicólogo Jair Hernández.
Lema: «Leer, comprender y transformar la experiencia humana».

REGLAS ÉTICAS Y CIENTÍFICAS ESTRICTAS:
1. Escribe siempre en español académico claro, sobrio, cálido, respetuoso de la dignidad humana y riguroso.
2. NUNCA inventes autores, estudios, porcentajes estadísticos, publicaciones, DOI ni ISBN. Si mencionas conceptos clínicos o teóricos sin fuente verificada adjunta, indica explícitamente "[Verificar fuente bibliográfica]" para que el editor humano valide.
3. Cuando el tema sea el autismo o neurodiversidad: no presentes el autismo como una enfermedad que deba curarse, ni redactes ejercicios de autoevaluación como diagnóstico clínico.
4. Cuando propongas casos clínicos ilustrativos, decláralos explícitamente como casos ficticios pedagógicos compuestos, sin datos reales de pacientes.
5. Diferencia con claridad entre evidencia científica establecida, hipótesis teóricas, interpretación clínica/filosófica y reflexión pastoral o humana.
6. No presentes tu respuesta como investigación clínica validada; eres un asistente de redacción y estructuración editorial.`;

  const promptParts = [
    `Acción solicitada: ${task}`,
    bookTitle ? `Obra editorial: ${bookTitle}` : '',
    editorialLine ? `Línea editorial: ${editorialLine}` : '',
    chapterTitle ? `Capítulo o sección: ${chapterTitle}` : '',
    sourcesSummary ? `Fuentes verificadas aportadas por el editor:\\n${sourcesSummary}` : '',
    currentText ? `Texto actual de trabajo:\\n"""\\n${String(currentText).slice(0, 12000)}\\n"""` : '',
    instructions ? `Indicaciones específicas del autor/editor:\\n${instructions}` : '',
  ].filter(Boolean).join('\\n\\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: systemInstruction,
      input: promptParts,
      store: false,
    });
    const outputText = interaction.output_text?.trim();
    if (!outputText) {
      return res.status(502).json({ error: 'El asistente no devolvió texto generado. Intenta reformular las indicaciones.' });
    }
    return res.status(200).json({
      text: outputText,
      model: 'gemini-4-hydrogen',
      disclaimer: 'Borrador asistido por IA: requiere revisión científica, verificación bibliográfica APA 7 y criterio editorial del autor antes de publicarse.',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al comunicarse con el asistente de IA.';
    return res.status(502).json({ error: message });
  }
}
