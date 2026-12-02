import { createServerFn } from '@tanstack/react-start';
import { errorDesdeEstado, filtrarModelosGratis, SYSTEM_PROMPT, type FreeModel, type ModelResult, type OpenRouterModel } from '@/lib/openrouter';
import { analizarConsulta, responderLocal } from '@/lib/aiService';
import { protegerDatos } from '@/lib/guardrails';

const API = 'https://openrouter.ai/api/v1';

async function catalogoGratis(): Promise<FreeModel[]> {
  const res = await fetch(`${API}/models`, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`catalog ${res.status}`);
  const json = (await res.json()) as { data?: OpenRouterModel[] };
  return filtrarModelosGratis(json.data ?? []);
}

/** Catálogo actualizado: solo modelos :free de texto con precio 0/0. */
export const listarModelosGratis = createServerFn({ method: 'GET' }).handler(async (): Promise<{ modelos: FreeModel[]; error: boolean }> => {
  try { return { modelos: await catalogoGratis(), error: false }; }
  catch { console.error('[openrouter] catálogo no disponible'); return { modelos: [], error: true }; }
});

export const chatOpenRouter = createServerFn({ method: 'POST' })
  .inputValidator((d: { modelo: string; texto: string }) => {
    if (typeof d?.modelo !== 'string' || typeof d?.texto !== 'string' || !d.texto.trim() || d.texto.length > 1000 || d.modelo.length > 200) throw new Error('Entrada inválida');
    return { modelo: d.modelo, texto: protegerDatos(d.texto.trim()) };
  })
  .handler(async ({ data }): Promise<ModelResult> => {
    // El servidor repite los guardrails: la interfaz no es la frontera de seguridad.
    const analisis = analizarConsulta(data.texto);
    if (analisis.humano || analisis.sesgo) return { ok: true, local: responderLocal(analisis) };
    if (analisis.fallo) return { ok: false, error: 'unavailable' };
    const key = process.env['OPENROUTER_API_KEY'];
    if (!key) { console.error('[openrouter] falta OPENROUTER_API_KEY'); return { ok: false, error: 'unavailable' }; }
    // Validación en backend: el modelo debe seguir siendo :free con precio 0/0. Sin fallback a pago.
    let gratis: FreeModel[];
    try { gratis = await catalogoGratis(); } catch { return { ok: false, error: 'network' }; }
    if (!gratis.some(m => m.id === data.modelo)) return { ok: false, error: 'unavailable' };
    try {
      const res = await fetch(`${API}/chat/completions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'X-Title': 'RiwiMate' },
        body: JSON.stringify({
          model: data.modelo,
          // Sin lista de modelos alternativos: nunca se cae a uno de pago.
          provider: { allow_fallbacks: false, max_price: { prompt: 0, completion: 0 } },
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: analisis.texto }],
          max_tokens: 1500, temperature: 0.4, reasoning: { effort: 'low', exclude: true },
        }),
        signal: AbortSignal.timeout(120000),
      });
      if (!res.ok) { console.error('[openrouter] estado', res.status); return { ok: false, error: errorDesdeEstado(res.status) }; }
      const json = (await res.json()) as { model?: string; error?: { code?: number }; choices?: { message?: { content?: string } }[] };
      if (json.error) return { ok: false, error: errorDesdeEstado(json.error.code ?? 500) };
      const texto = json.choices?.[0]?.message?.content?.trim();
      if (!texto) return { ok: false, error: 'unavailable' };
      return { ok: true, texto: protegerDatos(texto), modelo: data.modelo };
    } catch {
      console.error('[openrouter] conexión fallida');
      return { ok: false, error: 'network' };
    }
  });
