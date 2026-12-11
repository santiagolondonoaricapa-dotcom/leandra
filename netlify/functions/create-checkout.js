const Stripe = require("stripe");
const products = require("../../products.json");
const shipping = require("../../shipping.json");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return res(405, { error: "Método no permitido" });
  try {
    const { items, zona } = JSON.parse(event.body || "{}");
    if (!Array.isArray(items) || !items.length) return res(400, { error: "Carrito vacío" });

    const z = shipping.zonas.find((x) => x.id === zona);
    if (!z) return res(400, { error: "Elige tu zona de envío." });
    if (!shipping.confirmado) return res(500, { error: "Los costos de envío aún no están confirmados." });

    // Los precios y el stock se leen del servidor, nunca del navegador.
    const line_items = [];
    for (const it of items) {
      const p = products.find((x) => x.id === it.id);
      const qty = Math.min(10, Math.max(1, parseInt(it.qty, 10) || 1));
      if (!p || p.agotado || !p.tallas[it.talla]) {
        return res(400, { error: `Talla no disponible: ${p ? p.nombre : it.id} (${it.talla})` });
      }
      line_items.push({
        quantity: qty,
        price_data: {
          currency: "clp", // CLP no usa decimales: 169990 = $169.990
          unit_amount: p.precio,
          product_data: { name: `${p.nombre} - Talla ${it.talla}` },
        },
      });
    }

    const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
    const base = process.env.URL || event.headers.origin;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      shipping_address_collection: { allowed_countries: ["CL"] },
      phone_number_collection: { enabled: true },
      locale: "es",
      shipping_options: [{
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: z.precio, currency: "clp" },
          display_name: `Envío ${z.nombre}`,
        },
      }],
      // Requiere guardar la URL de los términos en el panel de Stripe (ver LEEME.md)
      consent_collection: { terms_of_service: "required" },
      custom_text: { terms_of_service_acceptance: { message: `Acepto los [Términos y Condiciones](${base}/#terminos)` } },
      success_url: `${base}/#gracias`,
      cancel_url: `${base}/`,
    });
    return res(200, { url: session.url });
  } catch (e) {
    console.error(e);
    return res(500, { error: "No se pudo iniciar el pago." });
  }
};

const res = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
