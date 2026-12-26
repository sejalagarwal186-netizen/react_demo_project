const { copyFileSync, constants, mkdirSync } = require('node:fs');
const path = require('node:path');
const jsonServer = require('json-server');

const dist = path.join(__dirname, 'dist');
const dataDirectory = process.env.CATALOGUE_DATA_DIR || (
  process.env.WEBSITE_SITE_NAME ? '/home/data/catalogue-app' : path.join(__dirname, '.data')
);
const database = path.join(dataDirectory, 'db.json');

// Seed the demo data once so later deployments keep saved tickets.
mkdirSync(dataDirectory, { recursive: true });
try {
  copyFileSync(path.join(__dirname, 'db.json'), database, constants.COPYFILE_EXCL);
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}

const app = jsonServer.create();
const router = jsonServer.router(database);
app.disable('x-powered-by');

app.use('/api', (req, res, next) => {
  const readsCollection = req.method === 'GET' && ['/products', '/tickets'].includes(req.path);
  const createsTicket = req.method === 'POST' && req.path === '/tickets';
  const updatesTicket = req.method === 'PATCH' && /^\/tickets\/[^/]+$/.test(req.path);
  if (readsCollection || createsTicket || updatesTicket) return next();
  res.sendStatus(404);
}, jsonServer.bodyParser, router);

app.use(jsonServer.defaults({ static: dist, noCors: true }));
app.get('*', (req, res, next) => {
  if (path.extname(req.path) || !req.accepts('html')) return next();
  res.sendFile(path.join(dist, 'index.html'));
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => {
  console.log(`Catalogue app listening on port ${port}`);
});
