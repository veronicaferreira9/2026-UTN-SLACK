function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
}

export function buildVerifyEmailTemplate(verification_url) {
    const safe_url = escapeHtml(verification_url)
    const font_stack = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

    return `
<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Verificá tu cuenta en Slack</title>
    <!--[if mso]>
    <style type="text/css">
        body, table, td, a { font-family: Arial, Helvetica, sans-serif !important; }
    </style>
    <![endif]-->
</head>
<body style="margin:0;padding:0;width:100%;background-color:#f4f0f6;color-scheme:light;">
    <div style="display:none;font-size:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;line-height:1px;color:#f4f0f6;">
        Confirmá tu correo electrónico para activar tu cuenta de Slack.
        &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f0f6" style="background-color:#f4f0f6;">
        <tr>
            <td align="center" style="padding:40px 16px;">

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff"
                    style="max-width:600px;background-color:#ffffff;border:1px solid #e8e2ec;border-radius:18px;overflow:hidden;box-shadow:0 12px 32px rgba(72,26,84,0.08);">

                    <!-- Cabecera de marca -->
                    <tr>
                        <td bgcolor="#481a54" style="background-color:#481a54;padding:30px 40px;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td style="font-family:${font_stack};font-size:26px;line-height:30px;font-weight:800;letter-spacing:-0.6px;color:#ffffff;">
                                        Slack
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding-top:6px;font-family:${font_stack};font-size:13px;line-height:18px;color:#e7d7ee;">
                                        Tu equipo, tu espacio de trabajo.
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Contenido principal -->
                    <tr>
                        <td style="padding:40px 40px 8px;">

                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-bottom:22px;">
                                <tr>
                                    <td width="64" height="64" align="center" valign="middle" bgcolor="#f5edf8"
                                        style="width:64px;height:64px;border-radius:32px;background-color:#f5edf8;font-family:${font_stack};font-size:28px;line-height:64px;font-weight:700;color:#611f69;text-align:center;">
                                        &#10003;
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:0 0 10px;font-family:${font_stack};font-size:12px;line-height:16px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#8a5a96;">
                                Verificación de cuenta
                            </p>

                            <h1 style="margin:0 0 16px;font-family:${font_stack};font-size:27px;line-height:34px;font-weight:800;letter-spacing:-0.4px;color:#1d1c1d;">
                                Confirmá tu correo electrónico
                            </h1>

                            <p style="margin:0 0 30px;font-family:${font_stack};font-size:16px;line-height:26px;color:#616061;">
                                ¡Gracias por registrarte en Slack! Confirmá que
                                <strong style="color:#1d1c1d;">esta dirección de correo es tuya</strong>
                                para activar tu cuenta y empezar a usar tu espacio de trabajo.
                            </p>

                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center" bgcolor="#481a54" style="background-color:#481a54;border-radius:10px;box-shadow:0 6px 16px rgba(72,26,84,0.24);">
                                        <a href="${safe_url}" target="_blank"
                                            style="display:block;padding:16px 24px;font-family:${font_stack};font-size:16px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:10px;">
                                            Verificar mi cuenta
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:14px 0 0;font-family:${font_stack};font-size:13px;line-height:20px;color:#868686;text-align:center;">
                                Este enlace expira en 7 días. Si vence, podés pedir uno nuevo desde la pantalla de inicio de sesión.
                            </p>
                        </td>
                    </tr>

                    <!-- Enlace alternativo -->
                    <tr>
                        <td style="padding:28px 40px 0;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#faf8fb"
                                style="background-color:#faf8fb;border:1px solid #eee9f0;border-radius:12px;">
                                <tr>
                                    <td style="padding:18px 20px;">
                                        <p style="margin:0 0 6px;font-family:${font_stack};font-size:12px;line-height:16px;font-weight:700;letter-spacing:0.6px;text-transform:uppercase;color:#8a5a96;">
                                            ¿El botón no funciona?
                                        </p>
                                        <p style="margin:0 0 8px;font-family:${font_stack};font-size:13px;line-height:20px;color:#616061;">
                                            Copiá y pegá este enlace en tu navegador:
                                        </p>
                                        <p style="margin:0;font-family:${font_stack};font-size:12px;line-height:19px;word-break:break-all;">
                                            <a href="${safe_url}" target="_blank" style="color:#611f69;text-decoration:underline;">${safe_url}</a>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Nota de seguridad -->
                    <tr>
                        <td style="padding:22px 40px 36px;">
                            <p style="margin:0;font-family:${font_stack};font-size:13px;line-height:21px;color:#616061;">
                                <strong style="color:#1d1c1d;">¿No creaste esta cuenta?</strong>
                                Si no fuiste vos, ignorá este mensaje. Nadie podrá acceder a la cuenta sin confirmar este correo.
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td bgcolor="#faf8fb" style="background-color:#faf8fb;border-top:1px solid #eee9f0;padding:22px 40px;">
                            <p style="margin:0;font-family:${font_stack};font-size:12px;line-height:19px;color:#868686;text-align:center;">
                                Este correo se envió automáticamente, no respondas a este mensaje.<br>
                                Slack &middot; Tu equipo, tu espacio de trabajo.
                            </p>
                        </td>
                    </tr>
                </table>

            </td>
        </tr>
    </table>
</body>
</html>
    `.trim()
}
