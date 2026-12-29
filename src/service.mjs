export function assertServiceProcess(info, pid) {
  if (!info || info.pid !== pid) throw new Error("Ce serveur n'est pas le service OpenCode local partagé")
}
