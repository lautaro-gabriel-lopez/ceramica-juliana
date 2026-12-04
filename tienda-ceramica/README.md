# Cerámica Juliana - Tienda web

Página web simple para mostrar el catálogo de Cerámica Juliana y recibir pedidos por WhatsApp (pago por transferencia).

## Qué incluye

- **Catálogo** de productos con foto, precio y descripción.
- **Carrito**: agregar/quitar productos, modificar cantidades y ver el total.
- **Checkout**: formulario con nombre, entrega y nota.
- **Finalizar compra por WhatsApp**: genera un mensaje con el resumen del pedido y los datos de transferencia.
- **Alias de transferencia** visible y con botón para copiar.
- Carrito guardado en el navegador (localStorage).

## Cómo probarla

Abrí `index.html` en el navegador (doble clic). No necesita instalación.

## Configurar antes de publicar

Editar en `app.js` (al inicio del archivo):

1. **`WHATSAPP_NUMBER`**: número real de WhatsApp con código de país, sin `+` ni espacios.
   - Ejemplo Argentina: `5491112345678`
2. **`TRANSFER_ALIAS` / `TRANSFER_HOLDER` / `TRANSFER_BANK`**: confirmar datos de transferencia.
3. **`PRODUCTS`**: cargar productos reales (nombre, categoría, precio, descripción).

## Agregar fotos propias

1. Guardá las fotos en la carpeta `assets/` (ej: `assets/taza-rustica.jpg`).
2. En `app.js`, cambiá el `image` del producto por la ruta local, por ejemplo:
   - `image: 'assets/taza-rustica.jpg'`

Recomendación: fotos cuadradas o verticales (proporción 4:5), buena luz natural y fondo neutro.

## Publicar (opción simple)

Se puede subir a **Netlify** o **GitHub Pages** como sitio estático (solo estos archivos).

## Nota

El checkout funciona sin servidor: el pedido se confirma enviando el mensaje por WhatsApp. El pago se realiza por transferencia al alias indicado.
