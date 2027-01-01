// WeType Probe v9 - read-only. Found group.com.tencent.wetype; dump its
// voice/settings plists.

const KEYWORDS = ["voice", "asr", "speech", "mic", "jump", "nojump", "record",
  "audio", "webview", "model", "device", "dictat", "transcri", "cross", "mode", "enable", "support"];

function shortValue(v) {
  let s;
  try { s = JSON.stringify(v); } catch (e) { s = String(v); }
  if (s === undefined) s = String(v);
  return s.length > 300 ? s.slice(0, 300) + "...(" + s.length + " chars)" : s;
}
function dumpDict(label, dict) {
  if (!dict) { log("WETYPE-VOICE " + label + ": nil/unreadable"); return; }
  const keys = Object.keys(dict).sort();
  log("WETYPE-VOICE " + label + ": " + keys.length + " keys");
  for (const k of keys) log("WETYPE-VOICE   " + k + " = " + shortValue(dict[k]));
}

function dump() {
  log("WETYPE-VOICE v9 start");
  const fm = cls("NSFileManager").defaultManager();
  const url = fm.containerURLForSecurityApplicationGroupIdentifier_("group.com.tencent.wetype");
  const root = String(url.path());
  const suite = cls("NSUserDefaults").alloc().initWithSuiteName_("group.com.tencent.wetype");
  if (suite) {
    const dict = suite.dictionaryRepresentation();
    const keys = Object.keys(dict || {}).filter(k => KEYWORDS.some(w => k.toLowerCase().includes(w)));
    log("WETYPE-VOICE suite keyword keys: " + keys.length);
    for (const k of keys.sort()) log("WETYPE-VOICE   suite " + k + " = " + shortValue(dict[k]));
  }
  const files = [
    "VoiceFolder/WBVoiceinputPreferences.plist",
    "Library/Preferences/group.com.tencent.wetype.plist",
    "Standalone/WBStandAloneAppPreference.plist",
    "KBFeature/com.wetype.FeatureFileSync.plist",
    "VoiceDict/WBVoiceDict.plist",
  ];
  for (const rel of files)
    dumpDict(rel, cls("NSDictionary").dictionaryWithContentsOfFile_(root + "/" + rel));
  const en = fm.enumeratorAtPath_(root + "/Users");
  const names = [];
  let name;
  while (en && (name = en.nextObject()) && names.length < 100) {
    const s = String(name);
    if (s.split("/").length <= 4) names.push(s);
    if (s.split("/").length >= 4) en.skipDescendants();
  }
  log("WETYPE-VOICE Users tree: " + names.join(", "));
  log("WETYPE-VOICE v9 done");
}
dump();
onPrefs(dump);
