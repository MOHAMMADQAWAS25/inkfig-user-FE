# INKFIG-SEARCH-111

Owner request. Codex integrates inkfig-main-system and inkfig-user-FE. Home and artwork details share bilingual autocomplete after two characters. The @ picker and selected artist, category or group remain separate from semantic search. Reachable via keyboard and touch.

GET /api/v1/works/suggestions?query=mo returns up to eight visible matches scoped by type_id, type_code, group_id or owner_user_id. GET /api/v1/works/search may supply search_receipt for POST /api/v1/works/suggestions/engagement?receipt=UUID once per search. Errors must leave ordinary search usable.

Implementation 6f399c2. Migration 057, AWS Lambda and EC2 before Cloudflare. See AGENT_FEATURE_LOG.md for release checks, query plans and limitations. No changes to inkfig-user-system.
