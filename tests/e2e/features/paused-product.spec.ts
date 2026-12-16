import { createClient } from '@supabase/supabase-js'
import { expect, test } from '@playwright/test'
import { CatalogPage } from '../../pages/CatalogPage'

test.describe('Producto en pausa en la web', () => {
  test('desaparece de la colección, del producto y del snapshot', async ({ page, request }) => {
    test.setTimeout(120_000)
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
    const secret = process.env.REVALIDATION_SECRET?.trim()
    test.skip(!url || !serviceKey || !secret, 'Faltan credenciales locales para el catálogo')

    const sb = createClient(url!, serviceKey!, { auth: { persistSession: false } })
    await sb.from('products').delete().ilike('name', 'Pausa E2E %')
    const { data: sample, error: sampleError } = await sb
      .from('products')
      .select('collection,category')
      .eq('is_active', true)
      .not('collection', 'is', null)
      .limit(1)
      .maybeSingle()
    expect(sampleError).toBeNull()
    const collection = String(sample?.collection ?? '').trim()
    expect(collection).not.toBe('')

    const name = `Pausa E2E ${Date.now()}`
    const { data: created, error: insertError } = await sb
      .from('products')
      .insert({
        name,
        price: 25,
        is_active: true,
        in_stock: true,
        collection,
        category: sample?.category ?? 'collares',
        image_url: [],
        has_variants: false,
        variants: { colors: [], sizes: [], items: [] },
      })
      .select('id')
      .single()
    expect(insertError).toBeNull()
    const id = String(created?.id ?? '')
    expect(id).not.toBe('')

    const catalog = new CatalogPage(page)

    try {
      const warmed = await request.get('/api/revalidate', {
        headers: { 'x-revalidate-secret': secret! },
      })
      expect(warmed.ok()).toBeTruthy()

      await catalog.gotoCollection(collection)
      await catalog.expectProductName(name)

      const { error: pauseError } = await sb.from('products').update({ is_active: false }).eq('id', id)
      expect(pauseError).toBeNull()

      const busted = await request.get('/api/revalidate', {
        headers: { 'x-revalidate-secret': secret! },
      })
      expect(busted.ok()).toBeTruthy()

      await catalog.gotoCollection(collection)
      await catalog.expectProductNameAbsent(name)

      await catalog.gotoProduct(id)
      await expect(page.getByRole('heading', { name: 'No encontramos esta pieza' })).toBeVisible()

      const snapshot = await request.get('/api/catalog/snapshot')
      expect(snapshot.ok()).toBeTruthy()
      const body = (await snapshot.json()) as { products?: Array<{ id?: string; name?: string; is_active?: boolean }> }
      const listed = body.products ?? []
      expect(listed.some((product) => product.id === id || product.name === name)).toBe(false)
      expect(listed.some((product) => product.is_active === false)).toBe(false)
    } finally {
      await sb.from('products').delete().eq('id', id)
    }
  })
})
