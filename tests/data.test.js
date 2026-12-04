import { describe, it, expect, vi } from 'vitest';

const rows = { projects: [{ id: 13, title: 'WhatsWeb', images: ['/projects/whatsweb/login.webp'] }], experiences: [], about: [] };

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    from: (table) => {
      const q = {
        select: () => q,
        order: () => q,
        eq: () => q,
        then: (resolve) => resolve({ data: rows[table], error: null }),
      };
      return q;
    },
  }),
}));

const { onRequestGet } = await import('../functions/api/data.js');
const env = { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'anon' };
const get = (qs) => onRequestGet({ request: new Request(`https://julianschwab.dev/api/data${qs}`), env });

describe('/api/data', () => {
  it('returns projects', async () => {
    const res = await get('?table=projects');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(rows.projects);
  });

  it('returns a single project by id', async () => {
    const res = await get('?table=projects&id=13');
    expect((await res.json()).title).toBe('WhatsWeb');
  });

  it.each(['users', 'page_views', 'config', ''])('refuses table "%s"', async (t) => {
    const res = await get(`?table=${t}`);
    expect(res.status).toBe(400);
  });
});
