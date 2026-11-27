import mongoose from 'mongoose';
import { env } from '../config/env.js';

const memory = [];
let connected = false;
let EventoModel = null;

const eventoSchema = new mongoose.Schema(
  {
    timestamp: { type: Date, default: Date.now },
    usuario: { type: String, default: null },
    tipo: { type: String, required: true },
    datos: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { collection: 'eventos', versionKey: false }
);

export async function initMongo() {
  try {
    await mongoose.connect(env.MONGO_URL, { serverSelectionTimeoutMS: 3000 });
    EventoModel = mongoose.models.Evento || mongoose.model('Evento', eventoSchema);
    connected = true;
  } catch (err) {
    connected = false;
    console.warn('MongoDB no disponible; auditoría en memoria:', err.message);
  }
}

export async function record({ usuario = null, tipo, datos = {} }) {
  const evento = { timestamp: new Date(), usuario, tipo, datos };
  if (connected && EventoModel) {
    try {
      await EventoModel.create(evento);
      return;
    } catch {
      /* cae a memoria */
    }
  }
  memory.unshift(evento);
  if (memory.length > 200) memory.pop();
}

export async function listRecent(limit = 20) {
  if (connected && EventoModel) {
    try {
      const rows = await EventoModel.find().sort({ timestamp: -1 }).limit(limit).lean();
      return rows.map((r) => ({
        timestamp: r.timestamp,
        usuario: r.usuario,
        tipo: r.tipo,
        datos: r.datos
      }));
    } catch {
      /* cae a memoria */
    }
  }
  return memory.slice(0, limit);
}

export function mongoUp() {
  return connected;
}

export async function closeMongo() {
  if (connected) {
    try {
      await mongoose.disconnect();
    } catch {
      /* ignora */
    }
  }
}
