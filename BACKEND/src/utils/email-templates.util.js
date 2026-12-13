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

    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verificá tu cuenta</title>
</head>
<body style="margin:0;padding:0;background-color:#f8f6fa;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
        Verificá tu correo para activar tu cuenta de Slack.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
        style="background-color:#f8f6fa;padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
                    style="max-width:560px;background-color:#ffffff;border:1px solid #e6e0ea;border-radius:16px;overflow:hidden;">
                    <tr>
                        <td style="background-color:#481a54;padding:28px 32px;">
                            <span style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:24px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">
                                Slack
                            </span>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:36px 32px 8px;">
                            <p style="margin:0 0 10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#8a5a96;">
                                Verificación de cuenta
                            </p>
                            <h1 style="margin:0 0 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:26px;line-height:1.25;font-weight:800;letter-spacing:-0.3px;color:#1d1c1d;">
                                Verificá tu correo electrónico
                            </h1>
                            <p style="margin:0 0 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#616061;">
                                ¡Gracias por registrarte en Slack! Para activar tu cuenta y empezar a usar tu espacio de trabajo, confirmá que este es tu correo electrónico.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:0 32px;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                                <tr>
                                    <td align="center" style="border-radius:8px;background-color:#481a54;">
                                        <a href="${safe_url}"
                                            style="display:inline-block;padding:14px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;font-weight:700;line-height:1;color:#ffffff;text-decoration:none;border-radius:8px;">
                                            Verificar mi cuenta
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:16px 0 0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:#868686;">
                                Este enlace expira en 7 días.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:28px 32px 32px;">
                            <div style="height:1px;background-color:#eee9f0;margin-bottom:20px;"></div>
                            <p style="margin:0 0 8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:#868686;">
                                Si el botón no funciona, copiá y pegá este enlace en tu navegador:
                            </p>
                            <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;word-break:break-all;">
                                <a href="${safe_url}" style="color:#481a54;text-decoration:underline;">${safe_url}</a>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color:#faf8fb;border-top:1px solid #eee9f0;padding:20px 32px;">
                            <p style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:12px;line-height:1.5;color:#868686;text-align:center;">
                                Si no creaste una cuenta en Slack, podés ignorar este mensaje.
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
