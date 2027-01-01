// WeType Probe v10 - read-only. Inspect KBFeature config for voice flags and
// the Users settings file.

function dump() {
  log("WETYPE-FEAT v10 start");
  const fm = cls("NSFileManager").defaultManager();
  const root = String(fm.containerURLForSecurityApplicationGroupIdentifier_("group.com.tencent.wetype").path());
  const feat = cls("NSDictionary").dictionaryWithContentsOfFile_(root + "/KBFeature/com.wetype.FeatureFileSync.plist");
  const store = feat ? feat["KBFeatureStoreKey"] : null;
  if (store) {
    const keys = Object.keys(store).sort();
    log("WETYPE-FEAT KBFeatureStoreKey: " + keys.length + " keys");
    const hits = keys.filter(k => /voice|jump|standby|mic|record|web|asr|dictat|transcri/i.test(k));
    for (const k of hits) {
      let v = store[k];
      try { v = JSON.stringify(v); } catch (e) { v = String(v); }
      log("WETYPE-FEAT   " + k + " = " + (v.length > 300 ? v.slice(0, 300) + "..." : v));
    }
    log("WETYPE-FEAT all keys: " + keys.join(", "));
  } else log("WETYPE-FEAT KBFeatureStoreKey unreadable");

  const settingsPath = root + "/Users/00000000000000000000000000000000/settings";
  const attrs = fm.attributesOfItemAtPath_error_(settingsPath, null);
  log("WETYPE-FEAT settings attrs size=" + (attrs ? attrs["NSFileSize"] : "?"));
  const dict = cls("NSDictionary").dictionaryWithContentsOfFile_(settingsPath);
  if (dict) {
    const keys = Object.keys(dict).sort();
    log("WETYPE-FEAT settings plist: " + keys.length + " keys: " + keys.join(", "));
    for (const k of keys.filter(k => /voice|jump|standby|mic|record/i.test(k)))
      log("WETYPE-FEAT   settings " + k + " = " + JSON.stringify(dict[k]).slice(0, 200));
  } else {
    const data = cls("NSData").dataWithContentsOfFile_(settingsPath);
    log("WETYPE-FEAT settings not a plist, bytes=" + (data ? data.length() : "nil"));
    if (data && data.length() < 20000) {
      const text = cls("NSString").alloc().initWithData_encoding_(data, 4);
      if (text) log("WETYPE-FEAT settings text: " + String(text).slice(0, 3000));
    }
  }
  log("WETYPE-FEAT v10 done");
}
dump();
onPrefs(dump);
