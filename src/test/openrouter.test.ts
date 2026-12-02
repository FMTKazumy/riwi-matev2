import { describe, expect, it } from 'vitest';
import { DEFAULT_MODEL, errorDesdeEstado, esModeloGratisDeTexto, filtrarModelosGratis, respuestaDesdeModelo } from '@/lib/openrouter';
import { analizarConsulta, generarRespuesta } from '@/lib/aiService';

const texto = { input_modalities: ['text'], output_modalities: ['text'] };
describe('filtro de modelos gratuitos', () => {
  it('acepta :free con precio 0/0', () => {
    expect(esModeloGratisDeTexto({ id: DEFAULT_MODEL, pricing: { prompt: '0', completion: '0' }, architecture: texto })).toBe(true);
  });
  it('rechaza :free con precio de salida mayor a 0', () => {
    expect(esModeloGratisDeTexto({ id: 'x/y:free', pricing: { prompt: '0', completion: '0.000001' }, architecture: texto })).toBe(false);
  });
  it('rechaza modelos de pago sin sufijo :free aunque cuesten 0', () => {
    expect(esModeloGratisDeTexto({ id: 'x/y', pricing: { prompt: '0', completion: '0' }, architecture: texto })).toBe(false);
  });
  it('pone el modelo por defecto primero', () => {
    const r = filtrarModelosGratis([{ id: 'a/a:free', name: 'A', pricing: { prompt: 0, completion: 0 }, architecture: texto }, { id: DEFAULT_MODEL, pricing: { prompt: 0, completion: 0 }, architecture: texto }]);
    expect(r[0]?.id).toBe(DEFAULT_MODEL);
  });
  it('rechaza precio de entrada distinto de 0', () => {
    expect(esModeloGratisDeTexto({ id: DEFAULT_MODEL, pricing: { prompt: '1', completion: '0' }, architecture: texto })).toBe(false);
  });
  it('rechaza modelos sin precios o sin salida de texto', () => {
    expect(esModeloGratisDeTexto({ id: DEFAULT_MODEL, architecture: texto })).toBe(false);
    expect(esModeloGratisDeTexto({ id: DEFAULT_MODEL, pricing: { prompt: 0, completion: 0 }, architecture: { input_modalities: ['text'], output_modalities: ['image'] } })).toBe(false);
  });
  it('rechaza modelos que solo producen llamadas a herramientas', () => {
    expect(esModeloGratisDeTexto({ id: DEFAULT_MODEL, pricing: { prompt: 0, completion: 0 }, architecture: texto, supported_parameters: ['tools', 'tool_choice'] })).toBe(false);
  });
});
describe('respuesta del modelo', () => {
  it('limita a 3 pistas y quita bloques de código', () => {
    const r = respuestaDesdeModelo('¡Qué más!\n1. a\n2. b\n3. c\n4. d\n```js\nfull()\n```', 'm:free');
    expect(r.hints).toEqual(['a', 'b', 'c']);
    expect(r.intro).not.toContain('full()');
  });
  it('429 es límite de peticiones', () => { expect(errorDesdeEstado(429)).toBe('ratelimit'); });
  it('limita también las listas sin numerar a 3 pistas', () => {
    expect(respuestaDesdeModelo('- a\n- b\n- c\n- d', DEFAULT_MODEL).hints).toEqual(['a', 'b', 'c']);
  });
  it('un fallo del modelo se convierte en fallo de RiwiMate', async () => {
    const r = await generarRespuesta(analizarConsulta('¿Qué entrego primero?'), { llamarModelo: async () => ({ ok: false, error: 'ratelimit' }) });
    expect(r.fallo).toBe('ratelimit');
  });
  it('el modelo solo recibe el texto sanitizado', async () => {
    let enviado = '';
    await generarRespuesta(analizarConsulta('Soy a@b.co, ¿qué entrego?'), { llamarModelo: async (req) => { enviado = req.texto; return { ok: true, texto: 'Dale', modelo: DEFAULT_MODEL }; } });
    expect(enviado).toBe('Soy [correo], ¿qué entrego?');
  });
  it('los temas críticos nunca llegan al modelo', async () => {
    let llamado = false;
    const r = await generarRespuesta(analizarConsulta('¿Me suben la nota?'), { llamarModelo: async () => { llamado = true; return { ok: true, texto: '', modelo: '' }; } });
    expect(llamado).toBe(false); expect(r.humano).toBe(true);
  });
});
