import { createApp, server } from '@databricks/appkit';
import { boot, handleRequest } from './server.js';

const viewerRoutes = new Set(['/acknowledgment','/','/index.html','/app.js','/desktop-fit.js','/styles.css','/favicon.ico','/healthz','/api/status','/api/corpuses','/api/stats','/api/publications','/api/chapters','/api/search','/api/dm','/api/pm','/api/cgm','/api/asset','/api/wingman/models','/api/wingman/research']);
await boot();
await createApp({
  plugins: [server({staticPath:'ui', port:Number(process.env.DATABRICKS_APP_PORT || process.env.PORT || 8000)})],
  onPluginsReady(appkit) {
    appkit.server.extend(app => {
      // Adapted from Idea Forge II server/me-route.ts and cad-events.ts. Proxy identity is display-only; never an independent authorization decision.
      app.get('/api/me',(req,res)=>{
        res.setHeader('Cache-Control','no-store');
        const id=req.header('x-forwarded-user')?.trim();
        const email=req.header('x-forwarded-email')?.trim()||req.header('x-forwarded-preferred-username')?.trim();
        res.json(id?{id,email:email||null}:null);
      });
      app.use((req,res,next) => {
        if (!viewerRoutes.has(req.path) && !req.path.startsWith('/api/') && !req.path.startsWith('/workspace/') && req.path !== '/workspace') return next();
        if (!['GET','HEAD'].includes(req.method) && !(['/api/wingman/research','/acknowledgment'].includes(req.path) && req.method==='POST')) return res.sendStatus(405);
        return handleRequest(req,res);
      });
    });
  },
});
