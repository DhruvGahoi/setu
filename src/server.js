import express from 'express';
import { getLinkByCode, isExpired, isScheduled } from './db.js';

export function createApp() {
  const app = express();

  app.get('/:code', (req, res) => {
    const { code } = req.params;
    const link = getLinkByCode(code);

    if (!link) {
      return res.status(404).send('404 — Short link not found.');
    }

    if (isExpired(link)) {
      return res.status(410).send('410 — This link has expired.');
    }

    if (isScheduled(link)) {
      return res
        .status(425)
        .send(`425 — This link is not active yet. It will be available at: ${link.scheduled_at} UTC`);
    }

    return res.redirect(301, link.original_url);
  });

  return app;
}

export function startServer(port = 3000) {
  const app = createApp();
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => resolve(server)).on('error', reject);
  });
}
