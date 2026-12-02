import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_MODEL } from '@/lib/openrouter';

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    let validate: (input: unknown) => unknown = input => input;
    const builder = {
      inputValidator: (fn: (input: unknown) => unknown) => { validate = fn; return builder; },
      handler: (fn: (opts: { data: unknown }) => unknown) => (opts?: { data: unknown }) => fn({ data: validate(opts?.data) }),
    };
    return builder;
  },
}));
import { chatOpenRouter, listarModelosGratis } from '@/lib/openrouter.functions';
const free = { id: DEFAULT_MODEL, pricing: { prompt: '0', completion: '0' }, architecture: { input_modalities: ['text'], output_modalities: ['text'] } };
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe('OpenRouter en el servidor', () => {
  it('repite la derivación humana antes de cualquier llamada de red', async () => {
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    const reply = await chatOpenRouter({ data: { modelo: DEFAULT_MODEL, texto: 'Necesito ayuda con mi nota' } });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(reply.ok && 'local' in reply && reply.local.humano).toBe(true);
  });
  it('explica sesgo sin enviar la consulta al proveedor', async () => {
    const fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock);
    const reply = await chatOpenRouter({ data: { modelo: DEFAULT_MODEL, texto: '¿Hay sesgo en mi ruta?' } });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(reply.ok && 'local' in reply && reply.local.sesgo).toBe(true);
  });
  it('rechaza un modelo con precio de entrada de pago antes del chat', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'unit-test-not-a-credential');
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ data: [{ ...free, pricing: { prompt: '0.1', completion: '0' } }] }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await chatOpenRouter({ data: { modelo: DEFAULT_MODEL, texto: 'Pistas para SQL' } })).toEqual({ ok: false, error: 'unavailable' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('mascara también en el servidor y envía solo el modelo elegido sin alternativas', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'unit-test-not-a-credential');
    let body: { model?: string; models?: unknown; messages?: { content: string }[]; provider?: { max_price: { prompt: number; completion: number } } } = {};
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      if (init?.method !== 'POST') return Response.json({ data: [free] });
      body = JSON.parse(String(init.body)) as typeof body;
      return Response.json({ choices: [{ message: { content: 'Vamos paso a paso.' } }] });
    });
    vi.stubGlobal('fetch', fetchMock);
    await chatOpenRouter({ data: { modelo: DEFAULT_MODEL, texto: 'Soy a@b.co y mi cel es 3001234567, pistas para SQL' } });
    expect(body.messages?.[1]?.content).toBe('Soy [correo] y mi cel es [celular], pistas para SQL');
    expect(body.model).toBe('nvidia/nemotron-3-ultra-550b-a55b:free');
    expect(body.models).toBeUndefined();
    expect(body.provider?.max_price).toEqual({ prompt: 0, completion: 0 });
  });
  it('traduce 429 y no llama a un modelo alternativo', async () => {
    vi.stubEnv('OPENROUTER_API_KEY', 'unit-test-not-a-credential');
    const fetchMock = vi.fn().mockResolvedValueOnce(Response.json({ data: [free] })).mockResolvedValueOnce(new Response('', { status: 429 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await chatOpenRouter({ data: { modelo: DEFAULT_MODEL, texto: 'Pistas para SQL' } })).toEqual({ ok: false, error: 'ratelimit' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it('no inventa un catálogo cuando falla la conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('sin conexión')));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await listarModelosGratis()).toEqual({ modelos: [], error: true });
  });
});
