// WeType Probe v8 - read-only. Try candidate app-group ids (entitled ones
// return a path) and list the app's data tree to see where settings live.

const fm = cls("NSFileManager").defaultManager();
const lib = String(fm.URLsForDirectory_inDomains_(5, 1)[0].path());

function dump() {
  log("WETYPE-CAND v8 start");
  const candidates = ["group.com.tencent.wetype", "group.com.tencent.wxkb",
    "group.com.wetype", "group.com.tencent.wetype.keyboard",
    "group.com.tencent.xin", "group.com.tencent.wetype.share"];
  for (const gid of candidates) {
    const url = fm.containerURLForSecurityApplicationGroupIdentifier_(gid);
    log("WETYPE-CAND " + gid + " -> " + (url ? String(url.path()) : "nil"));
    if (url && gid !== "group.com.tencent.xin") {
      const en = fm.enumeratorAtPath_(String(url.path()));
      const names = [];
      let name;
      while (en && (name = en.nextObject()) && names.length < 200) {
        const s = String(name);
        if (s.split("/").length <= 3) names.push(s);
        if (s.split("/").length >= 3) en.skipDescendants();
      }
      log("WETYPE-CAND " + gid + " files: " + names.join(", "));
    }
  }
  for (const root of [lib + "/data", lib + "/WBKVLite", lib + "/WBDB"]) {
    const en = fm.enumeratorAtPath_(root);
    const names = [];
    let name;
    while (en && (name = en.nextObject()) && names.length < 300) {
      const s = String(name);
      if (s.split("/").length <= 5) {
        const attrs = fm.attributesOfItemAtPath_error_(root + "/" + s, null);
        const size = attrs ? attrs["NSFileSize"] : "?";
        names.push(s + "(" + size + ")");
      }
      if (s.split("/").length >= 5) en.skipDescendants();
    }
    log("WETYPE-CAND " + root.replace(lib, "Library") + " (" + names.length + "): " + names.join(", "));
  }
  log("WETYPE-CAND v8 done");
}
dump();
onPrefs(dump);
