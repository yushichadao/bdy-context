# Créditos y Token
[简体中文](https://github.com/yushichadao/bdy-context/blob/main/README.md) · [English](https://github.com/yushichadao/bdy-context/blob/main/README_en.md) · [日本語](https://github.com/yushichadao/bdy-context/blob/main/README_ja.md) · [Español](https://github.com/yushichadao/bdy-context/blob/main/README_es.md) · [Français](https://github.com/yushichadao/bdy-context/blob/main/README_fr.md) · [Deutsch](https://github.com/yushichadao/bdy-context/blob/main/README_de.md) · [Русский](https://github.com/yushichadao/bdy-context/blob/main/README_ru.md) · [Português](https://github.com/yushichadao/bdy-context/blob/main/README_pt.md)

## Doble criterio de Token

- Estimado: se reconstruye la composición del contexto a partir del transcript, usando aproximadamente 4 caracteres ≈ 1 token localmente, más una sobrecarga fija por mensaje y bloque de texto.
- Real: el uso del modelo ya guardado en las sesiones de WorkBuddy / WorkBuddy Code, que el panel lee directamente sin hacer solicitudes al proveedor.

Ambos se muestran por separado y no se mezclan. El texto del pie de página no incluye el criterio de datos informados por el proveedor.

## Dos partes de los créditos

- Consumo histórico: procede de `workbuddy.db` local, concretamente de la tabla `session_usage`; se atribuye por solicitud y no depende del inicio de sesión.
- Saldo de la cuenta: se obtiene mediante la interfaz de solo lectura de workbuddy.cn y se verifica la identidad con el consumo local. Está vinculado a la cuenta, no al id de la máquina, por lo que la misma cuenta puede obtener valores en tiempo real incluso al cambiar de equipo.

Si no se puede obtener el saldo, se muestra «Saldo no disponible»; no se inventan cifras. Los créditos no son una moneda y las cifras de aquí no se explican con los precios de modelos de otros servicios.

## Credenciales e interruptor

La consulta del saldo requiere una sesión iniciada. La ruta automática lee los datos de la cuenta propia del usuario ya iniciada en el equipo: en Windows, el Python integrado lee el access token de la memoria del proceso WorkBuddy en ejecución; la ruta del navegador solo lee la cookie de sesión del dominio workbuddy.cn. Ninguno de los dos se guarda en disco, se escribe en registros ni se envía al exterior.

Si no deseas activar la ruta automática, configura `WORKBUDDY_NO_AUTO_CREDENTIALS=1` y usa `WORKBUDDY_ACCESS_TOKEN` / `WORKBUDDY_COOKIE` proporcionados manualmente, o bien proporciona directamente `WORKBUDDY_CREDITS_JSON` para omitir la interfaz.

La prioridad de credenciales, la verificación de identidad y la resolución de problemas están en `docs/OPERATIONS.md` del repositorio.

Volver al [inicio de la Wiki](Home).
