# Tienda Leandra

1. Sube esta carpeta a un repositorio de GitHub.
2. En Netlify: Add new site > Import from Git > elige el repositorio (sin comando de build).
3. En Site configuration > Environment variables agrega `STRIPE_SECRET_KEY` con tu clave secreta de Stripe (empieza con `sk_test_` para pruebas y `sk_live_` para cobrar de verdad).
4. Pon las fotos en la carpeta `img/` con los nombres de products.json (ej: `img/romeo-gold-1.jpg`).
5. El número de WhatsApp está en `index.html` (constante `WHATSAPP`).
6. Stock: edita `tallas` en products.json (true = disponible, false = agotada) y vuelve a subir.

Prueba con la tarjeta de Stripe 4242 4242 4242 4242 (cualquier fecha futura y CVC) usando la clave de prueba.

## Envíos por zona
Edita `shipping.json`: cambia los precios de cada zona (CLP) y pon `"confirmado": true`. Mientras esté en `false`, el pago no se inicia.

## Aceptación de términos en el pago
En Stripe: Settings > Public details (Detalles públicos) > agrega la URL de los términos: `https://leandracl.netlify.app/#terminos`. Sin esto, Stripe rechaza el pago.
