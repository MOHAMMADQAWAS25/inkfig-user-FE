# INKFIG-LEADERBOARD-SCORE-PILL-001

The InkFig project owner approved the pill after comparing localhost previews. The pill is centered on the physical top-left corner in English and Arabic. It displays a star and the Bayesian ranking score to two decimal places. Regular rows have a neutral outline, and medal rows retain their rank colors.

The main backend returns `leaderboard_score` on existing leaderboard entries. The frontend renders the pill when this field is available. The raw rating, votes, category, leaderboard order, and detail navigation retain their existing contracts.

Release the main API before the web frontend. No migration is required. The localhost layout was verified using sample data at widths of 1440, 390, and 320 pixels.
