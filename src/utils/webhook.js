function isValidHttpUrl(value) {
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

async function postJson(url, body) {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 6000)

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    })

    if (!response.ok) {
      return { ok: false, status: response.status, error: `HTTP ${response.status}` }
    }
    return { ok: true, status: response.status }
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, error: 'Request timeout (melebihi 6 detik).' }
    }
    return {
      ok: false,
      error: err?.message || 'Gagal terhubung ke endpoint webhook.',
    }
  } finally {
    window.clearTimeout(timeoutId)
  }
}

/**
 * Mengirim notifikasi webhook saat pesanan dibuat atau statusnya diubah.
 * Selalu aman (never throws) agar tidak mengganggu alur checkout/kasir.
 */
export async function sendWebhookNotification(webhookConfig, event, order) {
  try {
    if (!webhookConfig?.enabled) return { skipped: true }
    const targetUrl = webhookConfig.url?.trim()
    if (!targetUrl || !isValidHttpUrl(targetUrl)) return { skipped: true }

    const payload = {
      event,
      timestamp: new Date().toISOString(),
      source: 'ChillTea Web App',
      order: {
        id: order.id,
        receiptNumber: order.receiptNumber,
        status: order.status,
        orderType: order.orderType,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        deliveryAddress: order.deliveryAddress || '',
        subtotal: order.subtotal,
        discount: order.discount || 0,
        voucherCode: order.voucherCode || '',
        deliveryFee: order.deliveryFee || 0,
        total: order.total,
        createdAt: order.createdAt,
        items: (order.items || []).map((item) => ({
          name: item.name,
          quantity: item.quantity,
          sugarLevel: item.sugarLevel,
          iceLevel: item.iceLevel,
          toppings: (item.toppings || []).map((t) => t.name),
          note: item.note || '',
          unitTotal: item.unitTotal,
        })),
      },
    }

    return await postJson(targetUrl, payload)
  } catch {
    return { ok: false, error: 'Terjadi kesalahan internal saat mengirim webhook.' }
  }
}

/**
 * Mengirim payload contoh untuk tombol "Test Webhook" di Dashboard Admin.
 */
export async function sendTestWebhook(url) {
  try {
    const targetUrl = url?.trim()
    if (!targetUrl || !isValidHttpUrl(targetUrl)) {
      return { ok: false, error: 'Masukkan URL webhook yang valid (diawali http:// atau https://).' }
    }

    const samplePayload = {
      event: 'webhook.test',
      timestamp: new Date().toISOString(),
      source: 'ChillTea Web App',
      message: 'Ini adalah notifikasi uji coba dari Dashboard Admin ChillTea.',
      order: {
        id: 'ord-test-0001',
        receiptNumber: '#CT-9999',
        status: 'Menunggu Konfirmasi',
        orderType: 'Pickup',
        customerName: 'Pelanggan Uji Coba',
        customerPhone: '081234567890',
        total: 35000,
        items: [
          {
            name: 'Uji Ceremonial Matcha Latte',
            quantity: 1,
            sugarLevel: 'Less Sugar (50%)',
            iceLevel: 'Normal Ice',
            toppings: ['Macchiato Cheese Foam'],
            unitTotal: 35000,
          },
        ],
      },
    }

    return await postJson(targetUrl, samplePayload)
  } catch {
    return { ok: false, error: 'Gagal mengirim test webhook.' }
  }
}
