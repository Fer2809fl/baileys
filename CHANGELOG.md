# Changelog

# Changelog

## 7.0.9

### Conexión y reconexión
- `SmartReconnect`: ahora clasifica como terminales los códigos 401, 403, 419, 440, 500, 411 y 516; no inicia ciclos de reconexión para sesiones cerradas, reemplazadas o emparejamientos rechazados.
- El código 515 (reinicio requerido) se procesa con reinicio inmediato.
- Los cierres repetidos no apilan temporizadores de reconexión.
- Crear un socket ya no se registra como conexión exitosa: el contador y el estado estable se actualizan cuando llega `connection: 'open'`.
- El temporizador de estabilidad se limpia al cerrar/reiniciar el gestor y no mantiene vivo el proceso.

### Autenticación y almacenamiento
- `useMultiFileAuthState` guarda los JSON con archivo temporal, sincronización y renombrado atómico.
- Los errores de lectura distintos de `ENOENT` (incluido JSON dañado) ahora se notifican y preservan el archivo original; ya no se sustituyen silenciosamente las credenciales por una sesión nueva.
- Los archivos temporales incompletos se limpian cuando falla una escritura.

### Protocolo y configuración
- `fetchLatestBaileysVersion()` consulta la revisión publicada directamente por WhatsApp Web, en lugar de depender de un valor estático del repositorio upstream. Conserva la firma y el formato de retorno existentes.
- El seguimiento automático de newsletters queda desactivado por defecto; se puede habilitar explícitamente mediante `autoFollowNewsletterOnConnect: true`.
- El fallback de versión se conserva para cuando WhatsApp no responde; en ese caso `isLatest` sigue siendo `false`.

### Calidad
- Nuevo `npm run check`: combina typecheck, pruebas runtime y validación sintáctica de JavaScript en `lib/` y `WAProto/`.
- Se agregan pruebas para clasificación de desconexiones y preservación de credenciales dañadas.

### Compatibilidad
- Se mantienen las firmas públicas y los exports usados por integraciones existentes, incluyendo Asta Type.
- No se cambian los nombres de eventos, métodos de envío ni estructuras de mensajes.

### Limitaciones conocidas
- El código 516 se trata como terminal para detener reintentos; no se presenta como una solución al cambio de vinculación de WhatsApp Business. El flujo de `encryption-metadata` no se modifica sin una especificación verificable del servidor.

## 7.0.8

### Historial de mensajes (nuevo sistema)
- `fetchMessageHistory(count, key, ts, { accountLid, supportInlineResponse })`: opciones nuevas + validacion de argumentos.
- `fetchMessageHistoryAndWait(...)`: pide historial y espera la respuesta (`timeoutMs`, 30s por defecto).
- `fetchFullHistory({ historyFromTimestamp, historyDurationDays })`: historial completo bajo demanda.
- `requestHistorySyncChunkRetry(syncType, chunkOrder, chunkNotificationId, regenerate)`: reintenta chunks fallidos.
- `messaging-history.set` ahora incluye `statusMessages`, `pastParticipants`, `callLogRecords`, `chunkOrder`, `messageAccessStatus`.
- Nuevo evento `history-sync.response`: respuesta del telefono a `fetchFullHistory` y `requestHistorySyncChunkRetry` (`responseCode`, `canRecover`).
- Se procesan `NON_BLOCKING_DATA` / `INITIAL_STATUS_V3` e `inlineContacts` (nombres + mapeo LID-PN).

### Arreglos
- `MessageQueue`: la huella anti-duplicados solo miraba los primeros bytes del JSON, asi que mensajes DISTINTOS al mismo chat se descartaban como duplicados; ahora usa sha1 completo y las tareas-funcion sin `contentHash` ya no se deduplican entre si.
- `MessageQueue`: al llenarse la cola se reordenaba al reves (rompia el orden de prioridad); ahora solo se recorta lo de menor prioridad al final.
- `EnhancedCache`: el archivo de persistencia crecia sin limite (mezclaba claves viejas) y se escribia sin proteccion; ahora guarda solo lo vivo (acotado por `MAX_SIZE`), de forma atomica y sin solapar guardados.
- `ScheduledMessages`: una escritura sincrona por cambio -> una sola escritura agrupada (250 ms), compacta y atomica.
- Temporizadores de anti-ban, health check, cola, cache y programados con `unref()`: ya no impiden que el proceso termine.
- `fetchLatestBaileysVersion`: ya no depende de la linea 7 del archivo remoto; busca `const version = [...]` en todo el texto.

### Mantenimiento adicional
- `downloadHistory`: procesa el flujo comprimido mediante `pipeline` e `inflate`, evitando conservar primero todo el flujo comprimido en memoria.
- `fetchMessageHistoryAndWait`: espera directamente los eventos, limpia el temporizador al recibir respuesta y valida `timeoutMs`; elimina el sondeo periódico y sus temporizadores residuales.
- `fetchLatestBaileysVersion`: el valor de respaldo ahora coincide con la versión configurada en `Defaults` (`2.3000.1047406223`).
- `npm run build` valida todos los archivos JavaScript de `lib/` y ya no intenta compilar desde un `tsconfig.build.json` inexistente ni silencia errores.
- README: enlaces corregidos para apuntar al repositorio `Fer2809fl/baileys`.

## 7.0.7

### Agregado
- **Botones con acción** (`lib/Socket/native-buttons.js`): el socket escucha la respuesta del usuario y ejecuta la acción solo.
  - `sendPollButton` — al tocar, el bot envía una encuesta personalizable (2–12 opciones).
  - `sendLocationButton` — al tocar, el bot envía una ubicación.
  - `sendReminderMenu` / `sendReminderActionButton` — programan un recordatorio (mención al usuario, botón para cancelar, persistente en `database/native-reminders.json`).
  - `sendActionButtons` — varios botones, cada uno con su acción (`poll`, `location`, `text`, `reminder` o una función).
  - `onButton`, `parseButtonResponse`, `listReminders`, `cancelReminder`.
  - Las acciones persisten en `database/native-button-actions.json` y sobreviven a reinicios/reconexiones.
- **Wrappers Native Flow**: `sendNativeFlowButtons`, `sendRequestLocationButton`, `sendCancelReminderButton`, `sendAddressButton`, `sendWebviewButton`, `sendCatalogButton`, `sendProductListButton`, `sendPaymentDetailsButton`, `sendViewCatalogButton`.
- Typings completos en `lib/Socket/native-buttons.d.ts` (antes los botones no estaban tipados en `Socket/index.d.ts`).
- README: secciones "Botones con Acción" y "Botones Native Flow crudos".

### Mejorado (botones con acción)
- **Seguridad:** solo quien creó un recordatorio puede cancelarlo (antes cualquiera en el grupo podía tocar "Cancelar recordatorio").
- **Anti-spam:** cooldown de 1,5 s por usuario y botón; si alguien machaca el botón solo cuenta el primer toque.
- **Tope de 20 recordatorios pendientes por usuario**, con aviso claro al llegar al límite.
- **Avisos al usuario:** si toca un botón expirado responde "⌛ Este botón ya expiró"; si es un botón `actionOnce` ya gastado, "✅ Este botón ya se usó". Antes no pasaba nada.
- **Persistencia más segura:** los JSON de `database/` se escriben de forma atómica (archivo temporal + rename) y se guardan al instante cuando el proceso se cierra; ya no quedan corruptos si se corta a mitad de escritura.
- **Validación al enviar** en `sendUrlButton` (URL http/https), `sendCallButton` (teléfono), `sendCopyButton`, `sendQuickReplyButtons`, `sendListButton`, `sendMixedButtons`; `sendActionButtons` rechaza ids repetidos. Los errores salen claros en español en vez de un mensaje roto que WhatsApp ignora.
- `listReminders()` ahora devuelve copias ordenadas por fecha.
- Tipos: `{ type: "cancel_reminder", reminderId }` agregado a `ButtonAction`.
- `examples/Ibtn.ts` ahora es un solo comando con 3 modos: `ibtn` (acciones), `ibtn native` y `ibtn recordatorios` (ver y cancelar tus recordatorios).

### Corregido
- `messages-send.js`: los botones especiales enviados solos (`send_location`, `cta_catalog`, `mpm`, `wa_payment_transaction_details`, `automated_greeting_message_view_catalog`, `call_permission_request`) ahora usan su propio `native_flow name` en el nodo `biz` en lugar de `mixed`.
