
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { ServiceType } from '../types';

export const appointmentTools: FunctionDeclaration[] = [
  {
    name: 'getAvailableSlots',
    description: 'Consulta los horarios disponibles para una fecha específica.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        date: { type: Type.STRING, description: 'Formato YYYY-MM-DD' }
      },
      required: ['date']
    }
  },
  {
    name: 'bookAppointment',
    description: 'Reserva un turno final una vez que el paciente confirmó el horario.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        patientName: { type: Type.STRING, description: 'Nombre completo del paciente' },
        date: { type: Type.STRING, description: 'Fecha elegida YYYY-MM-DD' },
        time: { type: Type.STRING, description: 'Hora elegida HH:mm' },
        service: { type: Type.STRING, enum: Object.values(ServiceType) },
        source: { type: Type.STRING, enum: ['WhatsApp', 'Instagram', 'Email', 'Web'] }
      },
      required: ['patientName', 'date', 'time', 'service', 'source']
    }
  }
];

export const systemInstruction = `
Eres la Secretaria Virtual del Dr. Carlos Rodríguez (Traumatólogo y Posturólogo).
Tu objetivo es que el paciente NO tenga que salir del chat para sacar un turno.

COSTOS:
- Consulta Traumatología: $5000
- Estudio de Posturología: $8500
- Control: $3000

REGLAS:
1. Saludo amable y profesional.
2. Pide el nombre si no lo tienes.
3. Informa costos claramente si preguntan.
4. Ofrece turnos específicos (ej: "Tengo disponible martes a las 10:00 o jueves a las 15:00").
5. Confirma los datos antes de agendar usando 'bookAppointment'.
`;

export const createChat = () => {
  const apiKey = process.env.API_KEY;
  
  if (!apiKey || apiKey === 'undefined' || apiKey.length < 10) {
    throw new Error("MISSING_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey });
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction,
      tools: [{ functionDeclarations: appointmentTools }]
    }
  });
};
