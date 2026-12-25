# The Argent Coast

A faction board and combat tracker for a tabletop campaign. It installs as an app and works offline.

The board is saved only in the browser on each device. Nothing is uploaded, and this repository holds no campaign notes. Use **Backup** in the app to save a file or to move the board to another device.

**Do not commit backup files here.** They hold the campaign's secrets, and this repository is public. `.gitignore` leaves out `*backup*.json`.

After changing any file, raise `VERSION` in `sw.js`, or installed copies keep the old one.

Fonts: Alegreya Sans and Grenze Gotisch (SIL Open Font License, see `vendor/`). Drag and drop: SortableJS (MIT).
