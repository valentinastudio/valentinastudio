// Se ejecuta sola cada vez que alguien envía un formulario en el sitio.
// - "consulta-obra": manda un correo automático con los datos de la pieza.
// - "drop-lista":    manda un correo de bienvenida a quien se apunta a la lista del drop.

const obras = require("./obras.json");

const FROM_EMAIL = "obras@valentinastudio.com.mx";
const FROM_NAME = "Valentina Ferraez";
const WHATSAPP = "+52 55 2558 8621";
const SITIO = "https://valentinastudio.com.mx";

// Variables que se configuran en Netlify (no en el código):
//   BREVO_API_KEY   clave de Brevo
//   REPLY_TO_EMAIL  tu Gmail, a donde llegan las respuestas de los clientes
//   NOTIFY_EMAIL    correo donde te avisa quién consultó (puede ser el mismo Gmail)

const normalizar = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function buscarObra(titulo) {
  const t = normalizar(titulo);
  if (!t) return null;
  const exacta = obras.find((o) => normalizar(o.titulo) === t);
  if (exacta) return exacta;
  const parecidas = obras.filter((o) => {
    const n = normalizar(o.titulo);
    return n.includes(t) || t.includes(n);
  });
  return parecidas.length === 1 ? parecidas[0] : null;
}

const pesos = (n) => "$" + Number(n).toLocaleString("es-MX") + " MXN";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function textoDisponible(nombre, o) {
  return `Hola ${nombre},

¡Muchas gracias por escribirme! De verdad me emociona que mi trabajo te haya llamado la atención, y que hayas preguntado por esta pieza me hace muy feliz.

Te comparto la información:

"${o.titulo}" (${o.anio})
${o.tecnica}, ${o.medidas}
Precio: ${pesos(o.precio)} (IVA incluido)

Te comparto un poquito de cómo funciona el proceso:

1. Me confirmas que quieres la obra y yo la aparto para ti.
2. Te envío los datos para el pago completo por transferencia.
3. Cuando confirmo el pago, preparo la obra con mucho cuidado y un embalaje protegido para que llegue perfecta.
4. El envío se cotiza a partir de tu ciudad y de la pieza. Te paso el costo antes de que pagues, y te comparto el número de guía para que puedas seguirla en el camino.
5. Llega acompañada de su certificado de autenticidad firmado.

Si quieres ver la obra con más detalle, con gusto te mando más fotos o un video. Y si prefieres que platiquemos por WhatsApp, escríbeme cuando quieras al ${WHATSAPP}.

Mil gracias otra vez por tu interés, ¡me encantaría que esta pieza encuentre su hogar contigo!

Un abrazo,
Valentina Ferraez
${FROM_EMAIL}
@valentina.studio___
valentinastudio.com.mx`;
}

function textoVendida(nombre, o) {
  return `Hola ${nombre},

¡Muchas gracias por escribirme y por tu interés en "${o.titulo}"! Esta pieza ya encontró hogar, pero me da mucho gusto que te haya gustado.

Si te late algo similar, escríbeme y te cuento qué piezas tengo disponibles o platicamos de una comisión hecha para ti. También puedes escribirme por WhatsApp al ${WHATSAPP}.

Un abrazo,
Valentina Ferraez
${FROM_EMAIL}
@valentina.studio___
valentinastudio.com.mx`;
}

const aHtml = (t) =>
  `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#33393F">` +
  esc(t).replace(/\n/g, "<br>") +
  `</div>`;

async function brevo(payload) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Brevo respondió ${res.status}: ${await res.text()}`);
  }
}


// ---------- Bienvenida a la lista del drop ----------
const ASUNTO_BIENVENIDA = "¡Ya estás en la lista!";

const PARRAFOS_BIENVENIDA = [
  "¡Hola!",
  "¡Gracias por inscribirte a mi lista para mi primer drop de arte! Me emociona mucho que quieras estar al pendiente de mi trabajo.",
  "Te cuento qué viene:",
  "Mi obra se va a exponer por primera vez en la feria Artefacto, en la Ciudad de México, del 4 al 7 de febrero en Estación Indianilla. Después de la feria voy a subir a mi página todas las obras que sigan disponibles.",
  "Para que no se te pase, el día antes de subirlas te voy a mandar un correo. Así vas a poder entrar primero y escoger con calma si es que una de mis obras te interesa.",
  "Y no te preocupes del spam, solo te escribiré cuando haya algo que valga la pena contarte. Mientras tanto, si quieres ver cómo se hacen las piezas, voy compartiendo el proceso en Instagram: @valentina.studio___",
  "Un abrazo,\nValentina",
];

function textoBienvenida() {
  return (
    PARRAFOS_BIENVENIDA.join("\n\n") +
    `\n\n${SITIO.replace("https://", "")}\n\n` +
    "Si ya no quieres recibir mis correos, respóndeme este mensaje con la palabra \"baja\" y te quito de la lista."
  );
}

function htmlBienvenida() {
  const p = (t) =>
    `<p style="margin:0 0 18px 0;">${esc(t).replace(/\n/g, "<br>").replace(
      "@valentina.studio___",
      `<a href="https://instagram.com/valentina.studio___" style="color:#88191B;">@valentina.studio___</a>`
    )}</p>`;
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(ASUNTO_BIENVENIDA)}</title></head>
<body style="margin:0;padding:0;background:#F4E7DC;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4E7DC;">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;">
    <tr><td align="center" style="padding:0 0 22px 0;">
      <a href="${SITIO}"><img src="${SITIO}/assets/email/logo.png" width="220" alt="Valentina" style="display:block;border:0;width:220px;max-width:70%;height:auto;"></a>
    </td></tr>
    <tr><td style="padding:0 20px;font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.7;color:#3A2A1E;">
      ${PARRAFOS_BIENVENIDA.map(p).join("\n      ")}
    </td></tr>
    <tr><td style="padding:14px 0 0 0;">
      <a href="${SITIO}"><img src="${SITIO}/assets/email/banner.jpg" width="600" alt="Obras de Valentina Ferraez" style="display:block;border:0;width:100%;max-width:600px;height:auto;"></a>
    </td></tr>
    <tr><td align="center" style="padding:16px 20px 0 20px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#7a6a5a;">
      <a href="${SITIO}" style="color:#88191B;text-decoration:none;">valentinastudio.com.mx</a><br>
      Si ya no quieres recibir mis correos, respóndeme con la palabra “baja” y te quito de la lista.
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;
}

async function bienvenidaLista(d) {
  const email = String(d.email || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { statusCode: 200, body: "correo inválido" };
  const reply = process.env.REPLY_TO_EMAIL;
  try {
    await brevo({
      sender: { name: FROM_NAME, email: FROM_EMAIL },
      to: [{ email }],
      ...(reply ? { replyTo: { email: reply } } : {}),
      subject: ASUNTO_BIENVENIDA,
      textContent: textoBienvenida(),
      htmlContent: htmlBienvenida(),
    });
    return { statusCode: 200, body: "bienvenida enviada" };
  } catch (err) {
    console.error(err);
    return { statusCode: 200, body: "error al enviar" };
  }
}

exports.handler = async (event) => {
  const body = JSON.parse(event.body || "{}").payload || {};
  const d = body.data || {};
  if (d["bot-field"]) return { statusCode: 200, body: "spam" };
  if (body.form_name === "drop-lista") return bienvenidaLista(d);
  if (body.form_name !== "consulta-obra") return { statusCode: 200, body: "otro formulario" };

  const nombre = String(d.nombre || "").trim().slice(0, 80) || "";
  const email = String(d.email || "").trim();
  const mensaje = String(d.mensaje || "").trim().slice(0, 2000);
  const telefono = String(d.telefono || "").trim().slice(0, 30);
  const tituloConsultado = String(d.obra || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { statusCode: 200, body: "correo inválido" };

  const obra = buscarObra(tituloConsultado);
  const reply = process.env.REPLY_TO_EMAIL;
  const notify = process.env.NOTIFY_EMAIL;
  const sender = { name: FROM_NAME, email: FROM_EMAIL };

  try {
    // 1) Aviso para ti, siempre
    if (notify) {
      await brevo({
        sender,
        to: [{ email: notify }],
        replyTo: { email },
        subject: `Nueva consulta: ${obra ? obra.titulo : tituloConsultado || "(sin pieza)"}`,
        textContent:
          `Nombre: ${nombre}\nCorreo: ${email}\nWhatsApp: ${telefono || "(no lo dejó)"}\nPieza: ${tituloConsultado}\n` +
          `${obra ? "" : "OJO: no encontré esta pieza en mi lista, así que NO se mandó correo automático. Contéstale tú.\n"}` +
          `Mensaje: ${mensaje || "(vacío)"}`,
      });
    }

    // 2) Correo automático al cliente (solo si reconozco la pieza)
    if (!obra) return { statusCode: 200, body: "pieza no reconocida, solo aviso" };

    const vendida = String(obra.estado).toLowerCase() === "vendido";
    const texto = vendida ? textoVendida(nombre || "", obra) : textoDisponible(nombre || "", obra);
    const asunto = "Gracias por tu interés en mi obra";

    await brevo({
      sender,
      to: [{ email, name: nombre || undefined }],
      ...(reply ? { replyTo: { email: reply } } : {}),
      subject: asunto,
      textContent: texto,
      htmlContent: aHtml(texto),
    });
    return { statusCode: 200, body: "enviado" };
  } catch (err) {
    console.error(err);
    // 200 para que Netlify no reintente y mande correos duplicados
    return { statusCode: 200, body: "error al enviar" };
  }
};
