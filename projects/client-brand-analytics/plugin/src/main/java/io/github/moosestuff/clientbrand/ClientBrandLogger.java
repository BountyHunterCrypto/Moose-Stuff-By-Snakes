package io.github.moosestuff.clientbrand;

import net.kyori.adventure.text.Component;
import net.kyori.adventure.text.format.NamedTextColor;
import org.bukkit.Bukkit;
import org.bukkit.command.Command;
import org.bukkit.command.CommandExecutor;
import org.bukkit.command.CommandSender;
import org.bukkit.command.PluginCommand;
import org.bukkit.command.TabCompleter;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.plugin.java.JavaPlugin;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * ClientBrandLogger — server-side client brand analytics.
 *
 * <p>When a player joins, this plugin reads the client brand the player's client
 * already sends to the server as part of the vanilla protocol (the
 * {@code minecraft:brand} plugin message) and logs it to the console and/or a
 * Discord webhook. It collects only: player name, UUID, client brand, join time.
 *
 * <p>There is no client-side component, no hidden payload, no device
 * fingerprinting and no account correlation. See config.yml for the full list
 * of what is collected.
 */
public final class ClientBrandLogger extends JavaPlugin implements Listener, CommandExecutor, TabCompleter {

    private final Map<UUID, String> lastBrand = new ConcurrentHashMap<>();

    private HttpClient http;
    private boolean logToConsole = true;
    private int initialDelayTicks = 40;
    private int retryDelayTicks = 20;
    private int maxAttempts = 5;
    private boolean webhookEnabled = false;
    private String webhookUrl = "";
    private String webhookUsername = "Client Brand Logger";
    private int maxContentLength = 300;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        loadSettings();

        http = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        Bukkit.getPluginManager().registerEvents(this, this);

        PluginCommand command = getCommand("clientbrand");
        if (command != null) {
            command.setExecutor(this);
            command.setTabCompleter(this);
        } else {
            getLogger().warning("Command 'clientbrand' is missing from plugin.yml");
        }

        getLogger().info("Enabled. Server-side only: reads the minecraft:brand value clients send on join.");
    }

    @Override
    public void onDisable() {
        lastBrand.clear();
    }

    private void loadSettings() {
        reloadConfig();
        logToConsole = getConfig().getBoolean("log-to-console", true);
        initialDelayTicks = Math.max(1, getConfig().getInt("brand-check.initial-delay-ticks", 40));
        retryDelayTicks = Math.max(1, getConfig().getInt("brand-check.retry-delay-ticks", 20));
        maxAttempts = Math.max(1, getConfig().getInt("brand-check.max-attempts", 5));
        webhookEnabled = getConfig().getBoolean("webhook.enabled", false);
        webhookUrl = getConfig().getString("webhook.url", "");
        webhookUsername = getConfig().getString("webhook.username", "Client Brand Logger");
        maxContentLength = Math.max(50, getConfig().getInt("webhook.max-content-length", 300));

        if (webhookEnabled && (webhookUrl == null || webhookUrl.isBlank())) {
            getLogger().warning("webhook.enabled is true but webhook.url is empty; webhook disabled.");
            webhookEnabled = false;
        }
    }

    @EventHandler
    public void onPlayerJoin(PlayerJoinEvent event) {
        Player player = event.getPlayer();
        scheduleBrandCheck(player, 1);
    }

    /**
     * The brand arrives in a plugin message shortly after join, so poll a few
     * times instead of reading it immediately in PlayerJoinEvent.
     */
    private void scheduleBrandCheck(Player player, int attempt) {
        long delay = (attempt == 1) ? initialDelayTicks : retryDelayTicks;
        Bukkit.getScheduler().runTaskLater(this, () -> {
            if (!player.isOnline()) {
                return;
            }
            String brand = player.getClientBrandName();
            if (brand != null && !brand.isBlank()) {
                report(player, brand);
            } else if (attempt < maxAttempts) {
                scheduleBrandCheck(player, attempt + 1);
            } else {
                report(player, "unknown");
            }
        }, delay);
    }

    private void report(Player player, String rawBrand) {
        String brand = sanitizeBrand(rawBrand);
        lastBrand.put(player.getUniqueId(), brand);

        String line = String.format(
                Locale.ROOT,
                "%s (%s) joined with client brand: %s",
                player.getName(),
                player.getUniqueId(),
                brand
        );

        if (logToConsole) {
            getLogger().info(line);
        }

        if (webhookEnabled) {
            String content = String.format(
                    Locale.ROOT,
                    "**%s** (`%s`) joined with client brand: `%s`",
                    player.getName(),
                    player.getUniqueId(),
                    brand
            );
            sendWebhook(content);
        }
    }

    private static String sanitizeBrand(String rawBrand) {
        if (rawBrand == null) {
            return "unknown";
        }
        String clean = rawBrand.replaceAll("[\\p{Cntrl}]", "").trim();
        if (clean.isEmpty()) {
            return "unknown";
        }
        if (clean.length() > 120) {
            clean = clean.substring(0, 120);
        }
        return clean;
    }

    private void sendWebhook(String content) {
        if (content.length() > maxContentLength) {
            content = content.substring(0, Math.max(0, maxContentLength - 3)) + "...";
        }
        String payload = "{\"username\":" + jsonString(webhookUsername)
                + ",\"content\":" + jsonString(content)
                + ",\"allowed_mentions\":{\"parse\":[]}}";

        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(webhookUrl))
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .header("User-Agent", "ClientBrandLogger/1.0 (Paper plugin)")
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            http.sendAsync(request, HttpResponse.BodyHandlers.discarding())
                    .thenAccept(response -> {
                        if (response.statusCode() >= 300) {
                            getLogger().warning("Webhook returned HTTP " + response.statusCode()
                                    + " (Discord webhooks are rate limited; large joins may be dropped).");
                        }
                    })
                    .exceptionally(ex -> {
                        getLogger().warning("Webhook request failed: " + ex.getMessage());
                        return null;
                    });
        } catch (IllegalArgumentException ex) {
            getLogger().warning("Invalid webhook URL: " + ex.getMessage());
        }
    }

    private static String jsonString(String value) {
        StringBuilder sb = new StringBuilder(value.length() + 2);
        sb.append('"');
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> {
                    if (c < 0x20) {
                        sb.append(String.format(Locale.ROOT, "\\u%04x", (int) c));
                    } else {
                        sb.append(c);
                    }
                }
            }
        }
        sb.append('"');
        return sb.toString();
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (!sender.hasPermission("clientbrand.lookup")) {
            sender.sendMessage(Component.text("You do not have permission to use this command.", NamedTextColor.RED));
            return true;
        }

        if (args.length == 1 && args[0].equalsIgnoreCase("reload")) {
            loadSettings();
            sender.sendMessage(Component.text("ClientBrandLogger config reloaded.", NamedTextColor.GREEN));
            return true;
        }

        if (args.length == 1) {
            Player target = Bukkit.getPlayerExact(args[0]);
            if (target == null) {
                sender.sendMessage(Component.text(
                        "Player '" + args[0] + "' is not online. Only online players can be looked up.",
                        NamedTextColor.RED));
                return true;
            }
            String brand = lastBrand.get(target.getUniqueId());
            sender.sendMessage(Component.text(
                    target.getName() + " -> " + (brand == null ? "not known yet (try again in a second)" : brand),
                    NamedTextColor.AQUA));
            return true;
        }

        sender.sendMessage(Component.text("Online players and client brands:", NamedTextColor.AQUA));
        for (Player online : Bukkit.getOnlinePlayers()) {
            String brand = lastBrand.get(online.getUniqueId());
            sender.sendMessage(Component.text(" - " + online.getName() + ": " + (brand == null ? "unknown" : brand)));
        }
        return true;
    }

    @Override
    public List<String> onTabComplete(CommandSender sender, Command command, String alias, String[] args) {
        List<String> out = new ArrayList<>();
        if (args.length == 1) {
            String prefix = args[0].toLowerCase(Locale.ROOT);
            if ("reload".startsWith(prefix)) {
                out.add("reload");
            }
            for (Player online : Bukkit.getOnlinePlayers()) {
                if (online.getName().toLowerCase(Locale.ROOT).startsWith(prefix)) {
                    out.add(online.getName());
                }
            }
        }
        return out;
    }
}
