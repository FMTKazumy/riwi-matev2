import { createServerFn } from '@tanstack/react-start';
import { DEFAULT_MODEL, errorDesdeEstado, filtrarModelosGratis, SYSTEM_PROMPT, type FreeModel, type ModelResult, type OpenRouterModel } from '@/lib/openrouter';

const API = 'https://openrouter.ai/api/v1';

async function catalogoGratis(): Promise<FreeModel[]> {
  const res = await fetch(`${API}/models`, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`catalog ${res.status}`);
  const json = (await res.json()) as { data?: OpenRouterModel[] };
  return filtrarModelosGratis(json.data ?? []);
}

/** Catálogo actualizado: solo modelos :free de texto con precio 0/0. */
export const listarModelosGratis = createServerFn({ method: 'GET' }).handler(async (): Promise<{ modelos: FreeModel[]; error: boolean }> => {
  try { return { modelos: await catalogoGratis(), error: false }; }
  catch (e) { console.error('[openrouter] catálogo no disponible', e instanceof Error ? e.message : 'error'); return { modelos: [{ id: DEFAULT_MODEL, name: DEFAULT_MODEL }], error: true }; }
});

export const chatOpenRouter = createServerFn({ method: 'POST' })
  .inputValidator((d: { modelo: string; texto: string }) => {
    if (typeof d?.modelo !== 'string' || typeof d?.texto !== 'string') throw new Error('Entrada inválida');
    return { modelo: d.modelo.slice(0, 200), texto: d.texto.slice(0, 1000) };
  })
  .handler(async ({ data }): Promise<ModelResult> => {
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
          models: undefined, // sin modelos alternativos: nunca se cae a uno de pago
          provider: { allow_fallbacks: false, max_price: { prompt: 0, completion: 0 } },
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: data.texto }],
          max_tokens: 1500, temperature: 0.4, reasoning: { effort: 'low', exclude: true },
        }),
        signal: AbortSignal.timeout(120000),
      });
      if (!res.ok) { console.error('[openrouter] estado', res.status); return { ok: false, error: errorDesdeEstado(res.status) }; }
      const json = (await res.json()) as { model?: string; choices?: { message?: { content?: string } }[] };
      const texto = json.choices?.[0]?.message?.content?.trim();
      if (!texto) return { ok: false, error: 'unavailable' };
      return { ok: true, texto, modelo: data.modelo };
    } catch (e) {
      console.error('[openrouter] conexión fallida', e instanceof Error ? e.name : 'error');
      return { ok: false, error: 'network' };
    }
  });
