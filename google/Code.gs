/**
 * Bridal Shower Regina — recibe las confirmaciones del RSVP.
 * Guarda cada respuesta en la hoja "Confirmaciones" y cada comprobante
 * en una carpeta privada de Google Drive, con su link en la hoja.
 *
 * Instalación (una sola vez): ver README.md, sección "Google Sheets".
 */

const SHEET = 'Confirmaciones';
const FOLDER_NAME = 'Comprobantes · Bridal Shower Regina';
const HEADERS = ['Fecha', 'Nombre y apellido', 'Asiste', 'Pago', 'Comprobante', 'Estado', 'Notas'];
const STATES = ['Por validar', 'Validado', 'Rechazado', 'Por cobrar', 'Cobrado'];
const MIMES = { 'image/jpeg': 1, 'image/png': 1, 'image/webp': 1, 'image/heic': 1, 'image/heif': 1, 'application/pdf': 1 };
const MAX_BYTES = 12 * 1024 * 1024;

/** Ejecuta esta función una vez desde el editor (botón ▶ Ejecutar). */
function setup() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) sh = ss.insertSheet(SHEET, 0);
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#284B63').setFontColor('#FAF8F4');
  sh.setFrozenRows(1);
  [150, 240, 70, 120, 140, 120, 260].forEach((w, i) => sh.setColumnWidth(i + 1, w));
  const states = sh.getRange('F2:F');
  states.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATES, true).setAllowInvalid(true).build());
  const rule = (txt, bg) => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(txt).setBackground(bg).setRanges([states]).build();
  sh.setConditionalFormatRules([rule('Validado', '#D9EAD3'), rule('Rechazado', '#F4CCCC'), rule('Por validar', '#FFF2CC'), rule('Cobrado', '#D9EAD3'), rule('Por cobrar', '#FCE5CD')]);

  let res = ss.getSheetByName('Resumen');
  if (!res) res = ss.insertSheet('Resumen');
  res.getRange('A1:B8').setValues([
    ['Confirmadas (asisten)', `=COUNTIF(${SHEET}!C:C,"Sí")`],
    ['Pagan por transferencia', `=COUNTIF(${SHEET}!D:D,"Transferencia")`],
    ['Pagan en efectivo', `=COUNTIF(${SHEET}!D:D,"Efectivo")`],
    ['Comprobantes validados', `=COUNTIF(${SHEET}!F:F,"Validado")`],
    ['Comprobantes por validar', `=COUNTIF(${SHEET}!F:F,"Por validar")`],
    ['Efectivo cobrado', `=COUNTIF(${SHEET}!F:F,"Cobrado")`],
    ['Rechazados', `=COUNTIF(${SHEET}!F:F,"Rechazado")`],
    ['No asisten', `=COUNTIF(${SHEET}!C:C,"No")`],
  ]);
  res.getRange('A1:A8').setFontWeight('bold'); res.setColumnWidth(1, 220);

  folder_();
  const def = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (def && def.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(def);
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('FOLDER_ID', f.getId());
  return f;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function safe_(s) {
  s = String(s || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  return /^[=+\-@]/.test(s) ? "'" + s : s;   // evita fórmulas inyectadas
}

function doGet() { return json_({ ok: true }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    const name = safe_(d.name);
    if (name.length < 3) return json_({ ok: false, error: 'nombre' });
    const yes = d.attending === true;
    const cash = yes && d.pay === 'efectivo';
    let link = '';
    if (yes && !cash) {
      const f = d.file || {};
      if (!f.data || !MIMES[f.mime]) return json_({ ok: false, error: 'archivo' });
      const bytes = Utilities.base64Decode(f.data);
      if (bytes.length > MAX_BYTES) return json_({ ok: false, error: 'tamaño' });
      const stamp = Utilities.formatDate(new Date(), 'America/Guatemala', 'yyyy-MM-dd HHmm');
      const ext = String(f.ext || 'jpg').replace(/[^a-z0-9]/gi, '').slice(0, 5);
      const file = folder_().createFile(Utilities.newBlob(bytes, f.mime, `${stamp} - ${name.replace(/^'/, '')}.${ext}`));
      link = file.getUrl();
    }
    lock.waitLock(20000);
    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET);
    sh.appendRow([new Date(), name, yes ? 'Sí' : 'No', yes ? (cash ? 'Efectivo' : 'Transferencia') : '—',
      link ? `=HYPERLINK("${link}","Ver comprobante")` : '', yes ? (cash ? 'Por cobrar' : 'Por validar') : '—', '']);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}
