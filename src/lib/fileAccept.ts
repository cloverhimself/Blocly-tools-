// Browsers filter the file dialog, but do not apply its accept attribute to drops.
export function matchesFileType(file: File, accept: string): boolean {
  const name = file.name.toLowerCase();
  const mime = file.type.toLowerCase();
  return accept.toLowerCase().split(',').map((rule) => rule.trim()).some((rule) => {
    if (!rule || rule === '*/*') return true;
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (!mime) return true; // OS/browser did not supply MIME; let the tool parse it.
    return rule.endsWith('/*') ? mime.startsWith(rule.slice(0, -1)) : mime === rule;
  });
}
