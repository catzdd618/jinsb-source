// WeType Probe v6 - read-only. v4 hooks found the shared app group
// group.com.tencent.xin; dump its defaults suite and files.

const KEYWORDS = ["voice", "asr", "speech", "mic", "jump", "nojump", "record",
  "audio", "wkweb", "webview", "model", "device", "dictat", "transcri", "wetype", "wxkb", "cross"];

function shortValue(v) {
  let s;
  try { s = JSON.stringify(v); } catch (e) { s = String(v); }
  if (s === undefined) s = String(v);
  return s.length > 200 ? s.slice(0, 200) + "...(" + s.length + " chars)" : s;
}

function dumpDict(label, dict) {
  if (!dict) { log("WETYPE-GROUP " + label + ": nil/unreadable"); return; }
  const keys = Object.keys(dict).sort();
  log("WETYPE-GROUP " + label + ": " + keys.length + " keys");
  const hits = keys.filter(k => KEYWORDS.some(w => k.toLowerCase().includes(w)));
  for (const k of hits) log("WETYPE-GROUP   hit " + k + " = " + shortValue(dict[k]));
  for (let i = 0; i < keys.length; i += 40)
    log("WETYPE-GROUP " + label + " keys[" + i + "]: " + keys.slice(i, i + 40).join(", "));
}

function dump() {
  log("WETYPE-GROUP v6 start");
  const suite = cls("NSUserDefaults").alloc().initWithSuiteName_("group.com.tencent.xin");
  if (suite) dumpDict("suite group.com.tencent.xin", suite.dictionaryRepresentation());
  else log("WETYPE-GROUP suite init returned nil");

  const fm = cls("NSFileManager").defaultManager();
  const url = fm.containerURLForSecurityApplicationGroupIdentifier_("group.com.tencent.xin");
  if (!url) { log("WETYPE-GROUP container url nil"); return; }
  const root = String(url.path());
  log("WETYPE-GROUP container=" + root);
  const en = fm.enumeratorAtPath_(root);
  const names = [];
  let name;
  while (en && (name = en.nextObject()) && names.length < 400) {
    const s = String(name);
    if (s.split("/").length <= 3) names.push(s);
    if (s.split("/").length >= 3) en.skipDescendants();
  }
  log("WETYPE-GROUP files (" + names.length + "): " + names.join(", "));
  for (const rel of names) {
    if (rel.endsWith(".plist"))
      dumpDict(rel, cls("NSDictionary").dictionaryWithContentsOfFile_(root + "/" + rel));
  }
  log("WETYPE-GROUP v6 done");
}

dump();
onPrefs(dump);
