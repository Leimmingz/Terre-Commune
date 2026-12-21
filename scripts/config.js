window.TERRE_COMMUNE_CONFIG = {
  site: {
    name: "Terre Commune",
    stage: "Bêta",
    number: "v0.9",
    note: "en attente de Bridge & ServerCore",
    url: "https://leimmingz.github.io/Terre-Commune/"
  },
  server: {
    ip: "terrecommune.mintservers.fr",
    modpack: "Better MC [BMC6]",
    loader: "NeoForge 26.1.2",
    refreshIntervalMs: 60000,
    requestTimeoutMs: 8000
  },
  links: {
    discord: "https://discord.gg/aHd763hR8h",
    curseforge: "https://www.curseforge.com/minecraft/modpacks/better-mc-bmc6",
    mcstatus: "https://mcstatus.io/status/java/terrecommune.mintservers.fr"
  },
  launcher: {
    status: "En préparation (Claude -> BMC6)",
    manifestPath: "launcher/terre-commune-launcher.example.json",
    channel: "beta-0.9"
  },
  modules: {
    automodpack: "ready",
    voicechat: "check",
    emi: "ready",
    bridge: "pending",
    servercore: "pending"
  }
};
