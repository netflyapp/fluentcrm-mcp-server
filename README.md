# 🚀 FluentCRM MCP Server

**MCP Server for FluentCRM** on the Blockli MCP gateway: the Blockli Assistant manages a site's FluentCRM through the signed site link.

---

## 📋 Table of Contents

- [What is MCP Server?](#what-is-mcp-server)
- [Requirements](#requirements)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Available Tools](#available-tools)
- [Examples](#examples)
- [Troubleshooting](#troubleshooting)

---

## What is MCP Server?

**MCP** (Model Context Protocol) is a new standard from Anthropic that allows AI models (including Claude in Cursor) to connect to external systems.

This MCP Server allows you to:

✅ **Manage tags** - create, delete, assign to contacts  
✅ **Edit lists** - create lists, add/remove contacts  
✅ **Create campaigns** - send emails to user segments  
✅ **Automations** - manage funnels (automations)  
✅ **Webhooks** - configure webhooks to FluentCRM  
✅ **Reports** - fetch statistics and metrics  
✅ **Smart Links** - manage smart links (when API becomes available)

Everything directly from Cursor, in conversation with Claude!

---

## Requirements

- ✅ Node.js 18+
- ✅ npm or yarn
- ✅ A WordPress site with FluentCRM and the latest Blockli Assistant plugin, linked to Blockli

---

## Installation

### Step 1: Clone repository or copy files

```bash
cd /path/to/your/fluentcrm-mcp-server
```

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Build TypeScript

```bash
npm run build
```

You should see:
```
✅ dist/fluentcrm-mcp-server.js (compiled)
```

### Step 4: Run it

```bash
PORT=3001 MCP_AUTH_TOKEN=<token> npm start
```

You should see `🚀 FluentCRM MCP Server running on HTTP port 3001`.

---

## Configuration

There are no FluentCRM keys or application passwords. The server reaches each site through
the **site link** the Blockli agent sends with every MCP session:

| Header                  | Meaning                                                  |
| ----------------------- | -------------------------------------------------------- |
| `x-blockli-site-url`    | The site's address, e.g. `https://example.com`           |
| `x-blockli-tenant`      | The site's Blockli tenant ID                             |
| `x-blockli-site-secret` | The site secret from the site link                       |
| `x-blockli-user`        | Optional: WordPress user ID acting (default: the admin who linked the site) |

Each tool call is signed with the site secret and sent to the Blockli plugin's
`lean/fcrm/rest` route, which runs the FluentCRM route as that user and returns trimmed
lists. A session without a site link answers every tool with "this site isn't linked".

Server settings: `PORT`, `MCP_AUTH_TOKEN` (bearer token for `/mcp`) and `MCP_LANG`
(`en` or `pl`). See [docs/http-deployment.md](docs/http-deployment.md).

---

## Usage

After configuration, open chat in Cursor and start asking questions!

### Simple questions:

```
Show me all tags in FluentCRM
```

Claude will automatically use the MCP Server and return a list of tags.

---

## Available Tools

### 👤 CONTACTS (Subscribers)

- `fluentcrm_list_contacts` - Get list of contacts
- `fluentcrm_get_contact` - Get contact details
- `fluentcrm_find_contact_by_email` - Search by email
- `fluentcrm_create_contact` - Create new contact
- `fluentcrm_update_contact` - Update contact
- `fluentcrm_delete_contact` - Delete contact

### 🏷️ TAGS

- `fluentcrm_list_tags` - Get all tags
- `fluentcrm_create_tag` - Create new tag
- `fluentcrm_delete_tag` - Delete tag
- `fluentcrm_attach_tag_to_contact` - Assign tag to contact
- `fluentcrm_detach_tag_from_contact` - Remove tag from contact

### 📋 LISTS

- `fluentcrm_list_lists` - Get all lists
- `fluentcrm_create_list` - Create new list
- `fluentcrm_delete_list` - Delete list
- `fluentcrm_attach_contact_to_list` - Add contact to list
- `fluentcrm_detach_contact_from_list` - Remove contact from list

### 📧 CAMPAIGNS

- `fluentcrm_list_campaigns` - Get campaigns
- `fluentcrm_create_campaign` - Create campaign
- `fluentcrm_pause_campaign` - Pause campaign
- `fluentcrm_resume_campaign` - Resume campaign
- `fluentcrm_delete_campaign` - Delete campaign

### 📨 EMAIL TEMPLATES

- `fluentcrm_list_email_templates` - Get templates
- `fluentcrm_create_email_template` - Create template

### 🤖 AUTOMATIONS

- `fluentcrm_list_automations` - Get automations (funnels)
- `fluentcrm_create_automation` - Create automation

### 🔗 WEBHOOKS

- `fluentcrm_list_webhooks` - Get webhooks
- `fluentcrm_create_webhook` - Create webhook

### 📊 REPORTS

- `fluentcrm_dashboard_stats` - Dashboard statistics
- `fluentcrm_custom_fields` - Custom fields

---

## Examples

### Example 1: Show all tags

**In Cursor:**
```
Show me all tags in FluentCRM
```

**Claude will return:**
```
✅ Fetching tags from FluentCRM...

Found the following tags:
1. registered (ID: 1)
2. webinar-jit (ID: 2)
3. progress-75 (ID: 3)
4. participated (ID: 4)
... and 47 more
```

### Example 2: Create new tag

**In Cursor:**
```
Create tag "hot-lead" with description "People who watched 75%+ and are interested"
```

**Claude automatically:**
1. Uses `fluentcrm_create_tag` tool
2. Returns confirmation

### Example 3: Assign tag to contact

**In Cursor:**
```
Assign tag "progress-75" to contact with email "jan@example.com"
```

**Claude:**
1. Finds contact by email
2. Assigns tag
3. Returns confirmation

### Example 4: Create list

**In Cursor:**
```
Create new list "Hot-leads" with description "Participants who watched 75%+ of webinar"
```

**Claude creates the list**

### Example 5: Add contact to list

**In Cursor:**
```
Add all contacts with tag "progress-75" to list "Hot-leads"
```

---

## Troubleshooting

### ❌ Error: "This site isn't linked to Blockli yet"

**Cause**: the session had no site-link headers.

**Solution:** install the latest Blockli Assistant plugin on the site and connect it to Blockli.

### ❌ Error: "This site needs the latest Blockli plugin"

**Cause**: the site's plugin has no `lean/fcrm/rest` route, or its link was reset.

**Solution:** update the Blockli Assistant plugin, then connect the site to Blockli again.

### ❌ Error: "Connection refused"

**Cause**: FluentCRM API unavailable

**Solution:**
1. Check if your WordPress domain is accessible
2. Ping: `ping your-domain.com`
3. Check if WordPress is running

### ❌ MCP Server won't start

**Cause**: Missing dependencies

**Solution:**
```bash
npm install
npm run build
```

---

## API Reference

FluentCRM API Documentation: [https://rest-api.fluentcrm.com/#introduction](https://rest-api.fluentcrm.com/#introduction)

---

## Security

⚠️ **IMPORTANT:**

- ❌ **NEVER** commit `.env` or log a site secret
- ✅ Always set `MCP_AUTH_TOKEN` on deployed servers
- ✅ Site owners can rotate the site secret from the Blockli plugin

---

## Update

To update MCP Server:

```bash
cd fluentcrm-mcp-server
git pull  # or download latest version manually
npm install
npm run build
```

Restart Cursor.

---

## Support

If you encounter problems:

1. Check the [Troubleshooting](#troubleshooting) section
2. Check FluentCRM logs: FluentCRM → Logs
3. Check Cursor logs: `~/.cursor/logs.txt`
4. Contact support

---

## License

MIT

---

## Author

**Miłosz Zając**  
🌐 [www.netfly.pl](https://www.netfly.pl)
  
**Date**: 2025-01-20  
**Version**: 1.0.0

---

Made with ❤️ by Miłosz Zając
